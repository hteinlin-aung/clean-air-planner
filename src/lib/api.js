// ============================================================
//  api.js — Tasks 8, 9 and 10
// ============================================================
import { toRows, joinByTime } from "./rows.js"

// ---{ 7 }---
// buildUrls(city) -> { air: "...", weather: "..." }
//   The exact strings for Bangkok are in tests/api.test.js.
//   The timezone "Asia/Bangkok" must become "Asia%2FBangkok":
//   look up encodeURIComponent.
export function buildUrls(city) {

    const location = `latitude=${city.lat}&longitude=${city.lon}&timezone=${encodeURIComponent(city.timezone)}&forecast_days=3`;

    return {
        air: `https://air-quality-api.open-meteo.com/v1/air-quality?${location}&hourly=us_aqi,pm2_5`,
        weather: `https://api.open-meteo.com/v1/forecast?${location}&hourly=temperature_2m,apparent_temperature,precipitation_probability`
      }
}

// ---{ 8 }---
// fetchJson(url, fetchFn = fetch) -> the JSON body.
//   - call fetchFn(url)
//   - read the body as JSON. If THAT fails (the body is not JSON), use null.
//   - response not ok -> throw new Error(<the body's reason>),
//     or new Error(`Request failed: ${status}`) when there is no reason
//   fetchFn is a parameter so the tests can pass a FAKE fetch.
//   In the app you call fetchJson(url) and the real fetch is used.
export async function fetchJson(url, fetchFn = fetch) {

    const respsonse = await fetchFn(url);
    let data = null;

    try{
        data = await respsonse.json();
    }catch(err){
        // Keep data as null if the response body isn't valid JSON.
    }

    if(!respsonse.ok){
        throw new Error(data?.reason ?? `Request failed: ${respsonse.status}`)
    }

    return data;
}


// ---{ 9 }---
// getForecast(city, fetchFn = fetch) -> the joined rows for that city.
//   - both requests AT THE SAME TIME (Promise.all)
//   - each answer has .hourly -> toRows -> then joinByTime(air, weather)
export async function getForecast(city, fetchFn = fetch) {

    const urls = buildUrls(city);

    const [air, weather]  = await Promise.all([fetchJson(urls.air,fetchFn), fetchJson(urls.weather, fetchFn)])

    const airRow = toRows(air.hourly);
    const weatherRow = toRows(weather.hourly);

    return joinByTime(airRow, weatherRow);

}



// cities.js
//    ↓ selected city
// getForecast(city)
//    ├─ buildUrls(city) → air URL + weather URL
//    ├─ fetchJson(...)  → air response + weather response
//    ├─ toRows(...)     → one row per hour for each response
//    └─ joinByTime(...) → clean combined hourly rows