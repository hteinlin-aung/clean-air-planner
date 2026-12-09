import { describe, test, expect } from "vitest"
import { summarizeWindow } from "../src/lib/summary.js"

// ----{ 17 }----
describe("summarizeWindow", () => {
  test("gets the worst AQI, rain and feels-like values in the window", () => {
    const window = {
      rows: [
        { aqi: 42, rain: 0, feelsLike: 27 },
        { aqi: 74, rain: 35, feelsLike: 33 },
        { aqi: 60, rain: 10, feelsLike: 31 }
      ]
    }

    expect(summarizeWindow(window)).toEqual({
      worstAqi: 74,
      maxRain: 35,
      maxFeelsLike: 33
    })
  })

  test("null window returns null", () => {
    expect(summarizeWindow(null)).toBe(null)
  })
})

