// ============================================================
//  window.js — Task 12
// ============================================================
import { nextHour, hourOf } from "./time.js"
import { scoreHour } from "./score.js"

// bestWindow(rows, options) -> the best block of hours, or null.
//   options: { hours = 2, from = "", earliest = 5, latest = 21, maxAqi = 100 }
//   OUT: { start: "2026-11-29T05:00",
//          end:   "2026-11-29T07:00",     <- the hour AFTER the last row
//          score: 94,                      <- average of scoreHour, rounded
//          rows:  [ ...the rows inside ] }
//   The rules are in SPEC.md, section 5. The plan is in BUILD-ORDER.md, Task 12.
export function bestWindow(rows, { hours = 2, from = "", earliest = 5, latest = 21, maxAqi = 100 } = {}) {

}
