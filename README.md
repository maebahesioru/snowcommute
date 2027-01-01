# SnowCommute — Safe School Commute Navigator for Snow Country Students

A snow-morning decision tool built by a student who actually commutes through Sapporo winters.

**Cosmo Hacks 2026 — Middle/High School division**

## The problem

In Sapporo, the hardest part of a school morning in winter is not studying — it is deciding *how* to get to school at all. Heavy snow delays trains, sidewalks disappear under ice, and the route that was fine yesterday can be dangerous today. Students and parents make this decision every morning with scattered information: a weather app here, a train status page there, and guesswork in between.

## What SnowCommute does

One 30-second check that ends in a single verdict — **Go**, **Go carefully**, or **Leave 15 minutes early**:

1. **Morning Check** — Pick your commute pattern (walk / bicycle / bus / train + walk) and tick today's conditions: snowfall level, icy sidewalks, wind, and whether your line is delayed. SnowCommute combines them into a transparent risk score (0–100) and a concrete action, not just a number.
2. **Route Hazard Notes** — Six snow-country hazards students actually meet (black ice at crossings, snow walls blocking visibility at intersections, falling icicles, whiteouts, slush, narrowed sidewalks), each with a one-line "what to do" in plain language.
3. **My Commute Card** — Save your normal route, usual travel time, usual departure time and a backup route. On a bad morning the app shows your adjusted departure time automatically.
4. **Family Share Text** — One tap generates a short message to send to family, e.g. "SnowCommute check: risk is 90/100 today (Leave 15 minutes early). I'm leaving at 07:10 and taking the city bus from the stop by the park."

Four bundled sample Sapporo mornings (calm / typical / heavy snow + train delay / icy bicycle) let anyone try the full flow instantly, including judges — no setup needed.

## How to run it

No build step, no server, no API key.

- **Easiest:** open `index.html` in any modern browser.
- **Or serve it:** `python3 -m http.server 8000` in this folder, then open `http://localhost:8000`.
- It also works hosted as a static site (e.g. GitHub Pages) and keeps working offline after the first load.

## How it works / tech

- Plain **HTML, CSS and vanilla JavaScript** — intentionally no framework and no backend, so it loads instantly on any phone, even on weak station Wi-Fi.
- The risk model is a **transparent rule-based scoring table**: snowfall points (0/10/25/45) + ice (+20) + wind (+15) + delay (+20), multiplied by transport type (walk ×1.0, bicycle ×1.4, bus ×0.8, train + walk ×0.9), capped at 100. Thresholds: under 30 = Go, 30–59 = Go carefully (+5 min), 60+ = Leave 15 minutes early. The table lives in `js/data.js` and is mirrored in `data/scoring.json` — anyone can open it and see exactly why the app gave its verdict.
- **Privacy by design:** the Commute Card is stored only in the browser's `localStorage`. No accounts, no tracking, no personal data ever leaves the device.
- **Honest about data:** SnowCommute never pretends to have live data it doesn't have. For train/bus delays it asks the student to check the official status page and tick a box, instead of guessing.

## Project structure

```
index.html        Page: Morning Check, Hazard Notes, Commute Card, Family Share
css/styles.css    Mobile-first responsive styles, dark-mode support
js/data.js        Scoring table, hazard notes, sample scenarios (embedded data)
js/app.js         Risk computation (pure, Node-testable) + browser UI wiring
data/scoring.json Human-readable mirror of the scoring table
DEMO_VIDEO_SCRIPT.md  Shot-by-shot script for the 2–3 minute demo video
```

## Testing

The scoring logic is pure JavaScript and can be checked without a browser:

```bash
node --check js/data.js && node --check js/app.js
node -e "const {computeRisk}=require('./js/app.js'); console.log(computeRisk({transport:'train',snowfall:'heavy',icy:true,wind:true,delayed:true}))"
# → score 90, "Leave 15 minutes early"
```

## AI use disclosure

AI tools were used to help write and review code for this project. The scoring rules, hazard content, design decisions and the problem itself are the author's own, based on a real daily commute in Sapporo. This disclosure is also made on the Devpost page and in the demo video, as the Cosmo Hacks rules require.

## What's next

- Optional live weather data from a public API where available, clearly labelled as live vs. manual input.
- English/Japanese language toggle (current build is English-first for judging).
- A printable "winter commute checklist" schools could hand out in December.

## License

MIT — see `LICENSE` if included, otherwise treat the code as MIT-licensed sample hackathon work.
