// ============================================================
//  rows.js — Tasks 5 and 6
// ============================================================

// toRows(hourly) -> one object per hour.
//   IN:  { time: ["T1", "T2"], us_aqi: [68, 67], pm2_5: [17.2, 16.6] }
//   OUT: [ { time: "T1", us_aqi: 68, pm2_5: 17.2 },
//          { time: "T2", us_aqi: 67, pm2_5: 16.6 } ]
//   It must work for ANY keys, not only these.
export function toRows(hourly) {

}

// joinByTime(airRows, weatherRows) -> one clean row per hour.
//   IN:  airRows     [ { time, us_aqi, pm2_5 }, ... ]
//        weatherRows [ { time, temperature_2m, apparent_temperature, precipitation_probability }, ... ]
//   OUT: [ { time, aqi, pm25, temp, feelsLike, rain }, ... ]   (in airRows order)
//   - match the two lists by TIME, not by position
//   - skip an hour that has no weather row
//   - skip an hour where aqi, temp, feelsLike or rain is null
//   - 0 is a real value. Do not skip it.
export function joinByTime(airRows, weatherRows) {

}
