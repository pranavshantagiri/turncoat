/* Tests the rules and every level.   node tools/check.js [arcade|story] [level number]
   For each level it proves that:
   - a person can finish it: there is a route where you may be MARGIN ticks early or late the whole way,
     every turn happens where both colours are safe, and turns are at least a third of a second apart.
     The route is replayed in the real game at every amount of early and late
   - it needs at least as many turns as it says, however patient you are
   - it can be finished from each checkpoint, and nothing can hurt you at the start or a checkpoint
   - the target time is slower than the comfortable route, but not by miles
   - mashing the controls never puts you in a wall, a closed gate or a locked door.
   Big levels are solved one zone at a time: eat the zone's pellets, go through its lock, reach its checkpoint. */
"use strict";
var Sim = require("../src/sim.js"), ARCADE = require("../src/levels.js").LEVELS, STORY = require("../src/story.js");
var MARGIN = 6, HOP = 4, CYCLE = Sim.CYCLE, PH = CYCLE / HOP, REST = 5, COL = ["a", "b"], ACTS = [];
for (var d = 0; d < 9; d++) ACTS.push({ left: d % 3 === 1, right: d % 3 === 2, up: (d / 3 | 0) === 1, down: (d / 3 | 0) === 2 });

function Ints() { this.a = new Int32Array(1 << 16); this.n = 0; }
Ints.prototype.push = function (v) {
  if (this.n === this.a.length) { var b = new Int32Array(this.n * 2); b.set(this.a); this.a = b; }
  this.a[this.n++] = v;
};

/* One leg. from: {x, y, color, t}. had: pellets already eaten. need: pellets to eat. goal(x, y): the end. */
function leg(L, from, had, need, goal, canFlip, margin, fewest) {
  var gx = L.cols * 3, bare = Object.assign({}, L, { foes: [], memo: [], pellets: [], checks: [] });
  var index = {}, xs = [], ys = [], moves = [], i, a, c, st, bits = [];
  L.pellets.forEach(function (o, k) { if (need & (1 << k)) bits.push(o); });
  var full = (1 << bits.length) - 1;
  function cellAt(x, y) {
    var k = ((y - 4) / 8) * gx + (x - 4) / 8;
    if (index[k] === undefined) { index[k] = xs.length; xs.push(x); ys.push(y); }
    return index[k];
  }
  // Every cell that can be reached at all, and where each move leads. st 1 means this leg's lock is open.
  cellAt(from.x, from.y);
  for (i = 0; i < xs.length; i++) for (st = 0; st < 2; st++) for (c = 0; c < 2; c++) for (a = 0; a < 9; a++) {
    var s = Sim.create(bare), to = -1; s.x = xs[i]; s.y = ys[i]; s.color = COL[c]; s.got = st ? had | need : had;
    if (Sim.fits(L, s.x, s.y, s.color, s.got)) {
      for (var h = 0; h < HOP; h++) Sim.step(s, ACTS[a]);
      if (!((s.x - 4) % 8 || (s.y - 4) % 8)) to = cellAt(s.x, s.y);
    }
    moves.push(a && to === i && s.color === COL[c] ? -1 : to < 0 ? -1 : to * 2 + (s.color === "b" ? 1 : 0));
  }
  var N = xs.length, grabs = new Uint8Array(N * 2), ends = new Uint8Array(N), can = new Uint8Array(N * 2);
  for (i = 0; i < N; i++) {
    bits.forEach(function (o, k) {
      if (Sim.touches(xs[i], ys[i], o.x, o.y, 6, Sim.HALF)) COL.forEach(function (q, j) { if (!o.k || o.k === q) grabs[i * 2 + j] |= 1 << k; });
    });
    ends[i] = goal(xs[i], ys[i]) ? 1 : 0;
    for (st = 0; st < 2; st++) can[i * 2 + st] = !Sim.dyeAt(L, xs[i], ys[i]) && COL.every(function (q) { return Sim.fits(L, xs[i], ys[i], q, st ? had | need : had); }) ? 1 : 0;
  }
  // Mark what is deadly at each tick, then widen it by the margin.
  var tick = [new Uint8Array(CYCLE * N), new Uint8Array(CYCLE * N)], bad = [new Uint8Array(PH * N), new Uint8Array(PH * N)];
  for (var t = 0; t < CYCLE; t++) Sim.positions(L, t).forEach(function (p, f) {
    var k = Sim.kindAt(L.foes[f], t); if (k === "-") return;
    for (var y = Math.ceil((p[1] - 16.5) / 8) * 8 + 4; y <= p[1] + 12.5; y += 8) for (var x = Math.ceil((p[0] - 16.5) / 8) * 8 + 4; x <= p[0] + 12.5; x += 8) {
      var q = index[((y - 4) / 8) * gx + (x - 4) / 8];
      if (q === undefined || x < 0 || x >= gx * 8 || !Sim.touches(x, y, p[0], p[1], Sim.HIT, Sim.HURT)) continue;
      if (k !== "a") tick[0][t * N + q] = 1; if (k !== "b") tick[1][t * N + q] = 1;
    }
  });
  for (c = 0; c < 2; c++) for (var p = 0; p < PH; p++) for (t = margin ? -margin - HOP : 0; t <= margin; t++) {
    var row = ((p * HOP + t + CYCLE) % CYCLE) * N;
    for (i = 0; i < N; i++) if (tick[c][row + i]) bad[c][p * N + i] = 1;
  }
  var seen = new Uint8Array(N * 2 * PH * REST * (full + 1)), ids = new Ints(), par = new Ints(), did = new Ints(), later = new Ints();
  function push(cell, col, ph, rest, got, parent, act, wait) {
    var id = (((got * REST + rest) * PH + ph) * 2 + col) * N + cell;
    if (wait) { if (!seen[id]) { seen[id] = 2; later.push(id); later.push(parent); later.push(act); } }
    else if (seen[id] !== 1) { seen[id] = 1; ids.push(id); par.push(parent); did.push(act); }
  }
  push(0, from.color === "b" ? 1 : 0, (from.t / HOP) % PH, 0, 0, -1, 0);
  for (i = 0; ; i++) {
    if (i >= ids.n) {
      var batch = later; later = new Ints();
      for (var z = 0; z < batch.n; z += 3) if (seen[batch.a[z]] !== 1) { seen[batch.a[z]] = 1; ids.push(batch.a[z]); par.push(batch.a[z + 1]); did.push(batch.a[z + 2]); }
      if (i >= ids.n) return null;
    }
    var r = ids.a[i], cell = r % N; r = (r / N) | 0;
    var col = r % 2; r >>= 1;
    var ph = r % PH; r = (r / PH) | 0;
    var rest = r % REST, got = (r / REST) | 0, next = ((ph + 1) % PH) * N;
    if (got === full && ends[cell]) {
      var route = [];
      for (p = i; par.a[p] >= 0; p = par.a[p]) route.push(Object.assign({ flip: did.a[p] >= 9 }, ACTS[did.a[p] % 9]));
      return { route: route.reverse(), x: xs[cell], y: ys[cell], color: COL[col] };
    }
    st = got === full ? 1 : 0;
    for (var f = 0; f < (canFlip && !rest && can[cell * 2 + st] ? 2 : 1); f++) {
      var c2 = f ? 1 - col : col;
      if (f && (bad[0][next + cell] || bad[1][next + cell])) continue;
      if (margin && bad[c2][next + cell]) continue;
      for (a = 0; a < 9; a++) {
        var m = moves[((cell * 2 + st) * 2 + c2) * 9 + a]; if (m < 0) continue;
        var c3 = m & 1, go = m >> 1;
        if (bad[c3][next + go] || (c3 !== c2 && (bad[c2][next + go] || bad[c3][next + cell]))) continue;
        push(go, c3, next / N, f ? REST - 1 : Math.max(0, rest - 1), got | grabs[go * 2 + c3], i, f * 9 + a, f && fewest);
      }
    }
  }
}

