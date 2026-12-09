// ============================================================
//  score.js — Task 11
// ============================================================

// ---{ 10 }---
// scoreHour(row) -> a whole number from 0 to 100.
//   row is one joined row: { time, aqi, pm25, temp, feelsLike, rain }
//   The formula is in SPEC.md, section 5.
//   scoreHour({ aqi: 66, rain: 0, feelsLike: 29, ... }) -> 92
export function scoreHour(row) {

    const {time, aqi, pm25, temp, feelsLike, rain} = row;

    const aqiPenalty = 0.5 * Math.max(0, aqi - 50);
    const rainPenalty = 0.3 * rain;
    const heatPenalty = 3 * Math.max(0, feelsLike - 32);

    const rawScore = 100 - aqiPenalty - rainPenalty - heatPenalty;
    const boundedScore = Math.max(0, Math.min(100, rawScore));

    return Math.round(boundedScore);
}
