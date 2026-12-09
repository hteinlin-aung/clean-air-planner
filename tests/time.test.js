// Task 5 — src/lib/time.js
import { describe, test, expect } from "vitest"
import { nextHour, hourOf, nowHour } from "../src/lib/time.js"

describe("nextHour", () => {
  test("adds one hour", () => {
    expect(nextHour("2026-11-27T06:00")).toBe("2026-11-27T07:00")
  })
  test("goes past midnight into the next day", () => {
    expect(nextHour("2026-11-27T23:00")).toBe("2026-11-28T00:00")
  })
  test("goes past the end of a month", () => {
    expect(nextHour("2026-11-30T23:00")).toBe("2026-12-01T00:00")
  })
  test("goes past the end of a year", () => {
    expect(nextHour("2026-12-31T23:00")).toBe("2027-01-01T00:00")
  })
})

describe("hourOf", () => {
  test("gives the hour as a number", () => {
    expect(hourOf("2026-11-27T06:00")).toBe(6)
    expect(hourOf("2026-11-27T18:00")).toBe(18)
    expect(hourOf("2026-11-27T00:00")).toBe(0)
  })
})


describe("nowHour", () => {
  test("gets Bangkok's date and hour", () => {
    expect(nowHour("Asia/Bangkok", new Date("2026-12-04T10:30:00Z")))
      .toBe("2026-12-04T17:00")
  })

  test("gets Yangon's date and hour", () => {
    expect(nowHour("Asia/Yangon", new Date("2026-12-04T10:30:00Z")))
      .toBe("2026-12-04T17:00")
  })

  test("handles a different local day", () => {
    expect(nowHour("Asia/Bangkok", new Date("2026-12-04T20:00:00Z")))
      .toBe("2026-12-05T03:00")
  })
})