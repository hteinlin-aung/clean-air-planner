// Tasks 6 and 7 — src/lib/rows.js
import { describe, test, expect } from "vitest"
import { toRows, joinByTime } from "../src/lib/rows.js"
import air from "./fixtures/bangkok-air.json"
import weather from "./fixtures/bangkok-weather.json"

describe("toRows — separate arrays -> one object per hour", () => {
  const hourly = { time: ["T1", "T2"], us_aqi: [68, 67], pm2_5: [17.2, 16.6] }

  test("one row per time", () => {
    expect(toRows(hourly)).toEqual([
      { time: "T1", us_aqi: 68, pm2_5: 17.2 },
      { time: "T2", us_aqi: 67, pm2_5: 16.6 },
    ])
  })
  test("works for ANY keys, not just these two", () => {
    expect(toRows({ time: ["T1"], a: [1], b: [2], c: [3] })).toEqual([{ time: "T1", a: 1, b: 2, c: 3 }])
  })
  test("empty arrays -> []", () => {
    expect(toRows({ time: [], us_aqi: [] })).toEqual([])
  })
  test("the real air data gives 72 rows", () => {
    const rows = toRows(air.hourly)
    expect(rows.length).toBe(72)
    expect(rows[18]).toEqual({ time: "2026-11-27T18:00", us_aqi: 166, pm2_5: 20.4 })
  })
  test("does not change the input", () => {
    const before = JSON.stringify(hourly)
    toRows(hourly)
    expect(JSON.stringify(hourly)).toBe(before)
  })
})

describe("joinByTime — air rows + weather rows -> one clean row per hour", () => {
  const airRows = toRows(air.hourly)
  const weatherRows = toRows(weather.hourly)

  test("the real data gives 72 joined rows", () => {
    expect(joinByTime(airRows, weatherRows).length).toBe(72)
  })
  test("a joined row has the short names", () => {
    expect(joinByTime(airRows, weatherRows)[18]).toEqual({
      time: "2026-11-27T18:00", aqi: 166, pm25: 20.4, temp: 31.7, feelsLike: 34.3, rain: 18,
    })
  })
  test("matches by TIME, not by position", () => {
    const a = [{ time: "T1", us_aqi: 50, pm2_5: 10 }, { time: "T2", us_aqi: 60, pm2_5: 12 }]
    const w = [
      { time: "T2", temperature_2m: 30, apparent_temperature: 33, precipitation_probability: 5 },
      { time: "T1", temperature_2m: 28, apparent_temperature: 31, precipitation_probability: 0 },
    ]
    expect(joinByTime(a, w).map(r => [r.time, r.temp])).toEqual([["T1", 28], ["T2", 30]])
  })
  test("an hour with no weather row is skipped", () => {
    const a = [{ time: "T1", us_aqi: 50, pm2_5: 10 }, { time: "T2", us_aqi: 60, pm2_5: 12 }]
    const w = [{ time: "T2", temperature_2m: 30, apparent_temperature: 33, precipitation_probability: 5 }]
    expect(joinByTime(a, w).map(r => r.time)).toEqual(["T2"])
  })
  test("an hour with a null value is skipped", () => {
    const a = [{ time: "T1", us_aqi: null, pm2_5: 10 }, { time: "T2", us_aqi: 60, pm2_5: 12 }]
    const w = [
      { time: "T1", temperature_2m: 28, apparent_temperature: 31, precipitation_probability: 0 },
      { time: "T2", temperature_2m: 30, apparent_temperature: 33, precipitation_probability: null },
    ]
    expect(joinByTime(a, w)).toEqual([])
  })
  test("0 is a real value, NOT missing", () => {
    const a = [{ time: "T1", us_aqi: 0, pm2_5: 0 }]
    const w = [{ time: "T1", temperature_2m: 0, apparent_temperature: 0, precipitation_probability: 0 }]
    expect(joinByTime(a, w)).toEqual([{ time: "T1", aqi: 0, pm25: 0, temp: 0, feelsLike: 0, rain: 0 }])
  })
})
