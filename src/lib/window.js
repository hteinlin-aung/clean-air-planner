// ============================================================
//  window.js — Task 12
// ============================================================
import { nextHour, hourOf } from "./time.js"
import { scoreHour } from "./score.js"

// ---{ 11 }---
// bestWindow(rows, options) -> the best block of hours, or null.
//   options: { hours = 2, from = "", earliest = 5, latest = 21, maxAqi = 100 }
//   OUT: { start: "2026-11-29T05:00",
//          end:   "2026-11-29T07:00",     <- the hour AFTER the last row
//          score: 94,                      <- average of scoreHour, rounded
//          rows:  [ ...the rows inside ] }
//   The rules are in SPEC.md, section 5. The plan is in BUILD-ORDER.md, Task 12.
export function bestWindow(rows, { hours = 2, from = "", earliest = 5, latest = 21, maxAqi = 100 } = {}) {

    let best = null;

    for(let i = 0; i + hours <= rows.length; i ++){        //if 5 rows and hours is 2, a block can start at index 3, but not index 4.

        const block = rows.slice(i, i + hours);         //- If hours is 2 and i is 0, it takes rows at indexes 0 and 1.
        const allowed = block.every((row, j) => {
            return (
                row.time >= from &&                    //if from is "2026-11-27T08:00", a block containing "2026-11-27T07:00" is not allowed.
                hourOf(row.time) >= earliest &&
                hourOf(row.time) < latest &&
                row.aqi <= maxAqi &&
                (j === 0 || nextHour(block[j - 1].time) === row.time)   //this row starts exactly one hour after it. If there’s a gap, the check is false
    //true for first row,           //the previous row
    // which has no previous row
    // in this block to compare.
            )
        })

        if(!allowed) continue;

        const totalScore = block.reduce((sum, row) => sum + scoreHour(row), 0);
        const score = Math.round(totalScore / hours);

        if(best === null || score > best.score){
            best = {
                start: block[0].time,
                end: nextHour(block[block.length -1].time),     //the last row in the block
                score,
                rows: block
            }
        }
    }

    return best;
}
