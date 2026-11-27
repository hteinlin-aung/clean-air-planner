// Task 8 — src/lib/aqi.js
import { describe, test, expect } from "vitest"
import { aqiCategory } from "../src/lib/aqi.js"

describe("aqiCategory — US AQI number -> level, label, colour", () => {
  test.each([
    [0,   1, "Good",                           "#00e400"],
    [50,  1, "Good",                           "#00e400"],
    [51,  2, "Moderate",                       "#ffff00"],
    [100, 2, "Moderate",                       "#ffff00"],
    [101, 3, "Unhealthy for Sensitive Groups", "#ff7e00"],
    [150, 3, "Unhealthy for Sensitive Groups", "#ff7e00"],
    [151, 4, "Unhealthy",                      "#ff0000"],
    [200, 4, "Unhealthy",                      "#ff0000"],
    [201, 5, "Very Unhealthy",                 "#8f3f97"],
    [300, 5, "Very Unhealthy",                 "#8f3f97"],
    [301, 6, "Hazardous",                      "#7e0023"],
    [500, 6, "Hazardous",                      "#7e0023"],
  ])("AQI %i -> level %i, %s", (aqi, level, label, color) => {
    expect(aqiCategory(aqi)).toEqual({ level, label, color })
  })

  test("null -> No data", () => {
    expect(aqiCategory(null)).toEqual({ level: 0, label: "No data", color: "#9e9e9e" })
  })
})
