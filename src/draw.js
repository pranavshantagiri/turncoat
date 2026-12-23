/* Everything on the canvas. Units are board pixels; the context is scaled to fit. */
(function (root) {
  "use strict";
  var S = root.Sim, T = S.TILE, W = S.COLS * T, H = S.ROWS * T;
  var COAT = { a: "#ffd21f", b: "#ff4b9b" };
  var LOOKS = {
    midnight: { bg: "#07060f", wall: "#3346ff", safe: "#0d2f2c", exit: "#2fe08c", steel: "#cfd4e6", pellet: "#ffffff" },
    arcade: { bg: "#12040a", wall: "#ff5a2b", safe: "#33222c", exit: "#5cf0ff", steel: "#d8d0d0", pellet: "#ffffff" },
    snow: { bg: "#0a1420", wall: "#a9d4f5", safe: "#1c3a4c", exit: "#ffb35c", steel: "#e8eef5", pellet: "#ffffff" },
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
    gold: ["..####..", ".######.", "##.##.##", "########", "########", "##.##.##", ".######.", "..####.."],
    needle: ["......##", ".....#.#", "....###.", "...##...", "..##....", ".##.....", "##......", "#......."],
    faint: ["..#..#..", "........", "#......#", "........", "........", "#......#", "........", "..#..#.."],
    pellet: [".####.", "######", "######", "######", "######", ".####."]
  };
  /* The Zip's slider, 10 dots of 4 pixels. */
  var BIG = ["..######..", ".########.", "##########", "#..####..#", "#..####..#", "##########", "#.#.##.#.#", "##.#..#.##", ".########.", "...####..."];
  var BIGEYES = ["", "", "", ".#......#.", "", "", "", "", "", ""].map(function (l) { return l || ".........."; });
  var cvs = document.getElementById("cvs"), ctx = cvs.getContext("2d"), look = LOOKS.midnight, floor = null, floorOf = null, face = [0, 0];
  var theme = null, lookName = "midnight";
  var cam = null, floorK = 1, camOf = null;

  function solid(ch) { return ch === " " || ch === "#"; }
  var GOLD = "#ffb300";
  function resize() {
    var w = Math.round((cvs.clientWidth || W) * (root.devicePixelRatio || 1));
    if (cvs.width !== w) { cvs.width = w; cvs.height = Math.round(w * H / W); floor = null; }
  }

  /* The maze never changes within a level, so paint it once. Growing the floor and filling it in
     again, smaller each time, leaves the double neon outline. */
  function paintFloor(L) {
    var k = floorK = cvs.width / W; floorOf = L;
    floor = document.createElement("canvas"); floor.width = Math.ceil(L.cols * T * k); floor.height = Math.ceil(L.rows * T * k);
    var g = floor.getContext("2d");
    var wall = theme ? theme.wall : look.wall, bg = theme ? theme.floor : look.bg;
    g.scale(k, k); // the walls stay clear, so the backdrop shows through
    [[7, wall], [5.4, bg], [3, wall], [1.4, bg]].forEach(function (p) {
      g.fillStyle = p[1]; g.beginPath();
      L.tiles.forEach(function (ch, i) {
        if (!solid(ch)) g.roundRect((i % L.cols) * T - p[0], (i / L.cols | 0) * T - p[0], T + p[0] * 2, T + p[0] * 2, p[0]);
      });
      g.fill();
    });
    L.tiles.forEach(function (ch, i) {
      if (theme && !solid(ch)) weave(g, i % L.cols, i / L.cols | 0);
      if (ch !== "S" && ch !== "C" && ch !== "E") return;
      g.fillStyle = look.safe; g.fillRect((i % L.cols) * T, (i / L.cols | 0) * T, T + 0.3, T + 0.3);
    });
  }

  /* Each chapter's floor is a different cloth, just strong enough to notice. */
  function weave(g, c, r) {
    var x = c * T, y = r * T, i, w = theme.weave; g.fillStyle = theme.wall; g.globalAlpha = 0.1;
    if (w === "check") { if ((c + r) % 2) g.fillRect(x, y, T, T); }
    else if (w === "plank") { g.fillRect(x, y, T, 1); g.fillRect(x + (r % 2 ? 0 : 12), y, 1, T); }
    else if (w === "twill") for (i = 0; i < 4; i++) g.fillRect(x + i * 6, y + 18 - i * 6, 4, 2);
    else if (w === "tile") { g.fillRect(x, y, T, 1); g.fillRect(x, y, 1, T); g.fillRect(x + 11, y + 11, 2, 2); }
    else if (w === "quilt") for (i = 0; i < 4; i++) { g.fillRect(x + i * 6, y + i * 6, 2, 2); g.fillRect(x + 18 - i * 6, y + i * 6, 2, 2); }
    else if ((c * 7 + r * 5) % 3 === 0) { g.fillRect(x + 4, y + 9, 9, 1); g.fillRect(x + 12, y + 10, 5, 1); }
    g.globalAlpha = 1;
  }
  /* Behind the walls: the chapter's shapes, sliding slower than the level. */
  function backdrop(cx, cy, t) {
    var art = root.MOTIF[theme.motif], ox = cx * 0.45 + t * 0.12, oy = cy * 0.45 + t * 0.06, gap = 58, c, r;
    ctx.fillStyle = theme.back; ctx.globalAlpha = 0.35; ctx.fillRect(cx, cy, W, H); ctx.globalAlpha = 0.95;
    for (r = Math.floor(oy / gap); r * gap - oy < H + gap; r++) for (c = Math.floor(ox / gap); c * gap - ox < W + gap; c++)
      sprite(art, cx + c * gap - ox + (r & 1 ? gap / 2 : 0), cy + r * gap - oy + Math.sin(t / 40 + c + r) * 3, theme.back, 3);
    ctx.globalAlpha = 1;
  }
  /* Things in the air, drawn faint and small so they are never mistaken for something that can hurt you. */
  function air(cx, cy, t) {
    var kind = theme.air, up = kind === "steam" || kind === "spark", fall = kind === "snow" || kind === "drip" || kind === "petal";
    ctx.fillStyle = theme.wall; ctx.globalAlpha = 0.45;
    for (var i = 0; i < 22; i++) {
      var a = Math.abs(Math.sin(i * 91.7) * 1000) % 1, b = Math.abs(Math.sin(i * 47.3) * 1000) % 1, v = (0.2 + a * 0.5) * (kind === "drip" ? 3 : 1);
      var x = (a * W + Math.sin(t / 50 + i) * 14 - cx * 0.7) % W, y = (b * H + (up ? -t * v : fall ? t * v : Math.sin(t / 70 + i * 2) * 12) - cy * 0.7) % H;
      ctx.fillRect(cx + (x + W) % W, cy + (y + H) % H, kind === "petal" ? 3 : 2, kind === "drip" ? 5 : 2);
    }
    ctx.globalAlpha = 1;
  }
  /* People who live in the coat. Anyone with something new to say has a mark over their head. */
  function person(f, t) {
    var art = root.folkArt[f.who], bob = Math.sin(t / 16 + f.at[0]) > 0 ? 1 : 0, x = f.at[0] * T + 1, y = f.at[1] * T + 1 - bob; if (!art) return;
    ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.fillRect(x + 3, f.at[1] * T + 21, 16, 2);
    art.forEach(function (row, r) { for (var c = 0; c < row.length; c++) if (root.folkInk[row[c]]) { ctx.fillStyle = root.folkInk[row[c]]; ctx.fillRect(x + c * 2, y + r * 2, 2.1, 2.1); } });
    if (!f.met) { ctx.fillStyle = "#fff"; ctx.fillRect(x + 9, y - 13 - bob, 4, 7); ctx.fillRect(x + 9, y - 4 - bob, 4, 3); }
  }

  function sprite(art, x, y, color, dot) {
    var n = art.length, d = dot || 2; ctx.fillStyle = color;
    x -= n * d / 2; y -= n * d / 2;
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (art[r][c] === "#") {
      var e = c; while (art[r][e + 1] === "#") e++;
      ctx.fillRect(x + c * d, y + r * d, (e - c + 1) * d, d + 0.15); c = e;
    }
  }

  /* Things Patch can wear, earned in the story. */
  var outfit = "";
  function dress(h) {
    if (outfit === "flower") { ctx.fillStyle = "#e0262d"; ctx.fillRect(3, -h - 5, 6, 6); ctx.fillStyle = GOLD; ctx.fillRect(5, -h - 3, 2, 2); }
    else if (outfit === "cap") { ctx.fillStyle = "#8a6a10"; ctx.fillRect(-7, -h - 5, 14, 4); ctx.fillRect(-10, -h - 1, 20, 2); ctx.fillStyle = "#fff"; ctx.fillRect(-1, -h - 4, 2, 2); }
    else if (outfit === "scarf") { ctx.fillStyle = "#cfd4e6"; ctx.fillRect(-h - 1, 4, h * 2 + 2, 3); ctx.fillRect(-h - 1, 4, 4, 9); ctx.fillStyle = "#07060f"; for (var i = -7; i < 8; i += 4) ctx.fillRect(i, 5, 2, 1); }
    else if (outfit === "golden") { ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.strokeRect(-h - 1, -h - 1, h * 2 + 2, h * 2 + 2); }
  }

  /* Tears are ragged holes. A sewn one is floor again, with a row of stitches. */
  function tear(L, i, x, y, sewn, t) {
    var up = L.tearAt[i - L.cols] === L.tearAt[i] || L.tearAt[i + L.cols] === L.tearAt[i], j;
    if (sewn) {
      ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.beginPath();
      for (j = 3; j < T; j += 8) {
        if (up) { ctx.moveTo(x + 7, y + j); ctx.lineTo(x + 17, y + j + 4); ctx.moveTo(x + 17, y + j); ctx.lineTo(x + 7, y + j + 4); }
        else { ctx.moveTo(x + j, y + 7); ctx.lineTo(x + j + 4, y + 17); ctx.moveTo(x + j + 4, y + 7); ctx.lineTo(x + j, y + 17); }
      }
      ctx.stroke(); return;
    }
    ctx.fillStyle = theme ? theme.wall : look.wall; ctx.globalAlpha = 0.22; ctx.fillRect(x, y, T + 0.3, T + 0.3); ctx.globalAlpha = 0.5;
    for (j = 0; j < 9; j += 2) ctx.fillRect(x + (j % 3) * 8, y + (j / 3 | 0) * 8, 8, 8); // the lining shows through
    ctx.globalAlpha = 1; ctx.fillStyle = look.pellet;
    for (j = 0; j < T; j += 6) { // frayed edges
      var n = 3 + ((i * 7 + j * 5) % 5) + (Math.sin(t / 20 + j + i) > 0.6 ? 1 : 0);
      if (up) { if (L.tearAt[i - 1] !== L.tearAt[i]) ctx.fillRect(x, y + j, n, 3); if (L.tearAt[i + 1] !== L.tearAt[i]) ctx.fillRect(x + T - n, y + j + 3, n, 3); }
      else { if (L.tearAt[i - L.cols] !== L.tearAt[i]) ctx.fillRect(x + j, y, 3, n); if (L.tearAt[i + L.cols] !== L.tearAt[i]) ctx.fillRect(x + j + 3, y + T - n, 3, n); }
    }
  }

  /* Down in the lining you only see what is near you. */
  var shade = null;
  function darken(s, cx, cy, tiles) {
    var w = 240, h = 140; if (!shade) { shade = document.createElement("canvas"); shade.width = w; shade.height = h; }
    var g = shade.getContext("2d"), x = (s.x - cx) * w / W, y = (s.y - cy) * h / H, R = tiles * T * w / W;
    g.globalCompositeOperation = "copy"; g.fillStyle = "rgba(0,0,0,.93)"; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "destination-out";
    var f = g.createRadialGradient(x, y, R * 0.35, x, y, R); f.addColorStop(0, "#000"); f.addColorStop(1, "transparent"); g.fillStyle = f; g.fillRect(0, 0, w, h);
    ctx.drawImage(shade, cx, cy, W, H);
  }

  function patch(s) {
    var h = S.HALF, squash = s.cool > 0 ? Math.max(0.15, Math.abs(s.cool - 4) / 4) : 1;
    if (s.dead) {
      var far = (S.DEATH_TICKS - s.dead) * 1.1, size = Math.max(0.5, s.dead / S.DEATH_TICKS * 6);
      ctx.fillStyle = COAT[s.color];
      for (var i = 0; i < 8; i++) ctx.fillRect(s.x + Math.cos(i * 0.785) * far - size / 2, s.y + Math.sin(i * 0.785) * far - size / 2, size, size);
      return;
    }
    if (s.dart) { // a taut thread back to where the stitch began
      ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(s.dart.from[0], s.dart.from[1]); ctx.lineTo(s.x, s.y); ctx.stroke(); ctx.setLineDash([]);
    }
    var both = S.whole(s.L, s.got);
    ctx.save(); ctx.translate(s.x, s.y); ctx.scale(both ? 1 : squash, 1);
    ctx.fillStyle = COAT[both ? "a" : s.color]; ctx.fillRect(-h, -h, h * 2, h * 2);
    if (both) { ctx.fillStyle = COAT.b; ctx.fillRect(0, -h, h, h * 2); }
    ctx.fillStyle = "rgba(0,0,0,.28)"; for (var q = 0; q < 4; q++) { ctx.fillRect(-h + 2 + q * 5, -h + 1, 3, 1); ctx.fillRect(-h + 2 + q * 5, h - 2, 3, 1); ctx.fillRect(-h + 1, -h + 2 + q * 5, 1, 3); ctx.fillRect(h - 2, -h + 2 + q * 5, 1, 3); }
    if (s.t % 190 < 7) { ctx.fillStyle = "#07060f"; ctx.fillRect(-6, -2, 5, 2); ctx.fillRect(1, -2, 5, 2); }
    else {
      ctx.fillStyle = "#fff"; ctx.fillRect(-6, -5, 5, 7); ctx.fillRect(1, -5, 5, 7);
      ctx.fillStyle = "#07060f"; ctx.fillRect(-4.5 + face[0] * 1.5, -3 + face[1] * 2, 2, 3); ctx.fillRect(2.5 + face[0] * 1.5, -3 + face[1] * 2, 2, 3);
    }
    dress(h); ctx.restore();
    if (s.dart) { ctx.fillStyle = look.steel; ctx.fillRect(s.x + s.dart.x * 14 - (s.dart.x ? 8 : 1.5), s.y + s.dart.y * 14 - (s.dart.y ? 8 : 1.5), s.dart.x ? 16 : 3, s.dart.y ? 16 : 3); }
    else if (s.needle) sprite(ART.needle, s.x + 13, s.y - 13, look.steel, 1.5);
  }

  function draw(s, dir) {
    var L = s.L, t = s.t; resize();
    if (dir) face = dir;
    if (floorOf !== L) theme = lookName === "midnight" && L.def.theme >= 0 ? root.THEMES[L.def.theme] : null;
    if (!floor || floorOf !== L) paintFloor(L);
    // the camera trails the player and stops at the edges; one-screen levels never move
    var k = cvs.width / W, tx = Math.max(0, Math.min(L.cols * T - W, s.x - W / 2)), ty = Math.max(0, Math.min(L.rows * T - H, s.y - H / 2));
    if (!cam || camOf !== s) { cam = { x: tx, y: ty }; camOf = s; }
    cam.x += (tx - cam.x) * 0.12; cam.y += (ty - cam.y) * 0.12;
    var cx = Math.round(cam.x * k) / k, cy = Math.round(cam.y * k) / k;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = look.bg; ctx.fillRect(0, 0, cvs.width, cvs.height);
    ctx.scale(k, k); ctx.translate(-cx, -cy);
    if (theme) backdrop(cx, cy, t);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(floor, -Math.round(cx * k), -Math.round(cy * k));
    ctx.scale(k, k); ctx.translate(-cx, -cy); if (theme) air(cx, cy, t);
    function seen(x, y) { return x > cx - 30 && y > cy - 30 && x < cx + W + 30 && y < cy + H + 30; }
    var both = S.whole(L, s.got), ready = (s.got & L.need) === L.need, blink = t % 40 < 26;
    L.tiles.forEach(function (ch, i) {
      var x = (i % L.cols) * T, y = (i / L.cols | 0) * T, j;
      if (ch === "." || ch === " " || ch === "#" || !seen(x, y)) return;
      if (ch === "a" || ch === "b") {
        ctx.fillStyle = COAT[ch];
        if (ch === s.color || both) for (j = 2; j < T; j += 8) { ctx.fillRect(x + 1, y + j, 2, 4); ctx.fillRect(x + T - 3, y + j, 2, 4); }
        else if (ch === "a") for (j = 1; j < T; j += 6) ctx.fillRect(x, y + j, T, 4);
        else for (j = 1; j < T; j += 6) ctx.fillRect(x + j, y, 4, T);
      } else if (ch === "A" || ch === "B") {
        ctx.fillStyle = COAT[ch.toLowerCase()]; ctx.globalAlpha = 0.3; ctx.fillRect(x, y, T + 0.2, T + 0.2); ctx.globalAlpha = 0.75;
        // yellow dye is dotted, pink dye is dashed
        for (j = 0; j < 4; j++) { var ox = x + (j % 2) * 12 + 4, oy = y + (j / 2 | 0) * 12 + 4; ctx.fillRect(ox, oy, ch === "A" ? 4 : 8, ch === "A" ? 4 : 2); }
        ctx.globalAlpha = 1;
      } else if (ch === "t" || ch === "u") tear(L, i, x, y, s.got & L.tearAt[i].bit, t);
      else if (ch === "N") {
        // a red pincushion, bristling while there is a pin for you to take
        ctx.fillStyle = "#8f1d2c"; ctx.fillRect(x + 3, y + 8, 18, 12); ctx.fillStyle = "#d2374a"; ctx.fillRect(x + 5, y + 6, 14, 10);
        if (!s.needle) { ctx.fillStyle = look.steel; for (j = 0; j < 3; j++) { ctx.fillRect(x + 7 + j * 4, y + 1 + (j % 2) * 2, 1.5, 9); ctx.fillRect(x + 6 + j * 4, y + (j % 2) * 2, 3.5, 2.5); } }
      } else if (S.shut(L, ch, s.got)) {
        ctx.fillStyle = look.pellet; ctx.globalAlpha = 0.85; ctx.fillRect(x + 1, y + 1, T - 2, T - 2);
        ctx.globalAlpha = 1; ctx.fillStyle = look.bg; ctx.fillRect(x + 4, y + 4, T - 8, T - 8);
        ctx.fillStyle = look.pellet; ctx.fillRect(x + 9, y + 7, 6, 6); ctx.fillRect(x + 10.5, y + 12, 3, 6);
      } else if (ch === "E") {
        ctx.globalAlpha = ready ? (blink ? 0.85 : 0.5) : 0.22; ctx.fillStyle = look.exit;
        for (j = 0; j < 9; j++) if ((j + (i % L.cols) + (i / L.cols | 0)) % 2) ctx.fillRect(x + (j % 3) * 8, y + (j / 3 | 0) * 8, 8, 8);
        ctx.globalAlpha = 1;
      }
    });
    L.checks.forEach(function (c, i) {
      ctx.strokeStyle = look.exit; ctx.globalAlpha = i === s.check ? 1 : 0.4; ctx.lineWidth = 2; ctx.strokeRect(c.x - 6, c.y - 6, 12, 12); ctx.globalAlpha = 1;
    });
    L.pellets.forEach(function (o, i) { 
      if (s.got & (1 << i) || !seen(o.x, o.y)) return;
      if (o.gold) { ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t / 12); ctx.fillStyle = GOLD; ctx.fillRect(o.x - 11, o.y - 11, 22, 22); ctx.globalAlpha = 1; sprite(ART.gold, o.x, o.y, GOLD, 2); }
      else if (!o.k) sprite(ART.pellet, o.x, o.y, look.pellet, blink ? 2 : 1.6);
      else sprite(ART["p" + o.k], o.x, o.y, COAT[o.k], o.k === s.color || both ? (blink ? 2.4 : 2) : 1.8);
     });
    (L.def.folk || []).forEach(function (f) { person(f, t); });
    if (L.def.dark) darken(s, cx, cy, L.def.dark);
    S.positions(L, t).forEach(function (p, i) {
      if (L.def.dark) ctx.globalAlpha = Math.max(0.28, Math.min(1, 1.7 - Math.hypot(p[0] - s.x, p[1] - s.y) / (L.def.dark * T)));
      if (!seen(p[0], p[1])) return;
      var k = S.kindAt(L.foes[i], t);
      if (k === "-") { sprite(ART.faint, p[0], p[1], COAT[S.kindAt(L.foes[i], t + S.HOLLOW)], 2); return; }
      // your own colour turns into an empty ring: nothing there to hit
      if (L.foes[i].r > S.HIT) { sprite(BIG, p[0], p[1], look.steel, 4); sprite(BIGEYES, p[0], p[1], "#e0262d", 4); return; }
      if (k === s.color || (both && k !== "x")) sprite(ART.ring, p[0], p[1], COAT[k]); else sprite(ART[k], p[0], p[1], k === "x" ? look.steel : COAT[k]);
    });
    ctx.globalAlpha = 1; patch(s);
    if (L.cols > S.COLS || L.rows > S.ROWS) pointer(s, cx, cy, blink);
  }

  /* In big levels an arrow at the edge of the screen points to the nearest thing left to do. */
  function pointer(s, cx, cy, blink) {
    var L = s.L, best = null, near = 1e9, zone = 99;
    L.pellets.forEach(function (o, i) { if (!o.gold && !(s.got & (1 << i))) zone = Math.min(zone, o.zone); });
    L.tears.forEach(function (o) { if (!o.extra && !(s.got & o.bit)) zone = Math.min(zone, o.zone); });
    function look2(x, y) { var d = Math.hypot(x - s.x, y - s.y); if (d < near) { near = d; best = [x, y]; } }
    if (zone < 99) {
      L.pellets.forEach(function (o, i) { if (!o.gold && !(s.got & (1 << i)) && o.zone === zone) look2(o.x, o.y); });
      L.tears.forEach(function (o) { if (!o.extra && !(s.got & o.bit) && o.zone === zone) look2(o.x, o.y); });
    } else L.tiles.forEach(function (ch, i) { if (ch === "E") look2((i % L.cols + 0.5) * T, ((i / L.cols | 0) + 0.5) * T); });
    if (!best || !blink || (best[0] > cx && best[0] < cx + W && best[1] > cy && best[1] < cy + H)) return;
    var a = Math.atan2(best[1] - cy - H / 2, best[0] - cx - W / 2), m = 16;
    var f = Math.min((W / 2 - m) / Math.abs(Math.cos(a) || 1e-6), (H / 2 - m) / Math.abs(Math.sin(a) || 1e-6));
    ctx.save(); ctx.translate(cx + W / 2 + Math.cos(a) * f, cy + H / 2 + Math.sin(a) * f); ctx.rotate(a);
    ctx.fillStyle = look.pellet; ctx.fillRect(-8, -7, 4, 14); ctx.fillRect(-4, -5, 4, 10); ctx.fillRect(0, -3, 4, 6); ctx.fillRect(4, -1, 3, 2);
    ctx.restore();
  }

  /* The coat, 50 x 40 dots. sewn: how much of the front is closed, 0 to 1. gold: which of the ten buttons are found. */
  root.drawCoat = function (canvas, sewn, gold, worn) {
    var g = canvas.getContext("2d"), d = 6, gap = Math.round((1 - sewn) * 7), i; canvas.width = 50 * d; canvas.height = 40 * d; g.translate(5 * d, -3 * d);
    function box(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x * d, y * d, w * d, h * d); }
    [-1, 1].forEach(function (side) {
      var c = side < 0 ? "#c99a14" : "#b83271", lit = side < 0 ? "#ffd21f" : "#ff4b9b";
      function half(x, y, w, h, k) { box(side < 0 ? 20 - gap - x - w : 20 + gap + x, y, w, h, k); }
      // sleeve, body flaring to the hem, then lapel, pocket and cuff
      half(9, 10, 5, 3, c); half(11, 12, 5, 6, c); half(12, 18, 5, 8, c); half(13, 26, 5, 4, c); half(13, 29, 5, 2, lit);
      half(0, 8, 10, 12, c); half(0, 20, 10, 8, c); half(0, 28, 11, 6, c); half(0, 34, 12, 6, c); half(10, 13, 1, 16, "#07060f");
      half(1, 5, 5, 3, lit); half(0, 8, 7, 2, lit); half(1, 10, 5, 2, lit); half(1, 12, 3, 2, lit); half(0, 14, 1, 25, lit);
      half(4, 27, 5, 1, lit); half(0, 39, 12, 1, lit);
    });
    if (sewn < 1) for (i = 0; i < 30; i += 3) { box(19 - gap - (i % 2), 9 + i, 1, 1, "#fff"); box(20 + gap + (i % 2), 10 + i, 1, 1, "#fff"); }
    else { box(18.5, 13, 1.5, 25, "#ffd21f"); box(20, 13, 1.5, 25, "#ff4b9b"); } // Patch, sewn in
    var done = Math.round(sewn * 10);
    for (i = 0; i < done; i++) for (var x = 0; x < 3 + gap * 2; x += 2) box(18.5 - gap + x, 14.5 + i * 2.4, 1, 0.5, "#fff");
    for (i = 0; i < 10; i++) {
      var bx = i % 2 ? 23 + gap : 15 - gap, by = 15 + (i / 2 | 0) * 4.6;
      if (gold[i]) { box(bx, by, 2.4, 2.4, GOLD); box(bx + 0.5, by + 0.5, 0.5, 0.5, "#6b4300"); box(bx + 1.4, by + 1.4, 0.5, 0.5, "#6b4300"); }
      else if (worn) box(bx, by + 1, 2.6, 0.6, "#cfd4e6"); // a safety pin
      else { g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 1.5; g.strokeRect(bx * d, by * d, 2.4 * d, 2.4 * d); }
    }
  };
  root.setOutfit = function (name) { outfit = name; };
  root.draw = draw;
  root.setLook = function (name) { look = LOOKS[name] || LOOKS.midnight; lookName = name; floor = floorOf = null; };
})(window);
