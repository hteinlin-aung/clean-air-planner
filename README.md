# Clean Air Planner

![Tests](https://github.com/hteinlin-aung/clean-air-planner/actions/workflows/test.yml/badge.svg)

A small web app that tells you **the best time to go outside** in the next 3 days, using the air-quality and weather forecast.

**Live demo:** https://clean-air-planner.netlify.app/

![Clean Air Planner — best time card and 24-hour AQI chart for Bangkok](docs/screenshot.png)

---

## What it does

- **Best time card:** pick a city and how long you want to be outside (1, 2 or 3 hours). The app finds the best block of hours and shows the time, the air-quality level, the chance of rain and the "feels like" temperature.
- **24-hour AQI chart:** a bar chart of the air quality for the next 24 hours, coloured by the US AQI levels (green = good … purple = very unhealthy).
- **Compare all cities:** a table with the best time and score for Bangkok, Chiang Mai, Yangon and Mandalay side by side.
- **Works offline:** every forecast is saved in the browser. If the internet is gone, the app shows the saved forecast (up to 12 hours old) with a yellow warning.
- **Remembers your choices:** the city and the number of hours are still selected when you come back.

---

## How it works

### One rule: `src/lib` thinks, React only shows

All the logic is in **plain JavaScript functions** in `src/lib/`. They know nothing about React, so they are easy to test.
The React components in `src/components/` only call these functions and show the result.

```
Open-Meteo API ──► api.js ──► rows.js ──► window.js + score.js ──► React components
  (2 requests)    (fetch)    (join by hour)   (find the best block)      (show it)
```

| File | Job |
|---|---|
| `api.js` | Builds the two Open-Meteo URLs (air quality + weather) and fetches them |
| `rows.js` | Joins the two answers into one row per hour: `{ time, aqi, pm25, temp, feelsLike, rain }` |
| `score.js` | Gives each hour a score from 0 to 100 |
| `window.js` | Finds the best block of hours (the "sliding window") |
| `aqi.js` | Turns an AQI number into a level, label and colour |
| `words.js`, `summary.js`, `time.js` | Turn times and results into short readable text |
| `cache.js` | Saves and loads forecasts in `localStorage` for offline use |
| `prefs.js` | Saves and loads the selected city and hours |

### The score (0–100)

Every hour starts at 100 and loses points for bad air, rain and heat:

```
score = 100
      − 0.5 × (AQI above 50)
      − 0.3 × (chance of rain, %)
      − 3   × (feels-like temperature above 32 °C)
```

The result is kept between 0 and 100 and rounded.

### Finding the best time (sliding window)

`bestWindow` slides a block of 1, 2 or 3 hours over the forecast, one hour at a time. A block is only allowed if **every hour** in it is:
- not in the past,
- between 05:00 and 21:00,
- AQI 100 or lower,
- right after the hour before it (no gaps).

The block with the highest **average score** wins. If no block is allowed, the app says so instead of guessing.

---

## Tech

| Part | Tool |
|---|---|
| UI | React 19, Material UI (MUI), Recharts |
| Build | Vite |
| Tests | Vitest |
| Code style | ESLint, with the React Hooks rules |
| CI | GitHub Actions: lint, tests and build on every push |
| Hosting | Netlify (deploys automatically from `main`) |
| Data | [Open-Meteo](https://open-meteo.com/) air-quality and weather APIs (free, no API key) |

---

## Run it yourself

You need **Node.js 22.12 or newer** (or 20.19+). CI uses Node 24.

```bash
git clone https://github.com/hteinlin-aung/clean-air-planner.git
cd clean-air-planner
npm install
npm run dev        # opens the app at http://localhost:5173
```

Other commands:

```bash
npm test           # run all tests once
npm run lint       # check the code style
npm run build      # build the app into dist/
```

---

## Tests

**105 tests in 12 files**, all for the logic in `src/lib/`.

- The tests **never use the internet.** They use saved Open-Meteo answers (`tests/fixtures/`) and a **fake `fetch`**, so they give the same result every time.
- The offline cache and the saved choices are tested with a **fake `localStorage`**, including a storage that always throws (full or blocked).
- Times in the tests are fixed numbers, so a test never changes with the clock.
- GitHub Actions runs `npm run lint`, `npm test` and `npm run build` on every push. A failing test turns the badge red.

| Area | Tests |
|---|---|
| Sliding window (`window.js`) | 16 |
| Offline cache (`cache.js`) | 15 |
| AQI levels (`aqi.js`) | 13 |
| API and URLs (`api.js`) | 12 |
| Joining rows (`rows.js`) | 11 |
| Saved choices (`prefs.js`) | 9 |
| Readable text (`words.js`) | 9 |
| Time helpers (`time.js`) | 8 |
| Score (`score.js`) | 7 |
| Chart data, summary, setup | 5 |

---

## Decisions I made

- **Logic outside React.** Because the logic is in plain functions, I could write and test the whole "brain" of the app before building any screen.
- **`fetch` is a parameter.** `getForecast(city, fetchFn = fetch)` uses the real `fetch` in the app, and the tests pass a fake one. This is why the tests can run without the internet.
- **The cache gives up after 12 hours.** The forecast covers 3 days, so a saved one is still useful for a while, but after half a day it is too old to trust. Each city has its own cache, and another city's forecast is never shown.
- **Saved data is never trusted.** Text in `localStorage` can be old, broken or changed by hand. `loadPrefs` checks the city and the hours one by one, so a bad city does not throw away good hours.
- **Saving happens in the click handler, not in a `useEffect`.** The save is caused by a user action, so it runs exactly once per click.
- **The age of the cache is worked out when the data arrives**, not while the page draws. React's lint rules don't allow `Date.now()` during render, because it gives a different answer on every redraw.

---

## Honest limits

- It is a **forecast**, so it can be wrong.
- The score is **my own simple formula**, not a medical or health rule.
- Only 4 cities for now.
- The data comes from [Open-Meteo](https://open-meteo.com/), which is free for non-commercial use (credited in the app's footer).

---

## What I'd do next

- Add more cities, or let users search for any place.
- Fix small text details, like "1 minutes ago" → "1 minute ago".
- Make the JavaScript bundle smaller (MUI and Recharts make it about 870 KB).

---

## Author

**Htain Lin Aung** — [GitHub](https://github.com/hteinlin-aung) · [Portfolio](https://htainlin.netlify.app/)
