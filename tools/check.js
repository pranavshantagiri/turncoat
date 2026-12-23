/* Tests every level and the rules.   node tools/check.js [level number]
   For each level it proves three things:
   1. A person can finish it. There is a route where you may be MARGIN ticks early or late the whole way,
      every turn happens where both colours are safe, and turns are at least a third of a second apart.
      The route is then replayed through the real game at every amount of early and late.
   2. It needs at least as many turns as the level says, even with perfect patience.
   3. The target time is slower than that comfortable route.
   Then it mashes random input to check the rules never put you inside a wall or a closed gate. */
"use strict";
var Sim = require("../src/sim.js"), LEVELS = require("../src/levels.js");
var MARGIN = 6, HOP = 4, PH = Sim.CYCLE / HOP, GX = 72, CELLS = GX * 42, REST = 5, COL = ["a", "b"];
var ACTS = [];
for (var d = 0; d < 9; d++) ACTS.push({ left: d % 3 === 1, right: d % 3 === 2, up: (d / 3 | 0) === 1, down: (d / 3 | 0) === 2 });
function px(cell) { return (cell % GX) * 8 + 4; }
function py(cell) { return (cell / GX | 0) * 8 + 4; }

/* bad[colour][phase * CELLS + cell]: is it unsafe there at any tick from lo to hi around that phase? */
function dangerMap(L, lo, hi) {
  return COL.map(function (color) {
    var out = new Uint8Array(PH * CELLS), tick = new Uint8Array(Sim.CYCLE);
    for (var c = 0; c < CELLS; c++) {
      if (!Sim.fits(L, px(c), py(c), color)) continue;
      for (var t = 0; t < Sim.CYCLE; t++) tick[t] = Sim.deadly(L, px(c), py(c), color, t) ? 1 : 0;
      for (var p = 0; p < PH; p++) for (t = lo; t <= hi; t++)
        if (tick[(p * HOP + t + Sim.CYCLE) % Sim.CYCLE]) { out[p * CELLS + c] = 1; break; }
    }
    return out;
  });
}

function solve(L, canFlip, margin, fewest) {
  var maps = L.maps || (L.maps = {}), bad = maps[margin] || (maps[margin] = margin ? dangerMap(L, -margin - HOP, margin) : dangerMap(L, 0, 0));
  /* With fewest set, routes are searched in order of turns instead of time. */
  var bare = Object.assign({}, L, { foes: [], memo: [], pellets: [] }), n = L.pellets.length, full = (1 << n) - 1;
  var move = new Int32Array(CELLS * 18), ends = new Uint8Array(CELLS * 18), grabs = new Uint8Array(CELLS * 2), exits = new Uint8Array(CELLS), i, a;
  for (i = 0; i < CELLS; i++) {
    L.pellets.forEach(function (o, k) {
      var ex = Math.max(Math.abs(o.x - px(i)) - 8, 0), ey = Math.max(Math.abs(o.y - py(i)) - 8, 0);
      if (ex * ex + ey * ey < 36) COL.forEach(function (c, j) { if (!o.k || o.k === c) grabs[i * 2 + j] |= 1 << k; });
    });
    exits[i] = L.tiles[(py(i) / 24 | 0) * 24 + (px(i) / 24 | 0)] === "E" ? 1 : 0;
    for (var c = 0; c < 2; c++) for (a = 0; a < 9; a++) {
      var s = Sim.create(bare), to = -1; s.x = px(i); s.y = py(i); s.color = COL[c];
      if (Sim.fits(L, s.x, s.y, s.color)) {
        for (var h = 0; h < HOP; h++) { s.done = false; Sim.step(s, ACTS[a]); }
        if (!((s.x - 4) % 8 || (s.y - 4) % 8)) to = ((s.y - 4) / 8) * GX + (s.x - 4) / 8;
      }
      move[(i * 2 + c) * 9 + a] = a && to === i && s.color === COL[c] ? -1 : to;
      ends[(i * 2 + c) * 9 + a] = COL.indexOf(s.color);
    }
  }
  var seen = new Uint8Array(CELLS * 2 * PH * REST * (1 << n)), ids = [], from = [], did = [], later = [];
  function push(cell, col, ph, rest, got, parent, act, wait) {
    var id = (((got * REST + rest) * PH + ph) * 2 + col) * CELLS + cell;
    if (wait) { if (!(seen[id] & 1) && !(seen[id] & 2)) { seen[id] |= 2; later.push([cell, col, ph, rest, got, parent, act]); } }
    else if (!(seen[id] & 1)) { seen[id] |= 1; ids.push(id); from.push(parent); did.push(act); }
  }
  push(((L.start.y - 4) / 8) * GX + (L.start.x - 4) / 8, 0, 0, 0, 0, -1, 0);
  for (i = 0; ; i++) {
    if (i >= ids.length) {
      var batch = later; later = []; batch.forEach(function (q) { push.apply(null, q); });
      if (i >= ids.length) return null;
    }
    var r = ids[i], cell = r % CELLS; r = (r / CELLS) | 0;
    var col = r % 2; r >>= 1;
    var ph = r % PH; r = (r / PH) | 0;
    var rest = r % REST, got = (r / REST) | 0, next = (ph + 1) % PH;
    if (got === full && exits[cell]) {
      var route = [];
      for (var p = i; from[p] >= 0; p = from[p]) route.unshift(Object.assign({ flip: did[p] >= 9 }, ACTS[did[p] % 9]));
      return route;
    }
    for (var f = 0; f < (canFlip && !rest ? 2 : 1); f++) {
      var c2 = f ? 1 - col : col;
      if (f && (!Sim.fits(L, px(cell), py(cell), COL[c2]) || Sim.dyeAt(L, px(cell), py(cell)) || bad[c2][next * CELLS + cell] || bad[col][next * CELLS + cell])) continue;
      for (a = 0; a < 9; a++) {
        var m = (cell * 2 + c2) * 9 + a, c3 = ends[m]; to = move[m];
        if (to < 0 || bad[c3][next * CELLS + to] || (margin && bad[c2][next * CELLS + cell])) continue;
        if (c3 !== c2 && (bad[c2][next * CELLS + to] || bad[c3][next * CELLS + cell])) continue; // stepping onto dye
        push(to, c3, next, f ? REST - 1 : Math.max(0, rest - 1), got | grabs[to * 2 + c3], i, f * 9 + a, f && fewest);
      }
    }
  }
}

