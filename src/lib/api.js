// ============================================================
//  api.js — Tasks 8, 9 and 10
// ============================================================
import { toRows, joinByTime } from "./rows.js"

// buildUrls(city) -> { air: "...", weather: "..." }
//   The exact strings for Bangkok are in tests/api.test.js.
//   The timezone "Asia/Bangkok" must become "Asia%2FBangkok":
//   look up encodeURIComponent.
export function buildUrls(city) {

}

// fetchJson(url, fetchFn = fetch) -> the JSON body.
//   - call fetchFn(url)
//   - read the body as JSON. If THAT fails (the body is not JSON), use null.
//   - response not ok -> throw new Error(<the body's reason>),
//     or new Error(`Request failed: ${status}`) when there is no reason
//   fetchFn is a parameter so the tests can pass a FAKE fetch.
//   In the app you call fetchJson(url) and the real fetch is used.
export async function fetchJson(url, fetchFn = fetch) {

}

// getForecast(city, fetchFn = fetch) -> the joined rows for that city.
//   - both requests AT THE SAME TIME (Promise.all)
//   - each answer has .hourly -> toRows -> then joinByTime(air, weather)
export async function getForecast(city, fetchFn = fetch) {

}
