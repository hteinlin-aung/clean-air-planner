import { cities } from "../src/lib/cities.js"
import { getForecast } from "../src/lib/api.js"
import { bestWindow } from "../src/lib/window.js"
import { aqiCategory } from "../src/lib/aqi.js"
import { nowHour } from "../src/lib/time.js"


// ---{ 12 }---
for(const city of cities){

    const rows = await getForecast(city);
    if(rows.length === 0){
        console.log(`${city.name}: no forecast data`)
        continue;
    }

    // const hourText = new Intl.DateTimeFormat("en-GB", {
    //     timeZone: city.timezone,
    //     hour: "2-digit",
    //     hourCycle: "h23"
    //   }).format(new Date())

    // const from = `${rows[0].time.slice(0, 10)}T${hourText}:00`
//                           extracts YYYY-MM-DD

    const from = nowHour(city.timezone);

    const window = bestWindow(rows, { hours: 2, from });
    if (window === null) {
        console.log(`${city.name}: no suitable 2-hour window`)
        continue
    }

    const label = aqiCategory(window.rows[0].aqi).label
    console.log(
        `${city.name.padEnd(12)} ${window.start} → ${window.end.slice(11)}   score ${window.score}   ${label}`
      )
}
