# Clean Air Planner — SPEC

**One sentence:** a web app that answers *"I want to be outside for 2 hours —
when is the best time in the next 3 days?"* using live air-quality and
weather forecasts.

Repo name: `clean-air-planner` · Code folder: `Claude_Cowork/git-repo/clean-air-planner/`
This planning folder (`CleanAirPlanner/`) is **not** part of the repo.

---

## 1. What the user sees

1. Pick a **city**: Bangkok, Chiang Mai, Yangon or Mandalay.
2. Pick **how long**: 1, 2 or 3 hours.
3. A big card answers: **"Best time: Sat 29 Nov, 05:00–07:00"**, with the air
   label and colour (e.g. *Moderate*), rain chance and feels-like temperature.
4. A chart of the next 24 hours of AQI, with the best window highlighted.
5. A table comparing the best time in **all 4 cities**.
6. If the internet is down, it shows the last saved forecast and says how old it is.
7. A footer: data credit to Open-Meteo, and a line saying this is a forecast,
   not health advice.

## 2. Tech

| Part | Tool |
|---|---|
| Build tool | Vite |
| UI | React + Material UI (MUI) |
| Chart | Recharts |
| Tests | Vitest |
| CI | GitHub Actions — runs the tests on every push |
| Hosting | Netlify |

**No backend.** Both APIs are free, need no key, and allow requests straight
from a web page (checked 2026-11-27).

## 3. The data (checked against the real API on 2026-11-27)

Two APIs from Open-Meteo. Both take a latitude, longitude and timezone, and
both answer with **72 hours** (3 days), starting at 00:00 today, local time.

**The important thing about the shape:** the hours are NOT one object each.
They are **separate arrays that line up by position**:

```json
"hourly": {
  "time":   ["2026-11-27T00:00", "2026-11-27T01:00", ...],
  "us_aqi": [68, 67, ...],
  "pm2_5":  [17.2, 16.6, ...]
}
```

`time[0]` goes with `us_aqi[0]` and `pm2_5[0]`. Your first job is to turn this
into one object per hour.

**A bad request does not reject.** It comes back with status `400` and:
```json
{ "reason": "Latitude must be in range of -90 to 90°. Given: 999.0.", "error": true }
```

Real saved copies are in `starter/tests/fixtures/`.

Values can be `null` when the forecast has no data for that hour. Treat
`null` as "no data", but `0` as a real value.

## 4. The cities

| id | name | lat | lon | timezone |
|---|---|---|---|---|
| `bangkok` | Bangkok | 13.75 | 100.5 | `Asia/Bangkok` |
| `chiang-mai` | Chiang Mai | 18.79 | 98.98 | `Asia/Bangkok` |
| `yangon` | Yangon | 16.87 | 96.2 | `Asia/Yangon` |
| `mandalay` | Mandalay | 21.97 | 96.08 | `Asia/Yangon` |

Yangon and Mandalay are 30 minutes behind Bangkok. Each city asks the API for
its **own** timezone, so every time you show is local to that city.

## 5. The rules

### The score of one hour (0 = bad, 100 = perfect)

```
score = 100
      − 0.5 × (AQI above 50)
      − 0.3 × (rain chance %)
      − 3   × (feels-like °C above 32)
```
Rounded to a whole number. Never below 0, never above 100.

Example: AQI 66, rain 0%, feels 29°C → 100 − 8 = **92**.

### The best window

A **window** is `hours` hours in a row. It is allowed only if **every** hour in it:
- is at or after `from` (the current hour) — the past is not allowed,
- starts at or after `earliest` (default 05:00), and before `latest` (default 21:00),
- has AQI at or below `maxAqi` (default 100 — "Moderate" or better),
- comes exactly one hour after the hour before it (no gaps).

The window's score is the **average** of its hours' scores, rounded.
The best window has the **highest** score. A tie → the **earliest** one wins.
No allowed window → `null`.

### AQI categories (US EPA)

| AQI | Level | Label | Colour |
|---|---|---|---|
| 0–50 | 1 | Good | `#00e400` |
| 51–100 | 2 | Moderate | `#ffff00` |
| 101–150 | 3 | Unhealthy for Sensitive Groups | `#ff7e00` |
| 151–200 | 4 | Unhealthy | `#ff0000` |
| 201–300 | 5 | Very Unhealthy | `#8f3f97` |
| 301+ | 6 | Hazardous | `#7e0023` |
| `null` | 0 | No data | `#9e9e9e` |

## 6. The code layout

```
src/
  lib/          plain JavaScript, no React — all of it tested
    time.js     nextHour, hourOf
    rows.js     toRows, joinByTime
    aqi.js      aqiCategory
    cities.js   the 4 cities
    api.js      buildUrls, fetchJson, getForecast
    score.js    scoreHour
    window.js   bestWindow
    words.js    dayLabel, describeWindow        (you write the tests)
    cache.js    saveForecast, loadForecast, ageInMinutes  (you write the tests)
  components/   React
  App.jsx
tests/          Vitest tests + fixtures
```

**The rule:** everything that *thinks* lives in `src/lib/` and has tests.
React components only *show* things and call `lib` functions.

## 7. Things to say in an interview

- **Turning parallel arrays into rows**, then **joining two APIs by time**
  with a lookup table.
- **Sliding window:** checking every block of N hours, and why a gap in the
  data must break a block.
- **Fake fetch in tests:** the functions take `fetchFn` as a parameter, so the
  tests run offline and always give the same result.
- **`Promise.all`:** two requests at the same time — and a test that proves it.
- **`response.ok`:** the API answers bad requests with 400 and a reason; the
  app shows that reason instead of crashing.

## 8. Honest limits (put these in the README)

- It is a **forecast**, so it can be wrong.
- The score is my own simple formula, not a medical rule.
- Data: Open-Meteo, free for non-commercial use. Credit them in the footer.
