/* Game rules. No drawing and no DOM, so tools/check.js can run the same code. */
(function (root) {
  "use strict";

  var TILE = 24, COLS = 24, ROWS = 14;
  var SPEED = 2;            // pixels per tick, per axis
  var HALF = 8;             // half the patch's width
  var HURT = 7;             // half the part of the patch that can be hit: a pixel of mercy per side
  var HIT = 5.5;            // button collision radius (drawn at 8)
  var FLIP_COOLDOWN = 8;    // ticks between turns
  var FLIP_BUFFER = 9;      // an early press is remembered this long
  var NUDGE = 7;            // pixels off-line you can be and still get steered into an opening
  var DEATH_TICKS = 26;
  var HOLLOW = 24;          // how long beat buttons stay harmless before they swap
  var CYCLE = 480;          // all button patterns repeat within this many ticks

  function other(c) { return c === "a" ? "b" : "a"; }
  function center(n) { return n * TILE + TILE / 2; }

  /* Turn a level definition into something fast to query. Small levels are drawn as text in def.map.
     Big ones are built from blocks in def.build: [tile, column, row, width, height, zone]. */
  function compile(def) {
    var cols = def.size ? def.size[0] : COLS, rows = def.size ? def.size[1] : ROWS;
    var tiles = [], zone = [], pellets = [], checks = [], locks = {}, start = null, r, c;
    for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) tiles.push(((def.map || [])[r] || "")[c] || " ");
    (def.build || []).forEach(function (b) {
      for (var y = b[2]; y < b[2] + (b[4] || 1); y++) for (var x = b[1]; x < b[1] + (b[3] || 1); x++) {
        if (x < 0 || y < 0 || x >= cols || y >= rows) throw new Error(def.name + ": block outside the level " + b);
        tiles[y * cols + x] = b[0]; zone[y * cols + x] = b[5] || 0;
      }
    });
    tiles.forEach(function (ch, i) {
      var c = i % cols, r = (i / cols) | 0, at = { c: c, r: r, x: center(c), y: center(r), zone: zone[i] || 0 };
      if (ch === "S" && !start) start = at;
      if (ch === "o" || ch === "y" || ch === "p") {
        at.k = { y: "a", p: "b" }[ch];
        if (at.zone) locks[at.zone] = (locks[at.zone] || 0) | (1 << pellets.length);
        pellets.push(at);
      }
      if (ch === "C") checks.push(at);
    });
    if (!start) throw new Error(def.name + ": no S tile");
    if (def.start) start = { x: center(def.start[0]), y: center(def.start[1]) };
    return { def: def, name: def.name, cols: cols, rows: rows, tiles: tiles, pellets: pellets, checks: checks, locks: locks,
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
    return { k: f.k, pts: pts, cum: cum, total: total, loop: !!f.loop, T: f.T || 1, at: f.at || 0, beat: f.beat, off: f.off || 0 };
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

  /* Beat buttons swap colour every f.beat ticks. Just before each swap they go hollow ("-") and hurt nobody. */
  function kindAt(f, t) {
    if (!f.beat) return f.k;
    var u = (t + (f.off || 0)) % (2 * f.beat);
    if (u % f.beat >= f.beat - HOLLOW) return "-";
    return u < f.beat ? f.k : other(f.k);
  }

  /* Every cycle length divides CYCLE, so each tick's positions are worked out once and kept. */
  function positions(L, t) {
    var k = t % CYCLE;
    return L.memo[k] || (L.memo[k] = L.foes.map(function (f) { return foePos(f, k); }));
  }

  function tileAt(L, x, y) {
    var c = Math.floor(x / TILE), r = Math.floor(y / TILE);
    return c < 0 || r < 0 || c >= L.cols || r >= L.rows ? " " : L.tiles[r * L.cols + c];
  }

  /* Dye floor sets your colour, and you can't turn while you stand on it. */
  function dyeAt(L, x, y) { return { A: "a", B: "b" }[tileAt(L, x, y)] || null; }

  /* Can the patch stand here while wearing this colour? Gates "a"/"b" only admit their own,
     and lock 1 to 9 opens once every pellet in that zone is eaten. */
  function shut(L, ch, got) { return ch >= "1" && ch <= "9" && ((got || 0) & L.locks[ch]) !== L.locks[ch]; }
  function fits(L, x, y, color, got) {
    var e = HALF - 0.01;
    for (var i = 0; i < 4; i++) {
      var ch = tileAt(L, x + (i & 1 ? e : -e), y + (i & 2 ? e : -e));
      if (ch === " " || ch === "#" || shut(L, ch, got)) return false;
      if ((ch === "a" || ch === "b") && ch !== color) return false;
    }
    return true;
  }

  function touches(x, y, px, py, r, half) {
    var dx = Math.max(Math.abs(px - x) - half, 0), dy = Math.max(Math.abs(py - y) - half, 0);
    return dx * dx + dy * dy < r * r;
  }

  /* Same colour is harmless. Steel ("x") never is. */
  function deadly(L, x, y, color, t) {
    var ps = positions(L, t);
    for (var i = 0; i < L.foes.length; i++) {
      var k = kindAt(L.foes[i], t);
      if (k === color || k === "-") continue;
      var p = ps[i];
      if (touches(x, y, p[0], p[1], HIT, HURT)) return true;
    }
    return false;
  }

  function create(L) {
    return { L: L, t: 0, x: L.start.x, y: L.start.y, color: "a", cool: 0, want: 0, dead: 0, deaths: 0,
      got: 0, saved: 0, check: -1, done: false };
  }

  function count(mask) { var n = 0; while (mask) { n += mask & 1; mask >>= 1; } return n; }

  /* Move along one axis, closing the last gap to a wall. If a corner is just in the way, slip round it. */
  function slide(s, dx, dy, assist) {
    var L = s.L, f, n, k, sx = dx ? 0 : 1, sy = dx ? 1 : 0;
    for (f = 1; f > 0.2; f /= 2) if (fits(L, s.x + dx * f, s.y + dy * f, s.color, s.got)) { s.x += dx * f; s.y += dy * f; return; }
    if (!assist) return;
    for (n = 1; n <= NUDGE; n++) for (k = -1; k <= 1; k += 2)
      if (fits(L, s.x + sx * n * k + dx, s.y + sy * n * k + dy, s.color, s.got) && fits(L, s.x + sx * k, s.y + sy * k, s.color, s.got)) {
        s.x += sx * k; s.y += sy * k; return;
      }
  }
  function axis(a, plus, minus) {
    return typeof a === "number" && a ? Math.max(-1, Math.min(1, a)) : (plus ? 1 : 0) - (minus ? 1 : 0);
  }

  /* Advance one tick. Input is left/right/up/down, or ax/ay from -1 to 1 for a stick, plus flip on the press.
     Returns the names of things that happened. */
  function step(s, input) {
    var L = s.L, ev = [];
    if (s.done) return ev;
    s.t++;
    if (s.cool > 0) s.cool--;
    if (s.dead > 0) {
      if (--s.dead === 0) {
        var home = s.check < 0 ? L.start : L.checks[s.check];
        s.x = home.x; s.y = home.y; s.got = s.saved; s.color = "a"; s.cool = 0; s.want = 0;
        ev.push("respawn");
      }
      return ev;
    }
    if (input.flip) s.want = FLIP_BUFFER;
    if (s.want > 0) {
      var open = fits(L, s.x, s.y, other(s.color), s.got) && !dyeAt(L, s.x, s.y);
      if (s.cool === 0 && open) {
        s.color = other(s.color); s.cool = FLIP_COOLDOWN; s.want = 0; ev.push("flip");
      } else {
        s.want--;
        if (input.flip && !open) ev.push("noflip");
      }
    }
    var dx = axis(input.ax, input.right, input.left) * SPEED, dy = axis(input.ay, input.down, input.up) * SPEED;
    if (dx) slide(s, dx, 0, !dy);
    if (dy) slide(s, 0, dy, !dx);

    var dye = dyeAt(L, s.x, s.y);
    if (dye && dye !== s.color && fits(L, s.x, s.y, dye, s.got)) { s.color = dye; s.want = 0; ev.push("dye"); }

    if (deadly(L, s.x, s.y, s.color, s.t)) {
      s.deaths++; s.dead = DEATH_TICKS; ev.push("death");
      return ev;
    }
    for (var i = 0; i < L.pellets.length; i++) {
      if (!(s.got & (1 << i)) && (!L.pellets[i].k || L.pellets[i].k === s.color) && touches(s.x, s.y, L.pellets[i].x, L.pellets[i].y, 6, HALF)) {
        s.got |= 1 << i; ev.push("pellet");
        var z = L.pellets[i].zone; if (z && (s.got & L.locks[z]) === L.locks[z]) ev.push("unlock");
      }
    }
    var here = tileAt(L, s.x, s.y);
    if (here === "C") {
      for (var j = 0; j < L.checks.length; j++) {
        var at = L.checks[j];
        if (at.c === Math.floor(s.x / TILE) && at.r === Math.floor(s.y / TILE) && (s.check !== j || s.saved !== s.got)) {
          if (s.saved !== s.got || s.check < 0 || at.zone !== L.checks[s.check].zone) ev.push("check");
          s.check = j; s.saved = s.got;
        }
      }
    }
    if (here === "E" && count(s.got) === L.pellets.length) { s.done = true; ev.push("done"); }
    return ev;
  }

  root.Sim = { kindAt: kindAt, dyeAt: dyeAt, tileAt: tileAt, TILE: TILE, COLS: COLS, ROWS: ROWS, SPEED: SPEED, HALF: HALF, FLIP_COOLDOWN: FLIP_COOLDOWN,
    DEATH_TICKS: DEATH_TICKS, compile: compile, shut: shut, HURT: HURT, HIT: HIT, touches: touches, positions: positions, CYCLE: CYCLE, HOLLOW: HOLLOW, fits: fits, deadly: deadly,
    create: create, step: step, count: count, other: other, center: center };
  if (typeof module !== "undefined") module.exports = root.Sim;
})(typeof window !== "undefined" ? window : globalThis);
