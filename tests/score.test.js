// Task 12 — src/lib/score.js
import { describe, test, expect } from "vitest"
import { scoreHour } from "../src/lib/score.js"

const row = (aqi, rain, feelsLike) => ({ time: "2026-11-27T06:00", aqi, pm25: 10, temp: 25, feelsLike, rain })

describe("scoreHour — 0 (bad) to 100 (perfect)", () => {
  test("clean air, no rain, not hot -> 100", () => {
    expect(scoreHour(row(40, 0, 28))).toBe(100)
  })
  test("AQI above 50 loses 0.5 per point", () => {
    expect(scoreHour(row(66, 0, 28))).toBe(92)    // 100 - 16 x 0.5
  })
  test("rain chance loses 0.3 per %", () => {
    expect(scoreHour(row(40, 50, 28))).toBe(85)   // 100 - 50 x 0.3
  })
  test("feels-like above 32°C loses 3 per degree", () => {
    expect(scoreHour(row(40, 0, 35))).toBe(91)    // 100 - 3 x 3
  })
  test("all three together, rounded", () => {
    expect(scoreHour(row(166, 18, 34.3))).toBe(30) // 100 - 58 - 5.4 - 6.9 = 29.7
  })
  test("never below 0", () => {
    expect(scoreHour(row(400, 100, 45))).toBe(0)
  })
  test("exactly 50 AQI and exactly 32°C cost nothing", () => {
    expect(scoreHour(row(50, 0, 32))).toBe(100)
  })
})