function zones(L) { return Object.keys(L.locks).map(Number).sort(function (a, b) { return a - b; }); }

/* The whole level as a chain of legs. Returns the moves, or says which zone has no way through. */
function solve(L, canFlip, margin, fewest) {
  var at = { x: L.start.x, y: L.start.y, color: "a", t: 0 }, had = 0, route = [], zs = zones(L), all = zs.length ? zs : [0];
  for (var i = 0; i < all.length; i++) {
    var z = all[i], lastOne = i === all.length - 1;
    var need = z ? L.locks[z] : (1 << L.pellets.length) - 1;
    var got = leg(L, at, had, need, function (x, y) {
      if (lastOne) return Sim.tileAt(L, x, y) === "E";
      return L.checks.some(function (c) { return c.zone === z && Math.abs(c.x - x) < 12 && Math.abs(c.y - y) < 12; });
    }, canFlip, margin, fewest);
    if (!got) return { stuck: z || 1 };
    route = route.concat(got.route); had |= need;
    at = { x: got.x, y: got.y, color: got.color, t: route.length * HOP };
  }
  return { route: route };
}

/* Run a route in the real game with the clock shifted, as if every press came late or early. */
function replay(L, route, shift) {
  var s = Sim.create(L), flips = 0; s.t = CYCLE + shift;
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
    if (s.done) { s = Sim.create(L); last = "a"; continue; }
    if (!Sim.fits(L, s.x, s.y, s.color, s.got)) return "stuck in a wall at " + s.x + "," + s.y;
    if (ev.indexOf("respawn") < 0 && Math.abs(s.x - ox) + Math.abs(s.y - oy) > 4.01) return "jumped";
    if (s.color !== last && ev.indexOf("flip") < 0 && ev.indexOf("dye") < 0 && ev.indexOf("respawn") < 0) return "colour changed without a turn";
    last = s.color;
  }
  return null;
}

