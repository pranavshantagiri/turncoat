/* How often does walking straight through work if you never look?   node tools/blind.js [arcade|story] [level number]
   For each zone it takes shortest walks past all the jobs to the exit, starts them at 48 moments, and lets the walker
   choose where to turn by place only, in the best way possible. A high score means the room asks for no timing. */
"use strict";
var Sim = require("../src/sim.js"), G = 2, T = Sim.TILE, N = 48, ALL = (1n << 48n) - 1n;
function blind(def) {
  var L = Sim.compile(def), W = L.cols * T / G, H = L.rows * T / G, zs = Object.keys(L.locks).map(Number).sort(function (a, b) { return a - b; }), out = [];
  if (!zs.length) zs = [0]; else if (L.pellets.concat(L.tears).some(function (o) { return !o.gold && o.zone > zs[zs.length - 1]; })) zs.push(zs[zs.length - 1] + 1);
  var pos = []; function at(t) { t %= Sim.CYCLE; return pos[t] || (pos[t] = Sim.positions(L, t)); }
  function hit(x, y, t) { var a = false, b = false; at(t).forEach(function (p, n) { if ((a && b) || Math.abs(p[0] - x) > 60 || Math.abs(p[1] - y) > 60) return; var k = Sim.kindAt(L.foes[n], t % Sim.CYCLE); if (k !== "-" && Sim.touches(x, y, p[0], p[1], L.foes[n].r || Sim.HIT, Sim.HURT)) { if (k !== "a") a = true; if (k !== "b") b = true; } }); return [a, b]; }
  zs.forEach(function (z, n) {
    var got = 0; zs.slice(0, n + 1).forEach(function (q) { got |= L.locks[q] || L.need; });
    var start = n ? L.checks.filter(function (c) { return c.zone === zs[n - 1]; })[0] : L.start, last = n === zs.length - 1, best = 0, len = 0;
    if (!start) return;
    var fit = {}; function fits(i) { return fit[i] !== undefined ? fit[i] : (fit[i] = [0, 1].map(function (c) { return Sim.fits(L, (i % W) * G, (i / W | 0) * G, "ab"[c], got); })); }
    function walk(from, goal, order) { var prev = new Int32Array(W * H).fill(-1), q = [from]; prev[from] = from; for (var h = 0; h < q.length; h++) { var i = q[h]; if (goal(i)) { var p = []; while (i !== from) { p.push(i); i = prev[i]; } return p.reverse(); } order.forEach(function (d) { var j = i + d; if (j >= 0 && j < W * H && prev[j] < 0 && (fits(j)[0] || fits(j)[1])) { prev[j] = i; q.push(j); } }); } return null; }
    [[1, W, -1, -W], [W, 1, -W, -1], [-W, 1, W, -1], [1, -W, -1, W]].forEach(function (order) {
      var here = Math.round(start.y / G) * W + Math.round(start.x / G), path = [], jobs = L.pellets.filter(function (o) { return !o.gold && o.zone === z; }), leg;
      while (jobs.length) { leg = walk(here, function (i) { return jobs.some(function (o) { return Math.abs((i % W) * G - o.x) < 11 && Math.abs((i / W | 0) * G - o.y) < 11; }); }, order); if (!leg) return; if (leg.length) here = leg[leg.length - 1]; path = path.concat(leg); jobs = jobs.filter(function (o) { return !(Math.abs((here % W) * G - o.x) < 11 && Math.abs((here / W | 0) * G - o.y) < 11); }); }
      leg = walk(here, function (i) { var x = (i % W) * G, y = (i / W | 0) * G; return last ? L.tiles[(y / T | 0) * L.cols + (x / T | 0)] === "E" : L.checks.some(function (c) { return c.zone === z && Math.abs(c.x - x) < 14 && Math.abs(c.y - y) < 14; }); }, order); if (!leg) return; path = path.concat(leg);
      // sets of start moments still alive, for each colour now worn; keep the best few
      var live = [[ALL], [ALL]], speed = Sim.SPEED || 2;
      function trim(a) { var s = Array.from(new Set(a)); s.sort(function (p, q) { return count(q) - count(p); }); return s.slice(0, 12); }
      for (var k = 0; k < path.length; k++) { var x = (path[k] % W) * G, y = (path[k] / W | 0) * G, ma = 0n, mb = 0n, tick = Math.round(k * G / speed); for (var s = 0; s < N; s++) { var h = hit(x, y, tick + s * Sim.CYCLE / N); if (!h[0]) ma |= 1n << BigInt(s); if (!h[1]) mb |= 1n << BigInt(s); } var f = fits(path[k]), both = live[0].concat(live[1]);
        live = trim2([f[0] ? both.map(function (m) { return m & ma; }) : [], f[1] ? both.map(function (m) { return m & mb; }) : []]); }
      function trim2(p) { return [trim(p[0]), trim(p[1])]; }
      var c = Math.max.apply(null, live[0].concat(live[1]).map(count).concat(0)); if (c > best) best = c; len = path.length;
    });
    out.push({ zone: z, pct: Math.round(best / N * 100), len: len });
  });
  return out;
}
function count(m) { var c = 0; while (m) { m &= m - 1n; c++; } return c; }
if (require.main === module) {
  var sets = { arcade: require("../src/levels.js").LEVELS, story: require("../src/story.js") };
  (sets[process.argv[2]] ? [process.argv[2]] : ["arcade", "story"]).forEach(function (n) { sets[n].forEach(function (def, i) {
    if (+process.argv[3] && +process.argv[3] !== i + 1) return;
    console.log(n + " " + (i + 1) + ". " + def.name + ": " + blind(def).map(function (r) { return "zone " + r.zone + " " + r.pct + "%" + (r.len ? "" : " (no walk)") + ((def.easy || []).indexOf(r.zone) >= 0 ? " (teaching)" : ""); }).join(", "));
  }); });
}
