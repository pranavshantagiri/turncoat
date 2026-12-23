/* Game rules. No drawing and no DOM, so tools/check.js can run the same code. */
(function (root) {
  "use strict";

  var TILE = 24, COLS = 24, ROWS = 14;
  var SPEED = 2;            // pixels per tick, per axis
  var HALF = 8;             // half the patch's width
  var HIT = 6;              // button collision radius (drawn slightly bigger)
  var FLIP_COOLDOWN = 16;   // ticks between flips
  var DEATH_TICKS = 26;
  var CYCLE = 480;          // all button patterns repeat within this many ticks

  function other(c) { return c === "a" ? "b" : "a"; }
  function center(n) { return n * TILE + TILE / 2; }

  /* Turn a level definition into something fast to query. */
  function compile(def) {
    var tiles = [], threads = [], checks = [], start = null, r, c;
    for (r = 0; r < ROWS; r++) {
      var row = (def.map[r] || "").split("");
      for (c = 0; c < COLS; c++) {
        var ch = row[c] || " ";
        if (ch === "S" && !start) start = { x: center(c), y: center(r) };
        if (ch === "o") threads.push({ x: center(c), y: center(r) });
        if (ch === "C") checks.push({ c: c, r: r, x: center(c), y: center(r) });
        tiles.push(ch);
      }
    }
    if (!start) throw new Error(def.name + ": no S tile");
    if (def.start) start = { x: center(def.start[0]), y: center(def.start[1]) };
    return { def: def, name: def.name, tiles: tiles, threads: threads, checks: checks,
      start: start, foes: def.foes.map(compileFoe), memo: [] };
  }

  function compileFoe(f) {
    if (f.orbit) return f;
    var pts = f.path.map(function (p) { return [center(p[0]), center(p[1])]; });
    if (f.loop) pts.push(pts[0]);
    var cum = [0], total = 0;
    for (var i = 1; i < pts.length; i++) {
      total += Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]);
      cum.push(total);
    }
    return { k: f.k, pts: pts, cum: cum, total: total, loop: !!f.loop, T: f.T || 1, at: f.at || 0 };
  }

  /* Where a button is at tick t. Depends only on t, so patterns never drift. */
  function foePos(f, t) {
    var u = t / f.T + (f.at || 0);
    u -= Math.floor(u);
    if (f.orbit) {
      var a = u * Math.PI * 2 * (f.dir || 1);
      return [center(f.orbit[0]) + Math.cos(a) * f.orbit[2] * TILE,
              center(f.orbit[1]) + Math.sin(a) * f.orbit[2] * TILE];
    }
    if (!f.total) return f.pts[0];
    var d = (f.loop ? u : (u < 0.5 ? u * 2 : 2 - u * 2)) * f.total, i = 0;
    while (i < f.cum.length - 2 && d > f.cum[i + 1]) i++;
    var p = f.pts[i], q = f.pts[i + 1], s = (d - f.cum[i]) / (f.cum[i + 1] - f.cum[i]);
    return [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
  }

  /* Every cycle length divides CYCLE, so each tick's positions are worked out once and kept. */
  function positions(L, t) {
    var k = t % CYCLE;
    return L.memo[k] || (L.memo[k] = L.foes.map(function (f) { return foePos(f, k); }));
  }

  function tileAt(L, x, y) {
    var c = Math.floor(x / TILE), r = Math.floor(y / TILE);
    return c < 0 || r < 0 || c >= COLS || r >= ROWS ? " " : L.tiles[r * COLS + c];
  }

  /* Can the patch stand here while wearing this colour? Buttonholes "a"/"b" only admit their own. */
  function fits(L, x, y, color) {
    var e = HALF - 0.01;
    for (var i = 0; i < 4; i++) {
      var ch = tileAt(L, x + (i & 1 ? e : -e), y + (i & 2 ? e : -e));
      if (ch === " " || ch === "#") return false;
      if ((ch === "a" || ch === "b") && ch !== color) return false;
    }
    return true;
  }

  function touches(x, y, px, py, r) {
    var dx = Math.max(Math.abs(px - x) - HALF, 0), dy = Math.max(Math.abs(py - y) - HALF, 0);
    return dx * dx + dy * dy < r * r;
  }

  /* Same colour is harmless. Steel ("x") never is. */
  function deadly(L, x, y, color, t) {
    var ps = positions(L, t);
    for (var i = 0; i < L.foes.length; i++) {
      if (L.foes[i].k === color) continue;
      var p = ps[i];
      if (touches(x, y, p[0], p[1], HIT)) return true;
    }
    return false;
  }

  function create(L) {
    return { L: L, t: 0, x: L.start.x, y: L.start.y, color: "a", cool: 0, dead: 0, deaths: 0,
      got: 0, saved: 0, check: -1, done: false };
  }

  function count(mask) { var n = 0; while (mask) { n += mask & 1; mask >>= 1; } return n; }

  /* Advance one tick. Returns the names of things that happened. */
  function step(s, input) {
    var L = s.L, ev = [];
    if (s.done) return ev;
    s.t++;
    if (s.cool > 0) s.cool--;
    if (s.dead > 0) {
      if (--s.dead === 0) {
        var home = s.check < 0 ? L.start : L.checks[s.check];
        s.x = home.x; s.y = home.y; s.got = s.saved; s.color = "a"; s.cool = 0;
        ev.push("respawn");
      }
      return ev;
    }
    if (input.flip) {
      if (s.cool === 0 && fits(L, s.x, s.y, other(s.color))) {
        s.color = other(s.color); s.cool = FLIP_COOLDOWN; ev.push("flip");
      } else ev.push("noflip");
    }
    var dx = (input.right ? SPEED : 0) - (input.left ? SPEED : 0);
    var dy = (input.down ? SPEED : 0) - (input.up ? SPEED : 0);
    if (dx && fits(L, s.x + dx, s.y, s.color)) s.x += dx;
    if (dy && fits(L, s.x, s.y + dy, s.color)) s.y += dy;

    if (deadly(L, s.x, s.y, s.color, s.t)) {
      s.deaths++; s.dead = DEATH_TICKS; ev.push("death");
      return ev;
    }
    for (var i = 0; i < L.threads.length; i++) {
      if (!(s.got & (1 << i)) && touches(s.x, s.y, L.threads[i].x, L.threads[i].y, 6)) {
        s.got |= 1 << i; ev.push("thread");
      }
    }
    var here = tileAt(L, s.x, s.y);
    if (here === "C") {
      for (var j = 0; j < L.checks.length; j++) {
        if (tileAtIndex(s.x, s.y) === L.checks[j].r * COLS + L.checks[j].c && (s.check !== j || s.saved !== s.got)) {
          s.check = j; s.saved = s.got; ev.push("check");
        }
      }
    }
    if (here === "E" && count(s.got) === L.threads.length) { s.done = true; ev.push("done"); }
    return ev;
  }
  function tileAtIndex(x, y) { return Math.floor(y / TILE) * COLS + Math.floor(x / TILE); }

  root.Sim = { TILE: TILE, COLS: COLS, ROWS: ROWS, SPEED: SPEED, HALF: HALF, FLIP_COOLDOWN: FLIP_COOLDOWN,
    DEATH_TICKS: DEATH_TICKS, compile: compile, positions: positions, CYCLE: CYCLE, fits: fits, deadly: deadly,
    create: create, step: step, count: count, other: other, center: center };
  if (typeof module !== "undefined") module.exports = root.Sim;
})(typeof window !== "undefined" ? window : globalThis);
