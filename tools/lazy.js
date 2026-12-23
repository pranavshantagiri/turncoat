/* Looks for lazy ways through:   node tools/lazy.js [arcade|story] [level number]
   For every moving set piece it asks: with everything else switched off (and once more with everything on), can you do all the jobs in its zone and
   leave, only ever standing where that piece never reaches? If so it can be strolled past, and nobody needs to
   learn its timing. Positions are tried every 2 pixels, so hugging a wall counts. Turning is allowed at any time. */
"use strict";
var Sim = require("../src/sim.js"), G = 2, T = Sim.TILE;

/* Foes made by one call of wheel, slide, circuit and so on share a group. */
function groups(L) {
  var by = {}; L.foes.forEach(function (f, i) {
    var src = L.def.foes[i], still = !f.beat && !f.orbit && !f.total; if (still) return;
    var k = src.g || "single " + i; (by[k] = by[k] || []).push(f);
  });
  // One colour alone can always be answered by turning, so only mixed or steel pieces are judged by themselves.
  Object.keys(by).forEach(function (k) {
    var ks = {}; by[k].forEach(function (f) { ks[f.k] = 1; if (f.beat) ks.a = ks.b = 1; });
    if (/^single/.test(k) || !(ks.x || (ks.a && ks.b))) delete by[k];
  });
  by["everything together"] = L.foes;
  return by;
}
/* Everywhere these foes ever hurt you, for each colour. */
function reach(L, foes, W, H) {
  var bad = [new Uint8Array(W * H), new Uint8Array(W * H)], M = Object.assign({}, L, { foes: foes, memo: [] });
  for (var t = 0; t < Sim.CYCLE; t++) Sim.positions(M, t).forEach(function (p, n) {
    var k = Sim.kindAt(foes[n], t), R = foes[n].r || Sim.HIT, w = R + Sim.HURT; if (k === "-") return;
    for (var y = Math.max(0, Math.floor((p[1] - w) / G)); y <= Math.min(H - 1, (p[1] + w) / G); y++) for (var x = Math.max(0, Math.floor((p[0] - w) / G)); x <= Math.min(W - 1, (p[0] + w) / G); x++)
      if (Sim.touches(x * G, y * G, p[0], p[1], R, Sim.HURT)) { if (k !== "a") bad[0][y * W + x] = 1; if (k !== "b") bad[1][y * W + x] = 1; }
  });
  return bad;
}
/* Flood from one spot. Returns the cells reached, two per position, one for each colour. */
function flood(L, W, H, bad, from, got) {
  var seen = new Uint8Array(W * H * 2), todo = [], C = ["a", "b"], fit = {};
  function ok(i, c) { var k = i * 2 + c; if (fit[k] === undefined) fit[k] = !bad[c][i] && Sim.fits(L, (i % W) * G, (i / W | 0) * G, C[c], got); return fit[k]; }
  function push(i, c) {
    var dye = Sim.dyeAt(L, (i % W) * G, (i / W | 0) * G); if (dye) c = dye === "a" ? 0 : 1;
    if (!seen[i * 2 + c] && ok(i, c)) { seen[i * 2 + c] = 1; todo.push(i * 2 + c); }
  }
  from.forEach(function (p) { var i = Math.round(p.y / G) * W + Math.round(p.x / G); push(i, 0); push(i, 1); });
  while (todo.length) {
    var s = todo.pop(), i = s >> 1, c = s & 1;
    push(i - 1, c); push(i + 1, c); push(i - W, c); push(i + W, c);
    if (!Sim.dyeAt(L, (i % W) * G, (i / W | 0) * G) && ok(i, 1 - c)) push(i, 1 - c);
  }
  return seen;
}
function audit(def, show) {
  var L = Sim.compile(def), W = L.cols * T / G, H = L.rows * T / G, zs = Object.keys(L.locks).map(Number).sort(), found = [], placed = {}, by = groups(L);
  if (!zs.length) zs = [0];
  Object.keys(by).forEach(function (k) {
    var bad = reach(L, by[k], W, H);
    zs.forEach(function (z, n) {
      // everything up to and including this zone is done, so its doors are open and its tears are sewn
      var got = 0; zs.slice(0, n + 1).forEach(function (q) { got |= q ? L.locks[q] : L.need; });
      var start = n ? L.checks.filter(function (c) { return c.zone === zs[n - 1]; }) : [L.start];
      // the room itself: what you could reach if this piece did not exist
      var none = [new Uint8Array(W * H), new Uint8Array(W * H)], shut = 0; zs.slice(0, n).forEach(function (q) { shut |= L.locks[q]; });
      L.tears.forEach(function (o) { if (o.zone === z) shut |= o.bit; });
      var room = flood(L, W, H, none, start, z ? shut : got), hits = 0, i;
      for (i = 0; i < W * H; i++) if ((room[i * 2] && bad[0][i]) || (room[i * 2 + 1] && bad[1][i])) hits++;
      if (hits < 200 || (placed[k] && k !== "everything together")) return; // not in this room, or judged already
      placed[k] = true; if ((L.def.easy || []).indexOf(z) >= 0) return; // teaching rooms may be gentle
      var free = flood(L, W, H, bad, start, got);
      function at(x, y, r) { for (var a = -r; a <= r; a += G) for (var b = -r; b <= r; b += G) { var j = Math.round((y + b) / G) * W + Math.round((x + a) / G); if (free[j * 2] || free[j * 2 + 1]) return true; } return false; }
      var jobs = L.pellets.filter(function (o) { return !o.gold && o.zone === z; }), left = jobs.filter(function (o) { return !at(o.x, o.y, 12); });
      var out = n < zs.length - 1 ? L.checks.some(function (c) { return c.zone === z && at(c.x, c.y, 4); }) : L.tiles.some(function (ch, i) { return ch === "E" && at((i % L.cols) * T + 12, (i / L.cols | 0) * T + 12, 4); });
      if (out) found.push({ piece: k, zone: z, jobs: jobs.length, need: left.length });
    });
  });
  return found;
}
if (require.main === module) {
  var sets = { arcade: require("../src/levels.js").LEVELS, story: require("../src/story.js") }, clean = true;
  (sets[process.argv[2]] ? [process.argv[2]] : ["arcade", "story"]).forEach(function (n) {
    sets[n].forEach(function (def, i) {
      if (+process.argv[3] && +process.argv[3] !== i + 1) return;
      var all = audit(def), bad = all.filter(function (f) { return !f.need; });
      console.log(n + " " + (i + 1) + ". " + def.name + ": " + (all.length ? all.map(function (f) { return f.piece + " in zone " + f.zone + (f.need ? " can be passed, but guards " + f.need + " of " + f.jobs + " jobs" : " CAN BE IGNORED"); }).join("; ") : "ok"));
      if (bad.length) clean = false;
    });
  });
  process.exit(clean ? 0 : 1);
}
module.exports = audit;
