// ---- { 20 } ----

import { describe, test, expect } from "vitest"
import { chartData } from "../src/lib/chart.js"
import { toRows, joinByTime } from "../src/lib/rows.js"
import air from "./fixtures/bangkok-air.json"
import weather from "./fixtures/bangkok-weather.json"

const rows = joinByTime(
  toRows(air.hourly),
  toRows(weather.hourly)
)

describe("chartData", () => {
  test("returns 24 chart rows starting at the requested hour", () => {
    const data = chartData(rows, "2026-11-27T05:00")

    expect(data).toHaveLength(24)
    expect(data[0]).toEqual({
      time: "2026-11-27T05:00",
      label: "05:00",
      aqi: 66,
      color: "#ffff00"
    })
  })

  test("returns only the rows remaining near the end of the forecast", () => {
    const lastRow = rows.at(-1)
    const data = chartData(rows, lastRow.time)

    expect(data.length).toBeLessThan(24)
    expect(data[0].time).toBe(lastRow.time)
  })
})