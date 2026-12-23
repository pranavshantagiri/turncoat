/* Everything on the canvas. Units are board pixels; the context is scaled to fit. */
(function (root) {
  "use strict";
  var S = root.Sim, T = S.TILE, W = S.COLS * T, H = S.ROWS * T;
  var COAT = { a: "#ffd21f", b: "#ff4b9b" };
  var LOOKS = {
    midnight: { bg: "#07060f", wall: "#3346ff", safe: "#0d2f2c", exit: "#2fe08c", steel: "#cfd4e6", pellet: "#ffffff" },
    arcade: { bg: "#12040a", wall: "#ff5a2b", safe: "#33222c", exit: "#5cf0ff", steel: "#d8d0d0", pellet: "#ffffff" },
    pocket: { bg: "#0b1a10", wall: "#6fae57", safe: "#1f3d22", exit: "#d9ff5c", steel: "#d5e6c8", pellet: "#eaffd0" }
  };
  /* 8 x 8 sprites, two board pixels per dot. */
  var ART = {
    a: ["..####..", ".######.", "##.##.##", "########", "########", "##.##.##", ".######.", "..####.."],
    b: ["..####..", ".######.", "########", "#..##..#", "#..##..#", "########", ".######.", "..####.."],
    ring: ["..####..", ".#....#.", "#......#", "#......#", "#......#", "#......#", ".#....#.", "..####.."],
    x: ["#..##..#", ".######.", ".##..##.", "##.##.##", "##.##.##", ".##..##.", ".######.", "#..##..#"],
    // a pellet with the holes of the buttons it goes with
    pa: [".####.", "#.##.#", "######", "######", "#.##.#", ".####."],
    pb: [".####.", "######", "#.##.#", "#.##.#", "######", ".####."],
    faint: ["..#..#..", "........", "#......#", "........", "........", "#......#", "........", "..#..#.."],
    pellet: [".####.", "######", "######", "######", "######", ".####."]
  };
  var cvs = document.getElementById("cvs"), ctx = cvs.getContext("2d"), look = LOOKS.midnight, floor = null, floorOf = null, face = [0, 0];

  function solid(ch) { return ch === " " || ch === "#"; }
  function resize() {
    var w = Math.round((cvs.clientWidth || W) * (root.devicePixelRatio || 1));
    if (cvs.width !== w) { cvs.width = w; cvs.height = Math.round(w * H / W); floor = null; }
  }

  /* The maze never changes within a level, so paint it once. Growing the floor and filling it in
     again, smaller each time, leaves the double neon outline. */
  function paintFloor(L) {
    floor = document.createElement("canvas"); floor.width = cvs.width; floor.height = cvs.height; floorOf = L;
    var g = floor.getContext("2d"), k = cvs.width / W;
    g.scale(k, k); g.fillStyle = look.bg; g.fillRect(0, 0, W, H);
    [[7, look.wall], [5.4, look.bg], [3, look.wall], [1.4, look.bg]].forEach(function (p) {
      g.fillStyle = p[1]; g.beginPath();
      L.tiles.forEach(function (ch, i) {
        if (!solid(ch)) g.roundRect((i % S.COLS) * T - p[0], (i / S.COLS | 0) * T - p[0], T + p[0] * 2, T + p[0] * 2, p[0]);
      });
      g.fill();
    });
    L.tiles.forEach(function (ch, i) {
      if (ch !== "S" && ch !== "C" && ch !== "E") return;
      g.fillStyle = look.safe; g.fillRect((i % S.COLS) * T, (i / S.COLS | 0) * T, T + 0.3, T + 0.3);
    });
  }

  function sprite(art, x, y, color, dot) {
    var n = art.length, d = dot || 2; ctx.fillStyle = color;
    x -= n * d / 2; y -= n * d / 2;
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (art[r][c] === "#") {
      var e = c; while (art[r][e + 1] === "#") e++;
      ctx.fillRect(x + c * d, y + r * d, (e - c + 1) * d, d + 0.15); c = e;
    }
  }

  function patch(s) {
    var h = S.HALF, squash = s.cool > 0 ? Math.max(0.15, Math.abs(s.cool - 4) / 4) : 1;
    if (s.dead) {
      var far = (S.DEATH_TICKS - s.dead) * 1.1, size = Math.max(0.5, s.dead / S.DEATH_TICKS * 6);
      ctx.fillStyle = COAT[s.color];
      for (var i = 0; i < 8; i++) ctx.fillRect(s.x + Math.cos(i * 0.785) * far - size / 2, s.y + Math.sin(i * 0.785) * far - size / 2, size, size);
      return;
    }
    ctx.save(); ctx.translate(s.x, s.y); ctx.scale(squash, 1);
    ctx.fillStyle = COAT[s.color]; ctx.fillRect(-h, -h, h * 2, h * 2);
    ctx.fillStyle = "#fff"; ctx.fillRect(-6, -5, 5, 7); ctx.fillRect(1, -5, 5, 7);
    ctx.fillStyle = "#07060f"; ctx.fillRect(-4.5 + face[0] * 1.5, -3 + face[1] * 2, 2, 3); ctx.fillRect(2.5 + face[0] * 1.5, -3 + face[1] * 2, 2, 3);
    ctx.restore();
  }

  function draw(s, dir) {
    var L = s.L, t = s.t; resize();
    if (dir) face = dir;
    if (!floor || floorOf !== L) paintFloor(L);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(floor, 0, 0);
    ctx.scale(cvs.width / W, cvs.width / W);
    var ready = S.count(s.got) === L.pellets.length, blink = t % 40 < 26;
    L.tiles.forEach(function (ch, i) {
      var x = (i % S.COLS) * T, y = (i / S.COLS | 0) * T, j;
      if (ch === "a" || ch === "b") {
        ctx.fillStyle = COAT[ch];
        if (ch === s.color) for (j = 2; j < T; j += 8) { ctx.fillRect(x + 1, y + j, 2, 4); ctx.fillRect(x + T - 3, y + j, 2, 4); }
        else if (ch === "a") for (j = 1; j < T; j += 6) ctx.fillRect(x, y + j, T, 4);
        else for (j = 1; j < T; j += 6) ctx.fillRect(x + j, y, 4, T);
      } else if (ch === "A" || ch === "B") {
        ctx.fillStyle = COAT[ch.toLowerCase()]; ctx.globalAlpha = 0.3; ctx.fillRect(x, y, T + 0.2, T + 0.2); ctx.globalAlpha = 0.75;
        // yellow dye is dotted, pink dye is dashed
        for (j = 0; j < 4; j++) { var ox = x + (j % 2) * 12 + 4, oy = y + (j / 2 | 0) * 12 + 4; ctx.fillRect(ox, oy, ch === "A" ? 4 : 8, ch === "A" ? 4 : 2); }
        ctx.globalAlpha = 1;
      } else if (ch === "E") {
        ctx.globalAlpha = ready ? (blink ? 0.85 : 0.5) : 0.22; ctx.fillStyle = look.exit;
        for (j = 0; j < 9; j++) if ((j + (i % S.COLS) + (i / S.COLS | 0)) % 2) ctx.fillRect(x + (j % 3) * 8, y + (j / 3 | 0) * 8, 8, 8);
        ctx.globalAlpha = 1;
      }
    });
    L.checks.forEach(function (c, i) {
      ctx.strokeStyle = look.exit; ctx.globalAlpha = i === s.check ? 1 : 0.4; ctx.lineWidth = 2; ctx.strokeRect(c.x - 6, c.y - 6, 12, 12); ctx.globalAlpha = 1;
    });
    L.pellets.forEach(function (o, i) { 
      if (s.got & (1 << i)) return;
      if (!o.k) sprite(ART.pellet, o.x, o.y, look.pellet, blink ? 2 : 1.6);
      else sprite(ART["p" + o.k], o.x, o.y, COAT[o.k], o.k === s.color ? (blink ? 2.4 : 2) : 1.8);
     });
    S.positions(L, t).forEach(function (p, i) {
      var k = S.kindAt(L.foes[i], t);
      if (k === "-") { sprite(ART.faint, p[0], p[1], COAT[S.kindAt(L.foes[i], t + S.HOLLOW)], 2); return; }
      // your own colour turns into an empty ring: nothing there to hit
      if (k === s.color) sprite(ART.ring, p[0], p[1], COAT[k]); else sprite(ART[k], p[0], p[1], k === "x" ? look.steel : COAT[k]);
    });
    patch(s);
  }
  root.draw = draw;
  root.setLook = function (name) { look = LOOKS[name] || LOOKS.midnight; floor = null; };
})(window);