/* Slips that would otherwise pass quietly. */
function typos(def, L) {
  var out = [], zs = zones(L);
  (def.map || []).forEach(function (row, r) { if (row.length > L.cols) out.push("row " + r + " is too long"); });
  L.tiles.forEach(function (ch, i) { if (!/[ #.SECoypabAB1-9]/.test(ch)) out.push("unknown tile " + ch); if (/[1-9]/.test(ch) && !L.locks[ch]) out.push("lock " + ch + " has no pellets"); });
  if (!L.pellets.length) out.push("no pellets"); if (L.pellets.length > 30) out.push("too many pellets");
  if (zs.length) {
    L.pellets.forEach(function (o) { if (!o.zone) out.push("pellet without a zone at " + o.c + "," + o.r); });
    zs.slice(0, -1).forEach(function (z) { if (!L.checks.some(function (c) { return c.zone === z; })) out.push("no checkpoint for zone " + z); });
  }
  if (!(def.par > 0)) out.push("no par"); if (!(def.turns >= 0)) out.push("no turns");
  def.foes.forEach(function (f) {
    if (!/^[abx]$/.test(f.k)) out.push("unknown button colour " + f.k);
    if (CYCLE % (f.T || 1)) out.push("T " + f.T + " does not divide " + CYCLE);
    if (f.beat && CYCLE % (f.beat * 2)) out.push("beat " + f.beat + " does not fit " + CYCLE);
  });
  return out.filter(function (o, i) { return out.indexOf(o) === i; });
}

function check(def, label) {
  var L = Sim.compile(def), problems = typos(def, L), line = label + " " + def.name + ": ";
  [L.start].concat(L.checks).forEach(function (c) {
    for (var t = 0; t < CYCLE; t++) if (Sim.deadly(L, c.x, c.y, "a", t) || Sim.deadly(L, c.x, c.y, "b", t)) { problems.push("not safe at " + c.c + "," + c.r); break; }
  });
  var best = solve(L, true, MARGIN), firm = function (b) { for (var k = -MARGIN; k <= MARGIN; k++) if (!replay(L, b.route, k).ok) return false; return true; };
  // Fast arms can clip the gap between two lattice points, so look again with a tick more room.
  if (!best.stuck && !firm(best)) { var wider = solve(L, true, MARGIN + 1); if (!wider.stuck) best = wider; }
  if (best.stuck) problems.push("zone " + best.stuck + (solve(L, true, 0).stuck ? " cannot be finished" : " is too tight for a person"));
  else {
    var sec = best.route.length * HOP / 60, lazy = replay(L, solve(L, true, MARGIN, true).route, 0).flips;
    line += "comfortable " + sec.toFixed(1) + "s, target " + def.par + "s, " + replay(L, best.route, 0).flips + " turns, " + lazy + " at least";
    for (var k = -MARGIN; k <= MARGIN; k++) if (!replay(L, best.route, k).ok) problems.push("route fails when " + k + " ticks off");
    if (lazy < def.turns) problems.push("level says " + def.turns + " turns");
    if (def.par < sec * 1.15) problems.push("target is too fast"); if (def.par > sec * 2.5) problems.push("target is too slow");
    // Levels without zones: from each group of checkpoints with every pellet still to get, the worst case.
    if (!zones(L).length) L.checks.forEach(function (c, n) {
      if (L.checks.slice(0, n).some(function (o) { return Math.abs(o.c - c.c) + Math.abs(o.r - c.r) < 4; })) return;
      if (solve(Object.assign({}, L, { start: c }), true, MARGIN).stuck) problems.push("cannot be finished from the checkpoint at " + c.c + "," + c.r);
    });
  }
  if (def.turns > 0 && !solve(L, false, 0).stuck) problems.push("can be finished without turning");
  for (var q = 1; q <= 5; q++) { var m = mash(L, q * 7919); if (m) { problems.push(m); break; } }
  console.log(line + (problems.length ? "  FAIL: " + problems.join("; ") : "  ok"));
  return !problems.length;
}

if (require.main === module) {
  var sets = { arcade: ARCADE, story: STORY }, which = sets[process.argv[2]] ? [process.argv[2]] : ["arcade", "story"], only = +process.argv[3], ok = true, ran = 0;
  which.forEach(function (n) { sets[n].forEach(function (def, i) { if (only && only !== i + 1) return; ran++; ok = check(def, n + " " + (i + 1) + ".") && ok; }); });
  if (!ran) { console.log("There is no such level"); ok = false; }
  process.exit(ok ? 0 : 1);
}
module.exports = { solve: solve, replay: replay, check: check, MARGIN: MARGIN };
