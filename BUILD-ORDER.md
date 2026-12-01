# Clean Air Planner — BUILD ORDER

**25 tasks · 6 phases · about 5 weeks at one task per sitting**

How it works, same as StockRoom:
- **You write all the real code.** I wrote the specs, the tests for Phases 1–2,
  and the starter files (empty functions with a contract above each one).
- **One task = one commit.**
- **Run every `npm` command in your own Terminal on your Mac**, never through me.
- After each task, run the tests and check you see the number written here.
- Stuck? Ask me for the plan, not the code.

Read `SPEC.md` first. Keep it open.

---

## Phase 0 — Set up (Tasks 1–3)

### Task 1 — Create the project

```bash
cd ~/Desktop/Claude_Cowork/git-repo
npm create vite@latest clean-air-planner -- --template react
cd clean-air-planner
npm install
npm run dev
```

**You should see:** a line like `Local: http://localhost:5173/`. Open it — the
Vite + React starter page. Press `Ctrl + C` in the Terminal to stop it.

Then:
```bash
git init
git add .
git commit -m "task 1: create the project with vite"
```

> If the `npm create` questions look different from what you expect (Vite
> changes them sometimes), choose **React** and **JavaScript** (not TypeScript).

### Task 2 — Install Vitest

```bash
npm install -D vitest
```

`-D` means "only needed while building", not in the finished app.

Open `package.json`. In `"scripts"`, add one line:
```json
"test": "vitest run"
```
(Mind the comma at the end of the line before it.)

Make a `tests` folder and copy in the first test:
```bash
mkdir tests
cp ../../CleanAirPlanner/starter/tests/setup.test.js tests/
npm test
```

**You should see:** `Tests  1 passed (1)`.

```bash
git add .
git commit -m "task 2: add vitest"
```

### Task 3 — Copy in the tests, the data and the starter files

```bash
cp -R ../../CleanAirPlanner/starter/tests/. tests/
mkdir -p src/lib
cp -R ../../CleanAirPlanner/starter/src/lib/. src/lib/
npm test
```

**You should see:** `Tests  61 failed | 4 passed (65)`.
That is correct. Every task from now on turns some red to green.


> Tip: to run one test file only:  `npx vitest run tests/time.test.js`    ////////////////////////--------------------//////////////////////


```bash
git add .
git commit -m "task 3: add tests, fixtures and starter files"
```

---

## Phase 1 — Data in (Tasks 4–10)

The goal of this phase: from two API answers to one clean list of hours.

### Task 4 — `time.js`: `nextHour`, `hourOf`

**Plan for `nextHour`:**
1. Adding 1 to the hour as text breaks at 23:00 → 24:00. Use a `Date` instead.
2. Turn the text into a Date **in UTC**, so your Mac's own timezone can't change
   anything: add `":00Z"` to the end, then `new Date(...)`.
   (`Z` means UTC. We are not really in UTC — we only borrow it so the maths is plain.)
3. `.getTime()` gives milliseconds. Add one hour = `60 * 60 * 1000`.
4. Turn it back: `new Date(ms).toISOString()` gives `"2026-11-27T07:00:00.000Z"`.
   `slice` the first 16 characters.

**Plan for `hourOf`:** `slice` the two hour characters (positions 11 and 12), then `Number(...)`.

```bash
npx vitest run tests/time.test.js
```
**You should see:** `Tests  5 passed (5)`

```bash
git add . && git commit -m "task 4: nextHour and hourOf"
```

### Task 5 — `rows.js`: `toRows`

Shapes:
```
{ time: [..72], us_aqi: [..72], pm2_5: [..72] }
   -> for each POSITION i (0 to 71)
   -> one object: every key, with that key's array[i]
   -> [ {time, us_aqi, pm2_5}, ... ]  (72 objects)
```
**Plan:** `Object.keys(hourly)` gives the key names. `hourly.time.map((_, i) => ...)`
gives you each position `i`. For each `i`, build the object with the keys →
`Object.fromEntries(keys.map(key => [key, hourly[key][i]]))`.
(The `_` means "I don't need this parameter".)

