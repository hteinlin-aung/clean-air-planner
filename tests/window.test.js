// Tasks 13 and 14 — src/lib/window.js
import { describe, test, expect } from "vitest"
import { bestWindow } from "../src/lib/window.js"
import { toRows, joinByTime } from "../src/lib/rows.js"
import air from "./fixtures/bangkok-air.json"
import weather from "./fixtures/bangkok-weather.json"

const rows = joinByTime(toRows(air.hourly), toRows(weather.hourly))
const short = w => w && { start: w.start, end: w.end, score: w.score }

// Small hand-made rows: hour, aqi. Weather is perfect, so the score depends only on AQI.
const make = list => list.map(([time, aqi]) => ({ time, aqi, pm25: 10, temp: 25, feelsLike: 28, rain: 0 }))

describe("bestWindow — the shape of the answer", () => {
  test("gives back start, end, score and the rows inside the window", () => {
    const w = bestWindow(make([["2026-11-27T06:00", 40], ["2026-11-27T07:00", 40]]), { hours: 2 })
    expect(w).toEqual({
      start: "2026-11-27T06:00",
      end: "2026-11-27T08:00",          // the hour AFTER the last row
      score: 100,
      rows: make([["2026-11-27T06:00", 40], ["2026-11-27T07:00", 40]]),
    })
  })
  test("no possible window -> null", () => {
    expect(bestWindow([], { hours: 2 })).toBe(null)
  })
})

describe("bestWindow — choosing", () => {
  test("picks the block with the best AVERAGE score", () => {
    const r = make([["2026-11-27T06:00", 120], ["2026-11-27T07:00", 60], ["2026-11-27T08:00", 60], ["2026-11-27T09:00", 90]])
    expect(short(bestWindow(r, { hours: 2, maxAqi: 200 }))).toEqual({ start: "2026-11-27T07:00", end: "2026-11-27T09:00", score: 95 })
  })
  test("a tie -> the EARLIEST block wins", () => {
    const r = make([["2026-11-27T06:00", 40], ["2026-11-27T07:00", 40], ["2026-11-27T08:00", 40]])
    expect(bestWindow(r, { hours: 2 }).start).toBe("2026-11-27T06:00")
  })
  test("the hours must be NEXT TO each other (a gap breaks the block)", () => {
    const r = make([["2026-11-27T06:00", 40], ["2026-11-27T08:00", 40], ["2026-11-27T09:00", 70]])
    expect(short(bestWindow(r, { hours: 2 }))).toEqual({ start: "2026-11-27T08:00", end: "2026-11-27T10:00", score: 95 })
  })
  test("hours before `from` are not allowed (the past)", () => {
    const r = make([["2026-11-27T06:00", 40], ["2026-11-27T07:00", 40], ["2026-11-27T08:00", 60], ["2026-11-27T09:00", 60]])
    expect(bestWindow(r, { hours: 2, from: "2026-11-27T08:00" }).start).toBe("2026-11-27T08:00")
  })
  test("the hour that IS `from` is allowed (it is the current hour)", () => {
    const r = make([["2026-11-27T06:00", 40], ["2026-11-27T07:00", 40], ["2026-11-27T08:00", 60]])
    expect(bestWindow(r, { hours: 2, from: "2026-11-27T07:00" }).start).toBe("2026-11-27T07:00")
  })
  test("only hours between `earliest` and `latest` (default 05:00 to 21:00)", () => {
    const r = make([["2026-11-27T03:00", 10], ["2026-11-27T04:00", 10], ["2026-11-27T05:00", 60], ["2026-11-27T06:00", 60]])
    expect(bestWindow(r, { hours: 2 }).start).toBe("2026-11-27T05:00")
  })
  test("the window must END by `latest`: 20:00 + 2 hours is too late", () => {
    const r = make([["2026-11-27T19:00", 60], ["2026-11-27T20:00", 40], ["2026-11-27T21:00", 40]])
    expect(bestWindow(r, { hours: 2 }).start).toBe("2026-11-27T19:00")
  })
  test("any hour above maxAqi (default 100) rules the block out", () => {
    const r = make([["2026-11-27T06:00", 40], ["2026-11-27T07:00", 101]])
    expect(bestWindow(r, { hours: 2 })).toBe(null)
  })
  test("does not change the rows it was given", () => {
    const r = make([["2026-11-27T06:00", 40], ["2026-11-27T07:00", 40]])
    const before = JSON.stringify(r)
    bestWindow(r, { hours: 2 })
    expect(JSON.stringify(r)).toBe(before)
  })
})

describe("bestWindow — the real Bangkok data", () => {
  test("2 hours, from 23:00 tonight", () => {
    expect(short(bestWindow(rows, { hours: 2, from: "2026-11-27T23:00" })))
      .toEqual({ start: "2026-11-29T05:00", end: "2026-11-29T07:00", score: 94 })
  })
  test("3 hours", () => {
    expect(short(bestWindow(rows, { hours: 3, from: "2026-11-27T23:00" })))
      .toEqual({ start: "2026-11-29T05:00", end: "2026-11-29T08:00", score: 94 })
  })
  test("evening only (12:00 to 21:00)", () => {
    expect(short(bestWindow(rows, { hours: 2, from: "2026-11-27T12:00", earliest: 12 })))
      .toEqual({ start: "2026-11-29T19:00", end: "2026-11-29T21:00", score: 91 })
  })
  test("too late in the forecast -> null", () => {
    expect(bestWindow(rows, { hours: 2, from: "2026-11-29T20:00" })).toBe(null)
  })
  test("very strict air (maxAqi 60) -> null: no hour in the 3 days is that clean", () => {
    expect(bestWindow(rows, { hours: 2, maxAqi: 60 })).toBe(null)
  })
})
