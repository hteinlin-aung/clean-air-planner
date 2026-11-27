// Tasks 9, 10 and 11 — src/lib/api.js
// These tests never use the internet. They give your functions a FAKE fetch,
// so the result is the same every time and works offline.
import { describe, test, expect } from "vitest"
import { buildUrls, fetchJson, getForecast } from "../src/lib/api.js"
import { cities } from "../src/lib/cities.js"
import air from "./fixtures/bangkok-air.json"
import weather from "./fixtures/bangkok-weather.json"
import badRequest from "./fixtures/bad-request.json"

const bangkok = cities.find(c => c.id === "bangkok")
const yangon = cities.find(c => c.id === "yangon")

// A fake fetch: answers like the real one, after `ms` milliseconds.
function fakeResponse(status, body, ms = 0) {
  return new Promise(resolve => setTimeout(() => resolve({
    ok: status >= 200 && status <= 299,
    status,
    json: async () => {
      if (body === "NOT JSON") throw new SyntaxError("Unexpected token <")
      return structuredClone(body)
    },
  }), ms))
}

describe("cities", () => {
  test("has 4 cities, each with id, name, lat, lon and timezone", () => {
    expect(cities.map(c => c.id)).toEqual(["bangkok", "chiang-mai", "yangon", "mandalay"])
    for (const c of cities) {
      expect(Object.keys(c).sort()).toEqual(["id", "lat", "lon", "name", "timezone"])
    }
  })
})

describe("buildUrls", () => {
  test("Bangkok", () => {
    expect(buildUrls(bangkok)).toEqual({
      air: "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=13.75&longitude=100.5&timezone=Asia%2FBangkok&forecast_days=3&hourly=us_aqi,pm2_5",
      weather: "https://api.open-meteo.com/v1/forecast?latitude=13.75&longitude=100.5&timezone=Asia%2FBangkok&forecast_days=3&hourly=temperature_2m,apparent_temperature,precipitation_probability",
    })
  })
  test("Yangon uses its OWN timezone", () => {
    expect(buildUrls(yangon).air).toContain("timezone=Asia%2FYangon")
  })
})

describe("fetchJson", () => {
  test("200 -> gives back the JSON", async () => {
    const data = await fetchJson("any-url", () => fakeResponse(200, { hello: "world" }))
    expect(data).toEqual({ hello: "world" })
  })
  test("400 -> throws, with the API's own reason", async () => {
    await expect(fetchJson("any-url", () => fakeResponse(400, badRequest)))
      .rejects.toThrow("Latitude must be in range of -90 to 90°. Given: 999.0.")
  })
  test("503 with a body that is not JSON -> throws 'Request failed: 503'", async () => {
    await expect(fetchJson("any-url", () => fakeResponse(503, "NOT JSON")))
      .rejects.toThrow("Request failed: 503")
  })
  test("no connection -> the error goes up to the caller", async () => {
    const offline = () => Promise.reject(new TypeError("fetch failed"))
    await expect(fetchJson("any-url", offline)).rejects.toThrow("fetch failed")
  })
  test("it calls fetch with the url it was given", async () => {
    const seen = []
    await fetchJson("https://example.com/x", url => { seen.push(url); return fakeResponse(200, {}) })
    expect(seen).toEqual(["https://example.com/x"])
  })
})

describe("getForecast", () => {
  // Answers with the air fixture or the weather fixture, depending on the URL.
  const fakeOpenMeteo = (ms = 0) => url =>
    url.includes("air-quality") ? fakeResponse(200, air, ms) : fakeResponse(200, weather, ms)

  test("gives back 72 joined rows", async () => {
    const rows = await getForecast(bangkok, fakeOpenMeteo())
    expect(rows.length).toBe(72)
    expect(rows[0]).toEqual({ time: "2026-11-27T00:00", aqi: 68, pm25: 17.2, temp: 29.1, feelsLike: 32.8, rain: 0 })
  })
  test("asks for BOTH urls", async () => {
    const seen = []
    await getForecast(bangkok, url => { seen.push(url); return fakeOpenMeteo()(url) })
    expect(seen.sort()).toEqual(Object.values(buildUrls(bangkok)).sort())
  })
  test("both requests run AT THE SAME TIME (Promise.all)", async () => {
    const start = Date.now()
    await getForecast(bangkok, fakeOpenMeteo(60))
    expect(Date.now() - start).toBeLessThan(110)   // one after another would take about 120ms
  })
  test("if one request fails, getForecast fails", async () => {
    const half = url => url.includes("air-quality") ? fakeResponse(400, badRequest) : fakeResponse(200, weather)
    await expect(getForecast(bangkok, half)).rejects.toThrow("Latitude must be in range")
  })
})
