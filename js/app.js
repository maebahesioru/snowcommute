/* SnowCommute app logic — vanilla JS, no dependencies.
   Pure scoring (computeRisk) is separated from DOM code so it can be
   unit-tested in Node; the DOM part only runs in a browser. */
"use strict";

/* global SNOWCOMMUTE_DATA */
const DATA = (typeof SNOWCOMMUTE_DATA !== "undefined")
  ? SNOWCOMMUTE_DATA
  : (typeof require !== "undefined" ? require("./data.js") : null);

function computeRisk(input, data) {
  const d = data || DATA;
  const reasons = [];
  let base = 0;

  base += d.snowfallPoints[input.snowfall] || 0;
  if (input.snowfall !== "none") reasons.push(d.snowfallLabels[input.snowfall]);

  if (input.icy) { base += d.icyPoints; reasons.push("Icy sidewalks: +" + d.icyPoints); }
  if (input.wind) { base += d.windPoints; reasons.push("Strong wind / blowing snow: +" + d.windPoints); }
  if (input.delayed) { base += d.delayPoints; reasons.push("Line delayed or suspended: +" + d.delayPoints); }

  const mult = d.transportMultiplier[input.transport] || 1;
  const score = Math.min(100, Math.round(base * mult));
  if (mult !== 1) reasons.push(d.transportLabels[input.transport]);

  let level, label, action, extraMinutes;
  if (score >= d.thresholds.leaveEarly) {
    level = "danger"; extraMinutes = d.extraMinutes.leaveEarly;
    label = "Leave " + extraMinutes + " minutes early";
    action = input.transport === "bicycle"
      ? "Do not cycle today. Walk, or take your backup route (bus / a ride from family)."
      : "Leave " + extraMinutes + " minutes early and use your backup route if your usual one is disrupted.";
  } else if (score >= d.thresholds.goCarefully) {
    level = "warn"; extraMinutes = d.extraMinutes.goCarefully;
    label = "Go carefully";
    action = "Leave " + extraMinutes + " minutes early. Watch for black ice and snow walls at intersections." +
      (input.transport === "bicycle" ? " Strongly consider walking instead of cycling." : "");
  } else {
    level = "ok"; extraMinutes = 0;
    label = "Go";
    action = "Conditions look normal for a snow-country morning. Leave at your usual time and stay alert at crossings.";
  }
  return { score, level, label, action, extraMinutes, reasons };
}

function shiftTime(hhmm, deltaMinutes) {
  const parts = String(hhmm || "07:25").split(":");
  let mins = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10) + deltaMinutes;
  mins = ((mins % 1440) + 1440) % 1440;
  const h = String(Math.floor(mins / 60)).padStart(2, "0");
  const m = String(mins % 60).padStart(2, "0");
  return h + ":" + m;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { computeRisk, shiftTime };
}

/* ---------------- Browser only below ---------------- */
if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  const state = { transport: "walk" };
  let lastResult = computeRisk(readInput());

  function readInput() {
    return {
      transport: state.transport,
      snowfall: $("snowfall").value,
      icy: $("icy").checked,
      wind: $("wind").checked,
      delayed: $("delayed").checked
    };
  }

  function loadCard() {
    try { return JSON.parse(localStorage.getItem("snowcommute-card") || "{}"); }
    catch (e) { return {}; }
  }

  function render() {
    lastResult = computeRisk(readInput());
    const v = $("verdict");
    v.className = "verdict level-" + lastResult.level;
    $("verdict-label").textContent = lastResult.label;
    $("verdict-score").textContent = lastResult.score;
    $("verdict-action").textContent = lastResult.action;
    $("verdict-reasons").innerHTML = lastResult.reasons.length
      ? lastResult.reasons.map((r) => "<li>" + r + "</li>").join("")
      : "<li>No risk factors selected.</li>";
    renderAdjusted();
    renderShare();
  }

  function renderAdjusted() {
    const card = loadCard();
    const el = $("adjusted-time");
    if (!card.leave) { el.textContent = ""; return; }
    const adjusted = shiftTime(card.leave, -lastResult.extraMinutes);
    el.textContent = lastResult.extraMinutes > 0
      ? "Today: leave at " + adjusted + " instead of " + card.leave + " (" + lastResult.extraMinutes + " min early). Usual trip: " + (card.minutes || "?") + " min" + (card.backup ? " · Backup: " + card.backup : "") + "."
      : "Today: leave at your usual " + card.leave + ". Usual trip: " + (card.minutes || "?") + " min.";
  }

  function renderShare() {
    const card = loadCard();
    const leave = card.leave ? shiftTime(card.leave, -lastResult.extraMinutes) : null;
    const route = lastResult.extraMinutes >= 15 && card.backup ? card.backup : (card.route || "my usual route");
    $("share-text").value =
      "SnowCommute check: risk is " + lastResult.score + "/100 today (" + lastResult.label + "). " +
      (leave ? "I'm leaving at " + leave + " " : "I'm leaving at my usual time ") +
      "and taking " + route + ".";
  }

  function applyInput(input) {
    state.transport = input.transport;
    document.querySelectorAll("#transport-chips .chip").forEach((c) => {
      const on = c.dataset.transport === input.transport;
      c.classList.toggle("selected", on);
      c.setAttribute("aria-checked", on ? "true" : "false");
    });
    $("snowfall").value = input.snowfall;
    $("icy").checked = input.icy;
    $("wind").checked = input.wind;
    $("delayed").checked = input.delayed;
    render();
  }

  document.querySelectorAll("#transport-chips .chip").forEach((c) => {
    c.addEventListener("click", () => { state.transport = c.dataset.transport; applyInput(readInput()); });
  });
  ["snowfall", "icy", "wind", "delayed"].forEach((id) => $(id).addEventListener("change", render));

  /* Hazard notes */
  $("hazard-list").innerHTML = DATA.hazards.map((h) =>
    "<li><h3>" + h.icon + " " + h.title + "</h3><p>" + h.what + "</p><p class='do'>What to do: " + h.do + "</p></li>"
  ).join("");

  /* Scenario chips */
  $("scenario-chips").innerHTML = DATA.scenarios.map((s) =>
    "<button type='button' class='chip' data-scenario='" + s.id + "'>" + s.label + "</button>"
  ).join("");
  document.querySelectorAll("[data-scenario]").forEach((b) => {
    b.addEventListener("click", () => {
      const s = DATA.scenarios.find((x) => x.id === b.dataset.scenario);
      if (s) applyInput(s.input);
    });
  });

  /* Commute card: restore, then save */
  const saved = loadCard();
  if (saved.route) $("route-name").value = saved.route;
  if (saved.minutes) $("usual-minutes").value = saved.minutes;
  if (saved.leave) $("usual-leave").value = saved.leave;
  if (saved.backup) $("backup-route").value = saved.backup;

  $("save-card").addEventListener("click", () => {
    const card = {
      route: $("route-name").value.trim(),
      minutes: $("usual-minutes").value,
      leave: $("usual-leave").value,
      backup: $("backup-route").value.trim()
    };
    try { localStorage.setItem("snowcommute-card", JSON.stringify(card)); } catch (e) { /* private mode */ }
    render();
  });

  $("copy-share").addEventListener("click", async () => {
    const text = $("share-text").value;
    try { await navigator.clipboard.writeText(text); $("copied-note").textContent = "Copied!"; }
    catch (e) { $("share-text").select(); document.execCommand("copy"); $("copied-note").textContent = "Copied!"; }
    setTimeout(() => { $("copied-note").textContent = ""; }, 2500);
  });

  render();
}
