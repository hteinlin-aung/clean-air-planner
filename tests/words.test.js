import { describe, test, expect } from "vitest"
import { dayLabel, describeWindow } from "../src/lib/words.js"

describe("dayLabel", () => {
  test("same date as now -> Today", () => {
    expect(dayLabel("2026-11-27T14:00", "2026-11-27T08:00"))
      .toBe("Today")
  })

  test("next date -> Tomorrow", () => {
    expect(dayLabel("2026-11-28T05:00", "2026-11-27T08:00"))
      .toBe("Tomorrow")
  })

  test("a later date -> weekday and date", () => {
    expect(dayLabel("2026-11-29T05:00", "2026-11-27T08:00"))
      .toBe("Sun 29 Nov")
  })

  test("a later date in another month -> weekday, date and month", () => {
    expect(dayLabel("2026-12-02T05:00", "2026-11-27T08:00"))
      .toBe("Wed 2 Dec")
  })

  test("tomorrow across the end of a month -> Tomorrow", () => {
    expect(dayLabel("2026-12-01T05:00", "2026-11-30T20:00"))
      .toBe("Tomorrow")
  })
})

describe("describeWindow", () => {
  test("window today -> Today and its start/end times", () => {
    const window = {
      start: "2026-11-27T05:00",
      end: "2026-11-27T07:00"
    }

    expect(describeWindow(window, "2026-11-27T08:00"))
      .toBe("Today 05:00–07:00")
  })

  test("window tomorrow -> Tomorrow and its start/end times", () => {
    const window = {
      start: "2026-11-28T05:00",
      end: "2026-11-28T07:00"
    }

    expect(describeWindow(window, "2026-11-27T08:00"))
      .toBe("Tomorrow 05:00–07:00")
  })

  test("window on a later date -> weekday/date and times", () => {
    const window = {
      start: "2026-11-29T05:00",
      end: "2026-11-29T07:00"
    }

    expect(describeWindow(window, "2026-11-27T08:00"))
      .toBe("Sun 29 Nov 05:00–07:00")
  })

  test("null window -> no-good-time message", () => {
    expect(describeWindow(null, "2026-11-27T08:00"))
      .toBe("No good time in the next 3 days")
  })
})