```bash
npx vitest run tests/rows.test.js
```
**You should see:** `Tests  6 failed | 5 passed (11)` — the 6 are `joinByTime`, next task.

```bash
git add . && git commit -m "task 5: toRows"
```

### Task 6 — `rows.js`: `joinByTime`

This is Drill 11, drill 12 — a lookup table.
**Plan:**
1. Build a lookup from the weather rows: `{ "2026-11-27T00:00": weatherRow, ... }`.
2. Empty `result` array. `for...of` over the air rows.
3. Find the weather row with `lookup[air.time]`. None → `continue`.
4. Build the joined row with the short names (`aqi`, `pm25`, `temp`, `feelsLike`, `rain`).
5. If any of `aqi`, `temp`, `feelsLike`, `rain` is `null` → `continue`.
   Check `=== null`, not `!value` — `0` is real.
6. `push`. Return `result`.

**You should see:** `Tests  11 passed (11)`

```bash
git add . && git commit -m "task 6: joinByTime"
```

### Task 7 — `aqi.js`: `aqiCategory`

**Plan:** `null` → return the "No data" object first. Then go down the table in
SPEC.md from the smallest limit: `aqi <= 50` → Good, `aqi <= 100` → Moderate…
Anything left is Hazardous. (A list of the levels + `.find()` is neater than six
`if`s, but six `if`s are fine.)

```bash
npx vitest run tests/aqi.test.js
```
**You should see:** `Tests  13 passed (13)`

```bash
git add . && git commit -m "task 7: aqiCategory"
```

### Task 8 — `cities.js` and `buildUrls`

1. Fill in `cities.js` from the table in SPEC.md, section 4.
2. `buildUrls`: copy the exact Bangkok strings from `tests/api.test.js`, then
   replace the numbers and the timezone with `${...}` from `city`.
   Notice that both URLs share the middle part — make it once, use it twice.

```bash
npx vitest run tests/api.test.js
```
**You should see:** `Tests  8 failed | 4 passed (12)`

```bash
git add . && git commit -m "task 8: cities and buildUrls"
```

### Task 9 — `fetchJson`

**Plan:**
1. `const response = await fetchFn(url)`
2. Read the body: `let data = null`, then `try { data = await response.json() } catch { data = null }`.
   (A broken server can send an HTML page instead of JSON. `.json()` would throw.)
3. If NOT `response.ok` → throw a new Error with `data?.reason`, or
   `` `Request failed: ${response.status}` `` when there is no reason (`??`).
4. Return `data`.

Why `fetchFn` and not just `fetch`? So the tests can give it a fake. Read the
`fakeResponse` function at the top of `tests/api.test.js` — it is short.

**You should see:** `Tests  3 failed | 9 passed (12)`

```bash
git add . && git commit -m "task 9: fetchJson"
```

### Task 10 — `getForecast`

**Plan:**
1. `buildUrls(city)`.
2. Start BOTH at once: `await Promise.all([fetchJson(urls.air, fetchFn), fetchJson(urls.weather, fetchFn)])`.
   Destructure the answer: `const [air, weather] = ...`
3. `toRows(air.hourly)` and `toRows(weather.hourly)` → `joinByTime(...)` → return it.

Pass `fetchFn` on to `fetchJson` — if you forget, the tests use the real
internet and fail.

**You should see:** `Tests  12 passed (12)`

```bash
npm test
```
**You should see:** `Tests  23 failed | 42 passed (65)` — score and window are left.

```bash
git add . && git commit -m "task 10: getForecast"
```

---

## Phase 2 — The brain (Tasks 11–13)

### Task 11 — `score.js`: `scoreHour`

**Plan:** the formula is in SPEC.md, section 5. Three penalties, each with
`Math.max(0, ...)` so being *under* the limit never adds points. Then keep it
between 0 and 100 (`Math.min`, `Math.max`), then `Math.round`.

```bash
npx vitest run tests/score.test.js
```
**You should see:** `Tests  7 passed (7)`

```bash
git add . && git commit -m "task 11: scoreHour"
```

### Task 12 — `window.js`: `bestWindow` (the sliding window)

The biggest task. Take your time.

