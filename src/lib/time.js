// ============================================================
//  time.js — Task 4
//  Times look like "2026-11-27T06:00" (local time, no timezone).
// ============================================================

// nextHour(time) -> the time one hour later, in the same format.
//   nextHour("2026-11-27T06:00") -> "2026-11-27T07:00"
//   nextHour("2026-11-27T23:00") -> "2026-11-28T00:00"   (next day)
//   nextHour("2026-12-31T23:00") -> "2027-01-01T00:00"   (next year)
export function nextHour(time) {

    const nowDate = new Date(`${time}:00Z`)

    const oneHourLater = new Date(nowDate.getTime() + 60 * 60 * 1000)

    return oneHourLater.toISOString().slice(0, 16);

}

// hourOf(time) -> the hour as a NUMBER.
//   hourOf("2026-11-27T06:00") -> 6
export function hourOf(time) {

    return Number(time.slice(11, 13))

}
