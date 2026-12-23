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
  var DART = 6;             // pixels per tick while stitching
  var GRACE = 6;            // ticks of safety after a stitch lands
  var CYCLE = 480;          // all button patterns repeat within this many ticks

  function other(c) { return c === "a" ? "b" : "a"; }
  function center(n) { return n * TILE + TILE / 2; }

  /* Turn a level definition into something fast to query. Small levels are drawn as text in def.map.
     Big ones are built from blocks in def.build: [tile, column, row, width, height, zone]. */
  function compile(def) {
    var cols = def.size ? def.size[0] : COLS, rows = def.size ? def.size[1] : ROWS;
    var tiles = [], zone = [], pellets = [], checks = [], locks = {}, tears = [], tearAt = {}, need = 0, start = null, r, c;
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
      if (ch === "o" || ch === "y" || ch === "p" || ch === "g") {
        at.k = { y: "a", p: "b" }[ch]; at.gold = ch === "g"; // gold buttons are optional
        if (!at.gold) need |= 1 << pellets.length;
        if (at.zone && !at.gold) locks[at.zone] = (locks[at.zone] || 0) | (1 << pellets.length);
        pellets.push(at);
      }
      if (ch === "C") checks.push(at);
    });
    /* Tears: each connected patch of "t" is one job, done when it is sewn. "u" is a tear nobody asks you to sew. */
    tiles.forEach(function (ch, i) {
      if ((ch !== "t" && ch !== "u") || tearAt[i] !== undefined) return;
      var n = pellets.length + tears.length, todo = [i], z = zone[i] || 0, j;
      tears.push({ zone: z, extra: ch === "u", bit: 1 << n, c: i % cols, r: (i / cols) | 0, x: 0, y: 0, size: 0 });
      var me = tears[tears.length - 1];
      while (todo.length) {
        j = todo.pop(); if (tiles[j] !== ch || tearAt[j] !== undefined) continue;
        tearAt[j] = me; me.x += center(j % cols); me.y += center((j / cols) | 0); me.size++;
        if (j % cols) todo.push(j - 1); if (j % cols < cols - 1) todo.push(j + 1); todo.push(j - cols, j + cols);
      }
      me.x /= me.size; me.y /= me.size;
      if (!me.extra) { need |= me.bit; if (z) locks[z] = (locks[z] || 0) | me.bit; }
    });
    if (!start) throw new Error(def.name + ": no S tile");
    if (def.start) start = { x: center(def.start[0]), y: center(def.start[1]) };
    return { def: def, name: def.name, cols: cols, rows: rows, tiles: tiles, pellets: pellets, checks: checks, locks: locks, tears: tears, tearAt: tearAt, need: need, needles: tiles.indexOf("N") >= 0,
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
    return { k: f.k, pts: pts, cum: cum, total: total, loop: !!f.loop, T: f.T || 1, at: f.at || 0, beat: f.beat, off: f.off || 0, r: f.r || HIT };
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

  function tearHere(L, x, y) { return L.tearAt[Math.floor(y / TILE) * L.cols + Math.floor(x / TILE)]; }

  /* Dye floor sets your colour, and you can't turn while you stand on it. */
  function dyeAt(L, x, y) { return { A: "a", B: "b" }[tileAt(L, x, y)] || null; }

  /* Can the patch stand here while wearing this colour? Gates "a"/"b" only admit their own,
     and lock 1 to 9 opens once every pellet in that zone is eaten. */
  function shut(L, ch, got) { return ch >= "1" && ch <= "9" && ((got || 0) & L.locks[ch]) !== L.locks[ch]; }
  /* Late in the story Patch wears both colours at once. It lasts from the end of zone def.whole. */
  function whole(L, got) { var z = L.def.whole; return !!z && ((got || 0) & L.locks[z]) === L.locks[z]; }
  function fits(L, x, y, color, got, over) {
    var e = HALF - 0.01;
    for (var i = 0; i < 4; i++) {
      var px = x + (i & 1 ? e : -e), py = y + (i & 2 ? e : -e), ch = tileAt(L, px, py);
      if ((ch === "t" || ch === "u") && !over && !((got || 0) & tearHere(L, px, py).bit)) return false;
      if (ch === " " || ch === "#" || shut(L, ch, got)) return false;
      if ((ch === "a" || ch === "b") && ch !== color && !whole(L, got)) return false;
    }
    return true;
  }

  function touches(x, y, px, py, r, half) {
    var dx = Math.max(Math.abs(px - x) - half, 0), dy = Math.max(Math.abs(py - y) - half, 0);
    return dx * dx + dy * dy < r * r;
  }

  /* Same colour is harmless. Steel ("x") never is. */
  function deadly(L, x, y, color, t, both) {
    var ps = positions(L, t);
    for (var i = 0; i < L.foes.length; i++) {
      var k = kindAt(L.foes[i], t);
      if (k === color || k === "-" || (both && k !== "x")) continue;
      var p = ps[i];
      if (touches(x, y, p[0], p[1], L.foes[i].r || HIT, HURT)) return true;
    }
    return false;
  }

  function create(L) {
    return { L: L, t: 0, x: L.start.x, y: L.start.y, color: "a", cool: 0, want: 0, dead: 0, deaths: 0,
      got: 0, saved: 0, check: -1, done: false,
      needle: false, dart: null, grace: 0, fx: 1, fy: 0 };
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

  /* A stitch goes three tiles in a straight line, through buttons and over tears. It is shorter against a
     wall and longer if it would end on a tear. Returns how many tiles it covers and whether it sews. */
  function reach(s, dx, dy) {
    var L = s.L, tiles, d, x, y, sews = false, clear = 0, land = 0, landSews = false;
    for (tiles = 1; tiles <= 5; tiles++) {
      for (d = DART; d <= TILE; d += DART) {
        x = s.x + dx * ((tiles - 1) * TILE + d); y = s.y + dy * ((tiles - 1) * TILE + d);
        if (!fits(L, x, y, s.color, s.got, true)) return land ? { n: land, sews: landSews } : null;
        var tear = tearHere(L, x, y); if (tear && !(s.got & tear.bit)) sews = true;
      }
      if (fits(L, x, y, s.color, s.got)) { land = tiles; landSews = sews; if (tiles >= 3) break; }
      else if (sews && tiles > 3 && land) { /* still over the tear: keep going */ }
    }
    return land ? { n: land, sews: landSews } : null;
  }
  function stitch(s, ax, ay) {
    var tries = [];
    if (!ax && !ay) tries.push([s.fx, s.fy]);
    if (ax) tries.push([ax > 0 ? 1 : -1, 0]); if (ay) tries.push([0, ay > 0 ? 1 : -1]);
    if (Math.abs(ay) > Math.abs(ax)) tries.reverse();
    var all = tries.map(function (d) { var got = reach(s, d[0], d[1]); return got && { x: d[0], y: d[1], n: got.n, sews: got.sews }; }).filter(Boolean);
    return all.filter(function (d) { return d.sews; })[0] || all[0] || null;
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
        s.x = home.x; s.y = home.y; s.got = s.saved; s.color = "a"; s.cool = 0; s.want = 0; s.needle = false; s.dart = null; s.grace = 0;
        ev.push("respawn");
      }
      return ev;
    }
    if (s.grace > 0) s.grace--;
    var ax = axis(input.ax, input.right, input.left), ay = axis(input.ay, input.down, input.up);
    if (ax || ay) { s.fx = Math.abs(ax) >= Math.abs(ay) ? Math.sign(ax) : 0; s.fy = s.fx ? 0 : Math.sign(ay); }
    if (input.stitch && !s.dart) {
      var go = s.needle && stitch(s, ax, ay);
      if (go) { s.dart = { x: go.x, y: go.y, left: go.n * TILE / DART, from: [s.x, s.y] }; s.needle = false; s.want = 0; ev.push("stitch"); }
      else ev.push("noflip");
    }
    if (input.flip) s.want = FLIP_BUFFER;
    if (s.want > 0 && !s.dart) {
      var open = fits(L, s.x, s.y, other(s.color), s.got) && !dyeAt(L, s.x, s.y);
      if (s.cool === 0 && open) {
        s.color = other(s.color); s.cool = FLIP_COOLDOWN; s.want = 0; ev.push("flip");
      } else {
        s.want--;
        if (input.flip && !open) ev.push("noflip");
      }
    }
    if (s.dart) {
      s.x += s.dart.x * DART; s.y += s.dart.y * DART; s.grace = GRACE;
      var tear = tearHere(L, s.x, s.y);
      if (tear && !(s.got & tear.bit)) {
        s.got |= tear.bit; ev.push("sewn");
        if (!tear.extra && tear.zone && (s.got & L.locks[tear.zone]) === L.locks[tear.zone]) ev.push("unlock");
      }
      if (--s.dart.left <= 0) s.dart = null;
    } else {
      var dx = ax * SPEED, dy = ay * SPEED;
      if (dx) slide(s, dx, 0, !dy);
      if (dy) slide(s, 0, dy, !dx);
    }
    if (!s.needle && tileAt(L, s.x, s.y) === "N") { s.needle = true; ev.push("needle"); }

    var dye = dyeAt(L, s.x, s.y);
    if (dye && !s.dart && dye !== s.color && fits(L, s.x, s.y, dye, s.got)) { s.color = dye; s.want = 0; ev.push("dye"); }

    if (!s.grace && deadly(L, s.x, s.y, s.color, s.t, whole(L, s.got))) {
      s.deaths++; s.dead = DEATH_TICKS; ev.push("death");
      return ev;
    }
    for (var i = 0; i < L.pellets.length; i++) {
      if (!(s.got & (1 << i)) && (!L.pellets[i].k || L.pellets[i].k === s.color || whole(L, s.got)) && touches(s.x, s.y, L.pellets[i].x, L.pellets[i].y, 6, HALF)) {
        s.got |= 1 << i; ev.push(L.pellets[i].gold ? "gold" : "pellet");
        var z = L.pellets[i].zone; if (z && !L.pellets[i].gold && (s.got & L.locks[z]) === L.locks[z]) ev.push("unlock");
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
    if (here === "E" && !s.dart && (s.got & L.need) === L.need) { s.done = true; ev.push("done"); }
    return ev;
  }

  root.Sim = { whole: whole, stitch: stitch, kindAt: kindAt, dyeAt: dyeAt, tileAt: tileAt, TILE: TILE, COLS: COLS, ROWS: ROWS, SPEED: SPEED, HALF: HALF, FLIP_COOLDOWN: FLIP_COOLDOWN,
    DEATH_TICKS: DEATH_TICKS, compile: compile, shut: shut, HURT: HURT, HIT: HIT, touches: touches, positions: positions, CYCLE: CYCLE, HOLLOW: HOLLOW, fits: fits, deadly: deadly,
    create: create, step: step, count: count, other: other, center: center };
  if (typeof module !== "undefined") module.exports = root.Sim;
})(typeof window !== "undefined" ? window : globalThis);
