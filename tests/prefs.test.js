import { describe, test, expect } from "vitest"
import { loadPrefs, savePrefs } from "../src/lib/prefs.js"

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

describe("loadPrefs", () => {
  test("returns defaults when nothing was saved", () => {
    expect(loadPrefs(fakeStorage())).toEqual({
      cityId: "bangkok",
      hours: 2
    })
  })

  test("loads saved preferences", () => {
    const storage = fakeStorage()

    savePrefs(storage, { cityId: "yangon", hours: 3 })

    expect(loadPrefs(storage)).toEqual({
      cityId: "yangon",
      hours: 4
    })
  })

  test("uses the default city but keeps valid saved hours", () => {
    const storage = fakeStorage({
      "cap:prefs": '{"cityId":"paris","hours":1}'
    })

    expect(loadPrefs(storage)).toEqual({
      cityId: "bangkok",
      hours: 1
    })
  })

  test("keeps a valid city but defaults invalid hours", () => {
    const storage = fakeStorage({
      "cap:prefs": '{"cityId":"yangon","hours":7}'
    })

    expect(loadPrefs(storage)).toEqual({
      cityId: "yangon",
      hours: 2
    })
  })

  test("does not accept hours saved as text", () => {
    const storage = fakeStorage({
      "cap:prefs": '{"cityId":"yangon","hours":"3"}'
    })

    expect(loadPrefs(storage)).toEqual({
      cityId: "yangon",
      hours: 2
    })
  })

  test("returns defaults when saved text is invalid JSON", () => {
    const storage = fakeStorage({ "cap:prefs": "nope" })

    expect(loadPrefs(storage)).toEqual({
      cityId: "bangkok",
      hours: 2
    })
  })

  test("returns defaults when saved JSON is null", () => {
    const storage = fakeStorage({ "cap:prefs": "null" })

    expect(loadPrefs(storage)).toEqual({
      cityId: "bangkok",
      hours: 2
    })
  })

  test("handles storage errors", () => {
    expect(loadPrefs(brokenStorage)).toEqual({
      cityId: "bangkok",
      hours: 2
    })

    expect(savePrefs(brokenStorage, {
      cityId: "yangon",
      hours: 3
    })).toBe(false)
  })

  test("returns fresh default objects", () => {
    const storage = fakeStorage()

    const first = loadPrefs(storage)
    first.hours = 3

    expect(loadPrefs(storage).hours).toBe(2)
  })
})