**The idea:** look at hours 0–1, then 1–2, then 2–3… For each block, ask
"is it allowed?" and "what is its score?". Keep the best one.

**Plan:**
1. `let best = null`
2. A normal `for` loop: `i` from 0 while `i + hours <= rows.length`.
3. `const block = rows.slice(i, i + hours)` — one candidate window.
4. Is it allowed? `block.every((row, j) => ...)` — every row must pass all of:
   - `row.time >= from` (text comparison works for this date format)
   - `hourOf(row.time) >= earliest` and `hourOf(row.time) < latest`
   - `row.aqi <= maxAqi`
   - `j === 0` OR `nextHour(block[j - 1].time) === row.time` (no gap)

   Not allowed → `continue`.
5. `score` = average of `scoreHour` over the block (`reduce` ÷ `hours`), rounded.
6. If `best` is `null`, or `score > best.score` → save
   `{ start, end, score, rows: block }`. `end` is `nextHour` of the LAST row.
   Why `>` and not `>=`? With `>`, a later block with the same score does not
   replace the earlier one. That is the tie rule.
7. After the loop, return `best`.

```bash
npx vitest run tests/window.test.js
npm test
```
**You should see:** `Tests  16 passed (16)`, then **`Tests  65 passed (65)`**.

```bash
git add . && git commit -m "task 12: bestWindow"
```

### Task 13 — Try it for real

Make `scripts/try.js`:
1. Import `cities`, `getForecast`, `bestWindow`, `aqiCategory`.
2. For each city: get the forecast (real internet now — no `fetchFn`), find the
   best 2-hour window from the current hour, and `console.log` one line.
3. "The current hour" in the same text format: think about how to build it from
   the first row's date and the hour now. (Ask me for the plan if stuck.)

```bash
node scripts/try.js
```
**You should see** 4 lines like this (your times and numbers will be different —
it is a live forecast):
```
Bangkok     2026-11-29T05:00 → 07:00   score 94   Moderate
Chiang Mai  ...
Yangon      ...
Mandalay    ...
```
Your first real answer from your own app.

```bash
git add . && git commit -m "task 13: try the planner on live data"
```

---

## Phase 3 — Words (Task 14) — your own tests

### Task 14 — `words.js`: `dayLabel` and `describeWindow`

From here **you write the tests yourself**, in `tests/words.test.js`, like the
ones you have been passing. Write the tests FIRST, see them fail, then write the code.

- `dayLabel(time, now)` → `"Today"`, `"Tomorrow"`, or `"Sun 29 Nov"`.
  `now` is a parameter (not the real clock) so your tests always give the same answer.
- `describeWindow(window, now)` → `"Tomorrow 05:00–07:00"`. `null` → `"No good time in the next 3 days"`.

Aim for at least 6 tests. Send them to me — I review the tests, not just the code.

---

## Phase 4 — The React app (Tasks 15–20)

I'll write the detailed plan for each of these when you reach Phase 4.

| Task | What |
|---|---|
| 15 | Install MUI. Clean the starter page. Header, and footer with the Open-Meteo credit and the "forecast, not health advice" line. |
| 16 | City picker and hours picker (React state). |
| 17 | Load the forecast with `useEffect`: show "Loading…", an error message, or the data. |
| 18 | The "Best time" card: `describeWindow`, the AQI colour from `aqiCategory`, rain and feels-like. |
| 19 | The 24-hour AQI chart with Recharts, with the best window highlighted. |
| 20 | Compare all 4 cities in a table — 8 requests at once with `Promise.all`. |

## Phase 5 — The real world (Tasks 21–22)

| Task | What |
|---|---|
| 21 | `cache.js` (your own tests): save each forecast with the time it was saved. If the internet fails, show the saved one: "Showing data from 25 minutes ago." |
| 22 | Remember the last city and hours in `localStorage`. |

## Phase 6 — Ship it (Tasks 23–25)

| Task | What |
|---|---|
| 23 | Push to GitHub. Add GitHub Actions so the tests run on every push. Add the green badge to the README. |
| 24 | Deploy to Netlify. |
| 25 | README: screenshot, live link, how to run, "decisions I made", honest limits. Add it to your portfolio and CV. |
