import { describe, test, expect } from "vitest"
import {
  cacheKey,
  saveForecast,
  loadForecast,
  ageInMinutes
} from "../src/lib/cache.js"
import { getForecastWithCache } from "../src/lib/cache.js"
import { cities } from "../src/lib/cities.js"
import air from "./fixtures/bangkok-air.json"
import weather from "./fixtures/bangkok-weather.json"


const bangkok = cities.find(city => city.id === "bangkok")
const yangon = cities.find(city => city.id === "yangon")

const online = url => Promise.resolve({
  ok: true,
  status: 200,
  json: async () =>
    structuredClone(url.includes("air-quality") ? air : weather)
})

const offline = () => Promise.reject(new TypeError("fetch failed"))


function fakeStorage(start = {}) {
  const data = { ...start }

  return {
    data,
    getItem: key => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value)
    }
  }
}

const brokenStorage = {
  getItem() {
    throw new Error("blocked")
  },
  setItem() {
    throw new Error("QuotaExceededError")
  }
}

const T = 1765440000000


describe("cacheKey", () => {
  test("makes a prefixed key for a city", () => {
    expect(cacheKey("bangkok")).toBe("cap:forecast:bangkok")
  })
})

describe("saveForecast and loadForecast", () => {
  test("saves and loads the forecast for a city", () => {
    const storage = fakeStorage()
    const rows = [{ time: "x" }]

    saveForecast(storage, "bangkok", rows, T)

    expect(loadForecast(storage, "bangkok")).toEqual({
      rows: [{ time: "x" }],
      savedAt: T
    })
  })

  test("saves the forecast as text", () => {
    const storage = fakeStorage()

    saveForecast(storage, "bangkok", [{ time: "x" }], T)

    expect(typeof storage.data["cap:forecast:bangkok"]).toBe("string")
  })

  test("returns null when no forecast was saved", () => {
    const storage = fakeStorage()

    expect(loadForecast(storage, "bangkok")).toBeNull()
  })

  test("returns null when the saved text is invalid JSON", () => {
    const storage = fakeStorage({
      "cap:forecast:bangkok": "{oops"
    })

    expect(loadForecast(storage, "bangkok")).toBeNull()
  })

  test("returns null when the saved data has the wrong shape", () => {
    const storage = fakeStorage({
      "cap:forecast:bangkok": '{"rows":5}'
    })

    expect(loadForecast(storage, "bangkok")).toBeNull()
  })

  test("handles storage errors without crashing", () => {
    expect(saveForecast(brokenStorage, "bangkok", [], T)).toBe(false)
    expect(loadForecast(brokenStorage, "bangkok")).toBeNull()
  })
})

describe("ageInMinutes", () => {
  test("returns the number of complete minutes", () => {
    expect(ageInMinutes(T, T + 25 * 60000)).toBe(25)
  })

  test("rounds down when less than a full minute has passed", () => {
    expect(ageInMinutes(T, T + 59999)).toBe(0)
  })
})


describe("getForecastWithCache", () => {
  test("online -> gives back fresh forecast rows", async () => {
    const storage = fakeStorage()

    const result = await getForecastWithCache(bangkok, storage, {
      fetchFn: online,
      now: T
    })

    expect(result.rows).toHaveLength(72)
    expect(result.fromCache).toBe(false)
    expect(result.ageMinutes).toBe(0)
  })

  test("online -> saves the forecast in storage", async () => {
    const storage = fakeStorage()

    await getForecastWithCache(bangkok, storage, {
      fetchFn: online,
      now: T
    })

    expect(loadForecast(storage, "bangkok").rows).toHaveLength(72)
  })

  test("offline -> uses a saved forecast that is 25 minutes old", async () => {
    const storage = fakeStorage()

    await getForecastWithCache(bangkok, storage, {
      fetchFn: online,
      now: T
    })

    const result = await getForecastWithCache(bangkok, storage, {
      fetchFn: offline,
      now: T + 25 * 60000
    })

    expect(result.rows).toHaveLength(72)
    expect(result.fromCache).toBe(true)
    expect(result.ageMinutes).toBe(25)
  })

  test("offline with no saved forecast -> rethrows the fetch error", async () => {
    const storage = fakeStorage()

    await expect(
      getForecastWithCache(bangkok, storage, {
        fetchFn: offline,
        now: T
      })
    ).rejects.toThrow("fetch failed")
  })

  test("offline -> rejects when the saved forecast is too old", async () => {
    const storage = fakeStorage()

    await getForecastWithCache(bangkok, storage, {
      fetchFn: online,
      now: T
    })

    await expect(
      getForecastWithCache(bangkok, storage, {
        fetchFn: offline,
        now: T + 721 * 60000
      })
    ).rejects.toThrow("fetch failed")
  })

  test("offline for another city -> does not use Bangkok's saved forecast", async () => {
    const storage = fakeStorage()

    await getForecastWithCache(bangkok, storage, {
      fetchFn: online,
      now: T
    })

    await expect(
      getForecastWithCache(yangon, storage, {
        fetchFn: offline,
        now: T + 25 * 60000
      })
    ).rejects.toThrow("fetch failed")
  })
})

