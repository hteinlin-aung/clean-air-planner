// ============================================================
//  rows.js — Tasks 5 and 6
// ============================================================

// ---{ 3 }---
// toRows(hourly) -> one object per hour.
//   IN:  { time: ["T1", "T2"], us_aqi: [68, 67], pm2_5: [17.2, 16.6] }
//   OUT: [ { time: "T1", us_aqi: 68, pm2_5: 17.2 },
//          { time: "T2", us_aqi: 67, pm2_5: 16.6 } ]
//   It must work for ANY keys, not only these.
export function toRows(hourly) {

    const keys = Object.keys(hourly);
    if(keys.length === 0){
        return [];
    }

    const rowCount = hourly[keys[0]].length;             // keys[0] = time, hourly[time] = ["T1", "T2"]
    const rows = [];
    for(let index= 0; index <rowCount; index++){

        const row = {};
        for(const key of keys){
            row[key] = hourly[key][index]       // row[key]= time / hourly[key][index]= time[0],time[1] / ==> time = T1, ...
        }
        rows.push(row);
    }
    return rows;
}

// ---{ 4 }---
// joinByTime(airRows, weatherRows) -> one clean row per hour.
//   IN:  airRows     [ { time, us_aqi, pm2_5 }, ... ]
//        weatherRows [ { time, temperature_2m, apparent_temperature, precipitation_probability }, ... ]
//   OUT: [ { time, aqi, pm25, temp, feelsLike, rain }, ... ]   (in airRows order)
//   - match the two lists by TIME, not by position
//   - skip an hour that has no weather row
//   - skip an hour where aqi, temp, feelsLike or rain is null
//   - 0 is a real value. Do not skip it.
export function joinByTime(airRows, weatherRows) {

    const joinedRow = [];
    for(const airRow of airRows){

        const weather = weatherRows.find( weatherRow => weatherRow.time === airRow.time);
        if(!weather){
            continue;
        }
        if( airRow.us_aqi === null ||
            weather.temperature_2m === null ||
            weather.apparent_temperature === null ||
            weather.precipitation_probability === null
        ){
            continue;
        }
        joinedRow.push({
            time: airRow.time,
            aqi: airRow.us_aqi,
            pm25: airRow.pm2_5,
            temp: weather.temperature_2m,
            feelsLike: weather.apparent_temperature,
            rain: weather.precipitation_probability
        })
    }

    return joinedRow;
}