/* Run a route in the real game with the clock shifted, as if every press came late or early. */
function replay(L, route, shift) {
  var s = Sim.create(L), flips = 0; s.t = Sim.CYCLE + shift;
  route.forEach(function (a) {
    for (var h = 0; h < HOP; h++) if (Sim.step(s, h ? Object.assign({}, a, { flip: false }) : a).indexOf("flip") >= 0) flips++;
  });
  return { ok: s.done && !s.deaths, flips: flips };
}

function mash(L, seed) {
  function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
  var s = Sim.create(L), inp = {}, last = s.color;
  for (var i = 0; i < 20000; i++) {
    if (i % 11 === 0) inp = rnd() < 0.5 ? { ax: rnd() * 2 - 1, ay: rnd() * 2 - 1 } : Object.assign({}, ACTS[rnd() * 9 | 0]);
    inp.flip = rnd() < 0.06;
    var ox = s.x, oy = s.y, ev = Sim.step(s, inp);
    if (s.done) { s = Sim.create(L); continue; }
    if (!Sim.fits(L, s.x, s.y, s.color)) return "stuck in a wall at " + s.x + "," + s.y;
    if (ev.indexOf("respawn") < 0 && Math.abs(s.x - ox) + Math.abs(s.y - oy) > 4.01) return "jumped";
    if (s.color !== last && ev.indexOf("flip") < 0 && ev.indexOf("dye") < 0 && ev.indexOf("respawn") < 0) return "colour changed without a turn";
    last = s.color;
  }
  return null;
}

/* Slips that would otherwise pass quietly. */
function typos(def) {
  var out = [];
  def.map.forEach(function (row, r) {
    if (row.length > 24) out.push("row " + r + " is longer than 24");
    row.replace(/[^ #.SECoypabAB]/g, function (ch) { out.push("unknown tile " + ch + " in row " + r); });
  });
  if (def.map.length > 14) out.push("more than 14 rows");
  if (!/[oyp]/.test(def.map.join(""))) out.push("no pellets");
  if (!(def.par > 0)) out.push("no par"); if (!(def.turns > 0)) out.push("no turns");
  def.foes.forEach(function (f) { if (!/^[abx]$/.test(f.k)) out.push("unknown button colour " + f.k); });
  return out;
}

var bad = 0, only = +process.argv[2];
if (process.argv[2] && !LEVELS[only - 1]) { console.log("There is no level " + process.argv[2]); process.exit(1); }
LEVELS.forEach(function (def, i) {
  if (only && only !== i + 1) return;
  var L = Sim.compile(def), problems = typos(def), line = (i + 1) + ". " + def.name + ": ";
  def.foes.forEach(function (f) { if (Sim.CYCLE % (f.T || 1)) problems.push("T " + f.T + " does not divide " + Sim.CYCLE);
    if (f.beat && Sim.CYCLE % (f.beat * 2)) problems.push("beat " + f.beat + " does not fit " + Sim.CYCLE); });
  for (var t = 0; t < Sim.CYCLE; t++) if (Sim.deadly(L, L.start.x, L.start.y, "a", t)) { problems.push("start is not safe"); break; }
  L.checks.forEach(function (c) {
    for (var t = 0; t < Sim.CYCLE; t++) if (Sim.deadly(L, c.x, c.y, "a", t)) { problems.push("checkpoint is not safe"); break; }
  });
  var route = solve(L, true, MARGIN);
  if (!route) problems.push(solve(L, true, 0) ? "too tight for a person" : "cannot be finished");
  else {
    var sec = route.length * HOP / 60;
    line += "comfortable " + sec.toFixed(1) + "s, target " + def.par + "s, " + replay(L, route, 0).flips + " turns";
    for (var k = -MARGIN; k <= MARGIN; k++) if (!replay(L, route, k).ok) problems.push("route fails when " + k + " ticks off");
    var lazy = replay(L, solve(L, true, MARGIN, true), 0).flips;
    line += ", " + lazy + " at least";
    if (lazy < def.turns) problems.push("needs only " + lazy + " turns, level says " + def.turns);
    if (def.par < sec * 1.15) problems.push("target is too fast");
    if (def.par > sec * 2.5) problems.push("target is too slow");
  }
  // From each group of checkpoints, with every pellet still to get, which is the worst case.
  L.checks.forEach(function (c, n) {
    if (L.checks.slice(0, n).some(function (o) { return Math.abs(o.c - c.c) + Math.abs(o.r - c.r) < 4; })) return;
    if (!solve(Object.assign({}, L, { start: c }), true, MARGIN)) problems.push("cannot be finished from the checkpoint at " + c.c + "," + c.r);
  });
  if (solve(L, false, 0)) problems.push("can be finished without turning");
  for (var q = 1; q <= 5; q++) { var m = mash(L, q * 7919); if (m) problems.push(m); }
  if (problems.length) bad++;
  console.log(line + (problems.length ? "  FAIL: " + problems.join("; ") : "  ok"));
});
process.exit(bad ? 1 : 0);
