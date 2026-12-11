// ---- { 20 } ----

import { aqiCategory } from "./aqi.js"

export function chartData(rows, from, count = 24){

    const startIndex = rows.findIndex(row => row.time >= from);

    if(startIndex === -1) return [];

    return rows
        .slice(startIndex, startIndex + count)
        .map(row => ({
            time: row.time,
            label: row.time.slice(11, 16),
            aqi: row.aqi,
            color: aqiCategory(row.aqi).color
        }))
}
