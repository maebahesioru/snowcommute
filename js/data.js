/* SnowCommute data — transparent rule-based scoring.
   The same table is mirrored in data/scoring.json so anyone can audit it.
   No black box: every point in the score comes from a row below. */
"use strict";

const SNOWCOMMUTE_DATA = {
  snowfallPoints: { none: 0, light: 10, moderate: 25, heavy: 45 },
  snowfallLabels: {
    none: "No new snow",
    light: "Light snow (under 5 cm): +10",
    moderate: "Moderate snow (5–15 cm): +25",
    heavy: "Heavy snow (over 15 cm): +45"
  },
  transportMultiplier: { walk: 1.0, bicycle: 1.4, bus: 0.8, train: 0.9 },
  transportLabels: {
    walk: "Walking",
    bicycle: "Bicycle (snow multiplies the risk ×1.4)",
    bus: "Bus (snow multiplies the risk ×0.8 — the bus does the hard part)",
    train: "Train + walk (×0.9)"
  },
  icyPoints: 20,
  windPoints: 15,
  delayPoints: 20,
  /* Thresholds: score < 30 Go, 30–59 Go carefully, >= 60 Leave early / change plan */
  thresholds: { goCarefully: 30, leaveEarly: 60 },
  extraMinutes: { goCarefully: 5, leaveEarly: 15 },

  hazards: [
    { title: "Black ice at crossings", icon: "🧊",
      what: "Crosswalks and station entrances freeze into invisible ice overnight, especially after a sunny day melts snow that refreezes by morning.",
      do: "Slow down before the crossing, take short steps, and keep your hands out of your pockets so you can catch yourself." },
    { title: "Snow walls at intersections", icon: "🏔️",
      what: "Plowed snow piles up higher than a student at corners, so drivers cannot see you — and you cannot see cars — until you step out.",
      do: "Stop at the edge of the snow wall, peek out first, and only then step into the road. Never run out from behind a snow wall." },
    { title: "Falling icicles and roof snow", icon: "🌨️",
      what: "On sunny or windy days after heavy snow, icicles and slabs of snow slide off roofs along shopping streets and station fronts.",
      do: "Walk on the side of the street away from eaves, and do not stand under roofs with snow overhanging the edge." },
    { title: "Whiteout in blowing snow", icon: "🌫️",
      what: "Strong wind can drop visibility to a few metres in seconds, and familiar landmarks disappear.",
      do: "If you cannot see the next utility pole, stop somewhere safe, tell family where you are, and wait for the gust to pass." },
    { title: "Slush and hidden puddles", icon: "💧",
      what: "Afternoon slush hides deep puddles and uneven drain covers; soaked shoes in sub-zero wind chill feet fast.",
      do: "Wear waterproof shoes on slush days and carry a spare pair of socks in your school bag." },
    { title: "Narrowed sidewalks", icon: "🚧",
      what: "Snow clearing pushes snow onto sidewalks until only one person fits, forcing students to step onto the road where cars pass close.",
      do: "Walk single file facing traffic where you must use the road edge, and make eye contact with drivers before passing a snow pile." }
  ],

  /* Bundled sample mornings (Sapporo-like), so the demo works fully offline. */
  scenarios: [
    { id: "calm", label: "Calm clear morning",
      input: { transport: "walk", snowfall: "none", icy: false, wind: false, delayed: false } },
    { id: "typical", label: "Typical snowy morning",
      input: { transport: "walk", snowfall: "moderate", icy: true, wind: false, delayed: false } },
    { id: "storm", label: "Heavy snow + train delay",
      input: { transport: "train", snowfall: "heavy", icy: true, wind: true, delayed: true } },
    { id: "bike-ice", label: "Icy morning, bicycle",
      input: { transport: "bicycle", snowfall: "light", icy: true, wind: false, delayed: false } }
  ]
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = SNOWCOMMUTE_DATA;
}
