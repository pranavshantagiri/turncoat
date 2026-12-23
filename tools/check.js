/* Proves every level can be finished, and that it can't be finished without turning.
   Usage: node tools/check.js [level number]
   It searches 4-tick moves on an 8px lattice, then replays the route through the real game step. */
"use strict";
var Sim = require("../src/sim.js"), LEVELS = require("../src/levels.js");
var HOP = 4, CYCLE = Sim.CYCLE, PH = CYCLE / HOP, GX = 72, COOLS = Sim.FLIP_COOLDOWN / HOP + 1;

/* Search state packed into one number: threads, turn cooldown, clock phase, colour, cell. */
function solve(L, canFlip) {
  var CELLS = GX * 42, nT = L.threads.length, colors = ["a", "b"];
  var acts = [], d, i;
  for (d = 0; d < 9; d++) acts.push({ left: d % 3 === 1, right: d % 3 === 2, up: (d / 3 | 0) === 1, down: (d / 3 | 0) === 2 });
  var move = new Int32Array(CELLS * 2 * PH * 9);        // 0 unknown, -1 blocked or deadly, else cell + 1
  var grabs = new Uint8Array(CELLS), exits = new Uint8Array(CELLS);
  for (i = 0; i < CELLS; i++) {
    var gx = (i % GX) * 8 + 4, gy = (i / GX | 0) * 8 + 4;
    L.threads.forEach(function (o, k) {
      var ex = Math.max(Math.abs(o.x - gx) - 8, 0), ey = Math.max(Math.abs(o.y - gy) - 8, 0);
      if (ex * ex + ey * ey < 36) grabs[i] |= 1 << k;
    });
    exits[i] = L.tiles[(gy / 24 | 0) * 24 + (gx / 24 | 0)] === "E" ? 1 : 0;
  }
  function travel(cell, col, ph, a) {
    var key = ((ph * 9 + a) * 2 + col) * CELLS + cell, v = move[key];
    if (v) return v;
    var s = Sim.create(L), sx = s.x = (cell % GX) * 8 + 4, sy = s.y = (cell / GX | 0) * 8 + 4;
    s.color = colors[col]; s.t = ph * HOP;
    for (var h = 0; h < HOP && !s.dead; h++) { s.done = false; Sim.step(s, acts[a]); }
    v = s.dead || (s.x - 4) % 8 || (s.y - 4) % 8 || (a && s.x === sx && s.y === sy) ? -1 : ((s.y - 4) / 8) * GX + (s.x - 4) / 8 + 1;
    return (move[key] = v);
  }
  var size = CELLS * 2 * PH * COOLS * (1 << nT), seen = new Uint8Array((size >> 3) + 1);
  var ids = [], from = [], did = [], full = (1 << nT) - 1;
  function push(cell, col, ph, cool, got, parent, act) {
    var id = (((got * COOLS + cool) * PH + ph) * 2 + col) * CELLS + cell;
    if (seen[id >> 3] & (1 << (id & 7))) return;
    seen[id >> 3] |= 1 << (id & 7);
    ids.push(id); from.push(parent); did.push(act);
  }
  push(((L.start.y - 4) / 8) * GX + (L.start.x - 4) / 8, 0, 0, 0, 0, -1, 0);
  for (i = 0; i < ids.length; i++) {
    var r = ids[i], cell = r % CELLS; r = (r / CELLS) | 0;
    var col = r % 2; r >>= 1;
    var ph = r % PH; r = (r / PH) | 0;
    var cool = r % COOLS, got = (r / COOLS) | 0;
    if (got === full && exits[cell]) {
      var route = [];
      for (var p = i; from[p] >= 0; p = from[p]) route.unshift(Object.assign({ flip: did[p] >= 9 }, acts[did[p] % 9]));
      return { ticks: route.length * HOP, route: route };
    }
    for (var f = 0; f < (canFlip && !cool ? 2 : 1); f++) {
      var c2 = f ? 1 - col : col;
      if (f && !Sim.fits(L, (cell % GX) * 8 + 4, (cell / GX | 0) * 8 + 4, colors[c2])) continue;
      for (d = 0; d < 9; d++) {
        var to = travel(cell, c2, ph, d);
        if (to > 0) push(to - 1, c2, (ph + 1) % PH, f ? COOLS - 1 : Math.max(0, cool - 1), got | grabs[to - 1], i, f * 9 + d);
      }
    }
  }
  return null;
}

function replay(L, route) {
  var s = Sim.create(L), flips = 0;
  route.forEach(function (a) {
    for (var h = 0; h < HOP; h++)
      if (Sim.step(s, h ? Object.assign({}, a, { flip: false }) : a).indexOf("flip") >= 0) flips++;
  });
  return { ok: s.done && s.deaths === 0, flips: flips };
}

var bad = 0, only = +process.argv[2];
LEVELS.forEach(function (def, i) {
  if (only && only !== i + 1) return;
  var L = Sim.compile(def), problems = [];
  def.foes.forEach(function (f) { if (CYCLE % (f.T || 1)) problems.push("T " + f.T + " does not divide " + CYCLE); });
  var best = solve(L, true), line = (i + 1) + ". " + def.name + ": ";
  if (!best) problems.push("cannot be finished");
  else {
    var r = replay(L, best.route), sec = best.ticks / 60;
    line += "best " + sec.toFixed(1) + "s, par " + def.par + "s, " + r.flips + " turns";
    if (!r.ok) problems.push("route failed on replay");
    if (def.par < sec) problems.push("par is faster than the best route");
    if (solve(L, false)) problems.push("can be finished without turning");
  }
  if (problems.length) bad++;
  console.log(line + (problems.length ? "  FAIL: " + problems.join("; ") : "  ok"));
});
process.exit(bad ? 1 : 0);
