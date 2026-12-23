/* Pictures for the story: portraits with moods, the painted scenes behind conversations, the ten photographs,
   the small folk who live in the coat, and the colours and backdrop of each chapter.
   Everything is drawn in whole pixels on a small canvas. tick goes up eight times a second, and lines
   wobble between two positions with it, as if each frame had been drawn again by hand. */
(function (root) {
  "use strict";
  var g, tick = 0;
  function px(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function disc(x, y, r, c) { for (var i = -r; i <= r; i++) { var w = Math.floor(Math.sqrt(r * r - i * i + r * 0.6)); px(x - w, y + i, w * 2 + 1, 1, c); } }
  function line(x0, y0, x1, y1, c, w) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (var i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w || 1, w || 1, c); }
  function hash(n) { n = Math.sin(n * 127.1 + 11.7) * 43758.5453; return n - Math.floor(n); }
  function boil(n) { return hash(n + (tick >> 2) % 2 * 31) > 0.7 ? 1 : 0; }
  function shade(c, k) { // k below 1 darkens, above 1 lightens
    var v = parseInt(c.slice(1), 16), f = function (n) { return Math.max(0, Math.min(255, Math.round(k > 1 ? n + (255 - n) * (k - 1) : n * k))); };
    return "rgb(" + f(v >> 16) + "," + f((v >> 8) & 255) + "," + f(v & 255) + ")";
  }
  var Y = "#ffd21f", P = "#ff4b9b", INK = "#0b0914", GOLD = "#ffb300", STEEL = "#cfd4e6", SKIN = "#b0744a", RED = "#e0262d";

  /* ---- faces ---- */
  /* Eyes at x0 and x1. Moods: happy, sad, angry, shock, smug, soft (eyes closed), tired. */
  function eyes(x0, x1, y, mood, w) {
    [x0, x1].forEach(function (x, i) {
      var s = i ? 1 : -1;
      if (mood === "happy") { px(x, y + 1, 1, 2, INK); px(x + 1, y, 2, 1, INK); px(x + 3, y + 1, 1, 2, INK); return; }
      if (mood === "soft") { px(x, y + 2, 1, 1, INK); px(x + 1, y + 3, 2, 1, INK); px(x + 3, y + 2, 1, 1, INK); return; }
      if (mood === "shock") { px(x - 1, y - 2, 5, 7, w); px(x + 1, y + 1, 1, 1, INK); return; }
      if (tick % 26 === 0) { px(x, y + 2, 4, 1, INK); return; } // a blink
      px(x, y, 4, 5, w); px(x + 1 + (mood === "smug" ? 1 : 0), y + 1 + (mood === "sad" ? 1 : 0), 2, 3, INK);
      if (mood === "angry") line(x + (s < 0 ? -1 : 4), y - 3, x + (s < 0 ? 4 : -1), y, INK);
      if (mood === "sad") { line(x + (s < 0 ? -1 : 4), y - 1, x + (s < 0 ? 4 : -1), y - 3, INK); if (i && (tick >> 1) % 9 < 6) px(x + 3, y + 5 + (tick >> 1) % 9, 1, 2, "#8fd3ff"); }
      if (mood === "smug" || mood === "tired") { px(x - 1, y - 1, 6, 2, INK); }
    });
  }
  function mouth(x, y, mood, talking) {
    if (talking && tick % 2) { px(x - 2, y - 1, 5, 4, INK); px(x - 1, y + 1, 3, 1, RED); return; }
    if (mood === "happy") { px(x - 4, y - 1, 1, 1, INK); px(x - 3, y, 7, 1, INK); px(x - 2, y + 1, 5, 1, INK); px(x + 4, y - 1, 1, 1, INK); }
    else if (mood === "sad" || mood === "angry") { px(x - 2, y, 5, 1, INK); px(x - 3, y + 1, 1, 1, INK); px(x + 3, y + 1, 1, 1, INK); }
    else if (mood === "shock") px(x - 1, y - 1, 3, 4, INK);
    else if (mood === "smug") { px(x - 2, y, 5, 1, INK); px(x + 3, y - 1, 1, 1, INK); }
    else px(x - 2, y, 5, 1, INK);
  }
  function button(c) { // the round cast, with a rim, a shine and a wobble
    disc(16, 18 + boil(1), 12, shade(c, 0.55)); disc(16, 17, 12, c); disc(16, 18, 9, shade(c, 0.86)); disc(16, 17, 9, c); px(9, 8, 5, 1, shade(c, 1.6)); px(7, 10, 2, 2, shade(c, 1.6));
  }
  var FACE = {
    patch: function (m, t) {
      var a = boil(2), b = boil(3), hop = m === "shock" ? -1 : 0;
      px(4, 6 + hop, 12, 22, Y); px(16, 6 + hop, 12, 22, P); px(4, 26, 12, 2, shade(Y, 0.6)); px(16, 26, 12, 2, shade(P, 0.6));
      for (var i = 0; i < 6; i++) { px(4 + i * 4 + a, 4 + hop, 2, 2, i < 3 ? Y : P); px(3 - (i + b) % 2, 7 + i * 4, 2, 2, Y); px(28 + (i + a) % 2, 8 + i * 4, 2, 2, P); px(5 + i * 4 + b, 28, 2, 1 + (i + a) % 2, i < 3 ? Y : P); }
      for (i = 0; i < 5; i++) px(15 + (i % 2) * 2 - 1, 8 + i * 4, 3, 1, "#fff"); // the stitch down the middle
      eyes(8, 20, 13 + hop, m, "#fff"); mouth(16, 23 + hop, m, t);
    },
    brass: function (m, t) {
      button(Y); eyes(9, 19, 15, m || "tired", "#fff");
      px(9, 21, 6, 2, "#8a5a10"); px(17, 21, 6, 2, "#8a5a10"); px(7, 20 + boil(4), 3, 1, "#8a5a10"); px(22, 20 + boil(5), 3, 1, "#8a5a10"); // moustache
      mouth(16, 25, m, t); var tilt = m === "shock" ? -3 : m === "sad" ? 1 : 0;
      px(5, 7 + tilt, 22, 3, "#5d4408"); px(8, 2 + tilt, 16, 5, "#8a6a10"); px(8, 2 + tilt, 16, 1, "#b88f1c"); px(15, 3 + tilt, 2, 3, "#fff");
    },
    rose: function (m, t) {
      button(P); px(9, 13, 5, 1, "#8f1d5a"); px(19, 13, 5, 1, "#8f1d5a"); eyes(9, 19, 15, m || "smug", "#fff"); px(8, 14, 1, 2, INK); px(24, 14, 1, 2, INK);
      px(14, 23, 5, 3, RED); mouth(16, 24, m, t); px(8, 21, 3, 1, shade(P, 1.5)); px(22, 21, 3, 1, shade(P, 1.5));
      var b = boil(6); disc(22, 5 + b, 4, "#8f1420"); disc(22, 5 + b, 3, RED); px(21, 4 + b, 2, 1, "#ff8088"); px(22, 6 + b, 2, 1, "#8f1420"); px(16, 7, 3, 2, "#2c8f4e");
    },
    needle: function (m, t) {
      for (var i = 0; i < 26; i++) { var x = 25 - i * 0.75, w = i < 9 ? 5 : Math.max(1, 5 - (i - 9) * 0.25); px(x - w / 2, 2 + i, w + 1, 1, STEEL); px(x + w / 2, 2 + i, 1, 1, "#8990ab"); }
      px(23, 4, 2, 5, INK); eyes(16, 22, 10, m, "#fff"); mouth(19, 18, m, t);
      for (i = 0; i < 16; i++) px(24 + Math.sin(i / 2 + tick / 3) * 2, 6 + i, 1, 1, GOLD); // thread through the eye
    },
    zip: function (m, t) {
      px(0, 0, 32, 32, "#15121f"); for (var i = 0; i < 9; i++) { px(i % 2 ? 1 : 3, i * 4 - 1 + boil(i), 6, 2, "#7e86a3"); px(i % 2 ? 25 : 23, i * 4 - 1, 6, 2, "#7e86a3"); }
      px(8, 4, 16, 21, "#8990ab"); px(7, 6, 18, 17, STEEL); px(9, 5, 14, 1, "#fff"); px(7, 22, 18, 2, "#8990ab"); px(13, 24, 6, 7, STEEL); px(15, 26, 2, 3, INK);
      [10, 18].forEach(function (x) { px(x, 10, 5, 5, INK); if (m === "soft") px(x, 10, 5, 3, STEEL); px(x + 1 + (tick % 34 < 4 ? 1 : 0), m === "soft" || m === "sad" ? 13 : 11, 2, 2, m === "sad" || m === "soft" ? "#8fd3ff" : RED); if (m === "angry") line(x, 9, x + 4, x === 10 ? 11 : 7, INK); if (m === "shock") px(x + 1, 11, 3, 3, "#fff"); });
      for (i = 0; i < 7; i++) px(9 + i * 2, 18 + (i % 2) + (t && tick % 2 ? (i % 2 ? 1 : -1) : 0), 2, 2, INK);
      if (m === "sad" && (tick >> 1) % 9 < 5) px(20, 15 + (tick >> 1) % 9, 1, 2, "#8fd3ff");
    },
    nani: function (m, t) {
      px(3, 25, 26, 7, "#7d2f52"); px(3, 25, 26, 1, "#a8406f"); disc(16, 14, 11, "#e6e6ee"); disc(16, 4, 4, "#e6e6ee"); px(14, 2, 4, 1, "#fff");
      disc(16, 17, 9, SKIN); px(8, 9, 16, 2, "#e6e6ee"); px(9, 11, 3, 1, "#cfcfda"); px(20, 11, 3, 1, "#cfcfda");
      eyes(10, 18, 15, m || "tired", "#fff"); [9, 17].forEach(function (x) { px(x, 14, 6, 1, "#5a4a3a"); px(x, 20, 6, 1, "#5a4a3a"); px(x - 1, 14, 1, 7, "#5a4a3a"); px(x + 6, 14, 1, 7, "#5a4a3a"); }); // glasses
      px(7, 20, 2, 1, "#96603a"); px(24, 20, 2, 1, "#96603a"); mouth(16, 24, m, t);
    },
    tara: function (m, t) {
      disc(16, 14, 12, "#241a2b"); px(3, 14, 5, 14, "#241a2b"); px(24, 14, 5, 14, "#241a2b"); px(4, 25, 3, 2, RED); px(25, 25, 3, 2, RED);
      disc(16, 17, 9, SKIN); px(8, 8, 16, 4, "#241a2b"); px(10, 12, 3, 1, "#241a2b"); eyes(10, 18, 15, m, "#fff"); mouth(16, 23, m, t); px(9, 21, 2, 1, "#c98a5e"); px(21, 21, 2, 1, "#c98a5e");
      px(8, 27, 8, 5, Y); px(16, 27, 8, 5, P);
    },
    meera: function (m, t) {
      disc(16, 13, 11, "#1d1522"); px(20, 10, 9, 18, "#1d1522"); disc(16, 16, 9, SKIN); px(8, 7, 14, 4, "#1d1522"); eyes(10, 18, 14, m, "#fff"); mouth(16, 22, m, t); px(5, 26, 22, 6, "#3d5a78"); px(15, 11, 1, 1, RED);
    }
  };

  /* ---- the small folk: 11 x 11 dots ---- */
  var DOT = { s: STEEL, d: "#8990ab", k: INK, w: "#fff", b: "#8a5a3a", t: "#c9a27a", g: "#6f7690", l: "#a9afc6", r: RED, o: GOLD, v: "#8a5cff", n: "#4a4560", m: "#756e93", c: "#7fd6d0" };
  var FOLK = {
    thimble: ["...sssss...", "..sdsdsds..", "..dsdsdsd..", "..sdsdsds..", "..sssssss..", "..swkskws..", "..sssssss..", "..ssskkss..", ".sssssssss.", ".ddddddddd.", "...k...k..."],
    moth: ["..k.....k..", "...k...k...", "tt..ttt..tt", "ttttwkwtttt", "tbttkwktttb", "ttbttttttbt", ".ttttttttt.", ".tbt.t.tbt.", "..tt.t.tt..", ".....t.....", "..........."],
    spool: ["..bbbbbbb..", "..bbbbbbb..", "...ooooo...", "...owowo...", "...okoko...", "...ooooo...", "...okkko...", "...ooooo...", "..bbbbbbb..", "..bbbbbbb..", "...k...k..."],
    bead: ["...........", "...........", "....ccc....", "...cwccc...", "..ccccccc..", "..ckccckc..", "..ccccccc..", "..cckkkcc..", "...ccccc...", "....ccc....", "...k...k..."],
    pin: [".ssss......", "ssssss.....", "skssksss...", "ssssss.sss.", ".ssss....ss", "..s......s.", "..s.....s..", "..s....s...", "..s...s....", "..sssss....", "...sss....."],
    odd: ["...ggggg...", "..glllllg..", ".gllllllllg", ".glklllklg.", ".gllllllg..", ".glllllg...", ".gllkkllg..", ".gllllllg..", "..glllllg..", "...ggggg...", "...k...k..."],
    fluff: ["....m.m....", "..m.mmm.m..", "..mmmmmmm..", ".mmmnmmmmm.", "mmmwmmmwmmm", ".mmkmmmkmm.", "mmmmmmmmmmm", ".mmmkkkmmm.", "..mmmmmmm..", ".m.mmmmm.m.", "....m.m...."],
    tag: ["....r......", "...r.r.....", "..wwrww....", ".wwwkwww...", ".wwwwwww...", ".wkwwwkw...", ".wwwwwww...", ".wwkkkww...", ".wwwwwww...", ".wgwggww...", ".wwwwwww..."]
  };
  function dots(art, x, y, d) { art.forEach(function (row, r) { for (var c = 0; c < row.length; c++) if (DOT[row[c]]) px(x + c * d, y + r * d, d, d, DOT[row[c]]); }); }

  function on(canvas, w, h) { g = canvas.getContext("2d"); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } else g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = false; }

  root.drawFace = function (canvas, who, mood, talking, now) {
    tick = Math.floor((now || 0) / 125); on(canvas, 32, 32);
    if (FACE[who]) FACE[who](mood || "", talking); else if (FOLK[who]) dots(FOLK[who], 5, 5 + (talking && tick % 2 ? -1 : 0), 2);
  };
  root.folkArt = FOLK; root.folkInk = DOT;

  /* ---- scenes: 192 x 108 ---- */
  var W = 192, H = 108;
  function sky(list) { list.forEach(function (c, i) { px(0, i * H / list.length, W, H / list.length + 1, c); }); }
  function snow(n, x, y, w, h, c) { for (var i = 0; i < n; i++) px(x + ((hash(i) * w + Math.sin(tick / 9 + i) * 3 + tick * 0.15) % w + w) % w, y + (hash(i + 50) * h + tick * (0.4 + hash(i + 9) * 0.6)) % h, 1 + i % 2, 1 + i % 2, c || "#fff"); }
  function glow(x, y, r, c) { for (var i = 4; i > 0; i--) { g.globalAlpha = 0.07 + (tick % 7 === 0 ? 0.01 : 0); disc(x, y, Math.round(r * i / 4), c); } g.globalAlpha = 1; }
  var coatCanvas = null;
  function coat(x, y, k) {
    if (!coatCanvas) coatCanvas = document.createElement("canvas");
    var was = g; root.drawCoat(coatCanvas, info.sewn, info.gold, info.worn); g = was; g.imageSmoothingEnabled = false; g.drawImage(coatCanvas, x, y, 50 * k, 40 * k);
  }
  function person(who, x, y, act) { // small standing figures
    if (who === "nani") { px(x + 1, y + 11, 10, 17, "#7d2f52"); px(x, y + 20, 12, 8, "#7d2f52"); px(x + 2, y + 2, 8, 9, SKIN); px(x + 1, y, 10, 4, "#e6e6ee"); px(x + 4, y - 3, 5, 3, "#e6e6ee"); px(x + (act === "right" ? 11 : -2), y + 14, 3, 2, SKIN); }
    if (who === "tara" || who === "taracoat") { px(x + 2, y + 2, 8, 9, SKIN); px(x + 1, y, 10, 4, "#241a2b"); px(x, y + 3, 2, 9, "#241a2b"); px(x + 10, y + 3, 2, 9, "#241a2b"); if (who === "tara") px(x + 1, y + 11, 10, 11, "#3b7a6d"); else { px(x, y + 11, 6, 14, Y); px(x + 6, y + 11, 6, 14, P); px(x + 5, y + 11, 2, 14, "#fff"); } px(x + 3, y + 25, 2, 4, INK); px(x + 7, y + 25, 2, 4, INK); }
    if (who === "meera") { px(x + 1, y + 11, 10, 14, "#3d5a78"); px(x + 2, y + 2, 8, 9, SKIN); px(x + 1, y, 10, 4, "#1d1522"); px(x + 9, y + 3, 3, 12, "#1d1522"); px(x + 3, y + 25, 2, 4, INK); px(x + 7, y + 25, 2, 4, INK); }
    if (who === "small") { px(x + 1, y + 7, 9, 9, Y); px(x + 2, y + 1, 7, 7, SKIN); px(x + 1, y - 1, 9, 4, Y); px(x + 2, y + 16, 2, 3, INK); px(x + 6, y + 16, 2, 3, INK); }
  }
  function room(lit, dawn) {
    px(0, 0, W, 78, lit ? "#3a2a35" : dawn ? "#4a3a48" : "#15121f"); for (var i = 0; i < 24; i++) px(i * 8, 0, 1, 78, lit ? "#443240" : dawn ? "#544252" : "#1a1627");
    px(0, 78, W, 30, lit ? "#5a3a2a" : dawn ? "#6a4a38" : "#1d1620"); for (i = 0; i < 5; i++) px(0, 82 + i * 6, W, 1, lit ? "#4a2f22" : dawn ? "#573b2c" : "#17111a"); px(0, 76, W, 2, lit ? "#2a1c22" : "#0e0b14");
    px(14, 12, 44, 44, "#2a1f2e"); px(16, 14, 40, 40, dawn ? "#ffb37a" : "#152a4a"); if (dawn) { px(16, 14, 40, 14, "#f58a8a"); disc(36, 44, 8, "#fff0b0"); } else { disc(46, 22, 5, "#dfe8ff"); }
    px(16, 44, 40, 10, dawn ? "#e8d5e0" : "#2a4468"); line(16, 46, 30, 36, dawn ? "#cfa8c0" : "#23395a", 3); line(30, 36, 55, 47, dawn ? "#cfa8c0" : "#23395a", 3); snow(16, 16, 14, 39, 39); px(35, 14, 2, 40, "#2a1f2e"); px(16, 33, 40, 2, "#2a1f2e");
  }
  function table(lamp) {
    px(132, 62, 54, 4, "#6b4630"); px(136, 66, 4, 24, "#4f3322"); px(178, 66, 4, 24, "#4f3322"); // sewing machine
    px(142, 58, 26, 4, "#23202e"); px(146, 44, 22, 5, "#2f2b3d"); px(162, 44, 6, 15, "#2f2b3d"); px(146, 49, 4, 6, "#2f2b3d"); px(147, 55, 1, 4, STEEL); disc(171, 48, 4, "#4a4560"); px(152, 45, 8, 1, GOLD);
    px(176, 40, 2, 22, "#4f3322"); px(170, 32, 14, 9, lamp ? "#ffdf9a" : "#4a3f3a"); if (lamp) glow(177, 42, 34, "#ffcf70");
  }
  function hook(cx) { px(cx - 2, 10, 4, 3, "#8990ab"); px(cx, 13, 1, 4, "#8990ab"); coat(cx - 37, 14, 1.5); }
  function gear(x, y, r, dir, c) { disc(x, y, r, c); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 + dir * tick / 14; px(x + Math.cos(a) * (r + 2) - 2, y + Math.sin(a) * (r + 2) - 2, 5, 5, c); } disc(x, y, Math.floor(r / 3), INK); }

  var SCENE = {
    shop: function () { room(true); table(true); hook(98); },
    dark: function () { room(false); table(false); hook(98); g.globalAlpha = 0.12; for (var i = 0; i < 26; i++) px(16 + i * 1.6, 54 + i, 40, 1, "#9cc4ff"); g.globalAlpha = 1; },
    dawn: function () { room(false, true); table(info.lamp !== false); hook(98); },
    door: function () { room(false, true); px(118, 12, 44, 66, "#2a1f2e"); px(121, 15, 38, 63, "#ffd9a8"); px(121, 58, 38, 20, "#f4f0fa"); line(121, 58, 140, 40, "#cfa8c0", 3); line(140, 40, 158, 60, "#cfa8c0", 3); snow(14, 121, 15, 37, 62); person("taracoat", 134, 49); person("nani", 88, 50, "right"); },
    yellow: function () { // the left half, seen from inside: tents of folded cloth
      sky(["#1b1408", "#241a0a", "#2f220c", "#3a2a10"]); for (var i = 0; i < 40; i++) px(hash(i) * W, hash(i + 7) * 50, 1, 1, "#d9b45a");
      for (i = 0; i < 4; i++) { var x = 8 + i * 48 + (i % 2) * 8; for (var j = 0; j < 24; j++) px(x + 18 - j * 0.8, 46 + j, j * 1.6 + 2, 1, i % 2 ? "#7a5a12" : "#94700f"); px(x + 16, 58, 6, 12, "#241a0a"); px(x + 18, 32, 1, 14, "#5d4408"); px(x + 19, 32 + boil(i), 9, 5, Y); }
      px(0, 70, W, 38, "#4a3611"); for (i = 0; i < 30; i++) px(hash(i + 90) * W, 72 + hash(i) * 34, 4, 1, "#5d4516");
    },
    pink: function () { // the right half: a salon
      px(0, 0, W, 74, "#2a0f22"); for (var i = 0; i < 12; i++) { px(i * 16 + 4, 0, 1, 74, "#371430"); px(i * 16 + 11, (i * 13) % 60, 2, 2, "#5a1f48"); }
      for (i = 0; i < 26; i++) { px(i, 0, 1, 74 - Math.abs(Math.sin(i / 3)) * 6, i % 5 ? "#8f1d5a" : "#6b1544"); px(W - i, 0, 1, 74 - Math.abs(Math.sin(i / 3)) * 6, i % 5 ? "#8f1d5a" : "#6b1544"); }
      px(95, 0, 1, 14, GOLD); for (i = -3; i < 4; i++) { px(95 + i * 7, 16 + Math.abs(i) * -1 + 3, 2, 5, "#fff"); px(95 + i * 7, 15 - Math.abs(i) + 3 - (tick + i) % 2, 2, 2, GOLD); } px(73, 21, 46, 2, GOLD); glow(96, 20, 40, "#ffb0d8");
      px(0, 74, W, 34, "#4a1a38"); for (i = 0; i < 24; i++) for (var j = 0; j < 4; j++) if ((i + j) % 2) px(i * 8, 76 + j * 8, 8, 8, "#5a2145");
    },
    gap: function () { // the front of the coat, open
      px(0, 0, W, H, "#05040b"); for (var y = 0; y < H; y += 2) { var l = 58 + Math.sin(y / 9) * 6 + hash(y) * 5, r = 134 + Math.sin(y / 11 + 2) * 6 - hash(y + 3) * 5; px(0, y, l, 2, y % 8 ? "#6b500e" : "#5d4408"); px(r, y, W - r, 2, y % 8 ? "#6b1f49" : "#5a183c"); if (y % 6 === 0) { px(l, y, 5 + hash(y + (tick >> 3)) * 9, 1, "#c99a14"); px(r - 8 + hash(y + (tick >> 3)) * 4, y, 8, 1, "#b83271"); } }
      snow(20, 60, 0, 74, H, "#39364e");
    },
    cushion: function () { px(0, 0, W, H, "#120d18"); disc(96, 96, 44, "#5c1420"); disc(96, 92, 42, "#8f1d2c"); disc(88, 84, 26, "#b02a3b"); for (var i = 0; i < 11; i++) { var x = 60 + i * 7, h = 18 + hash(i) * 16; px(x, 56 - h + Math.abs(i - 5) * 3, 1, h, STEEL); disc(x, 56 - h + Math.abs(i - 5) * 3, 2, [Y, P, "#7fd6d0", "#fff"][i % 4]); } glow(96, 40, 40, "#ffd9a0"); },
    ball: function () { SCENE.pink(); for (var i = 0; i < 7; i++) { var a = tick / 16 + i * 0.9, x = 96 + Math.cos(a) * 62, y = 74 + Math.sin(a) * 9; disc(x, y - Math.abs(Math.sin(tick / 2 + i)) * 2, 4, i % 2 ? Y : i === 4 ? STEEL : P); px(x - 2, y - 1, 1, 1, INK); px(x + 1, y - 1, 1, 1, INK); } },
    dye: function () {
      sky(["#04161a", "#062025", "#082a30"]); for (var i = 0; i < 4; i++) { px(10 + i * 48, 0, 3, 40, "#0f4a50"); px(10 + i * 48, (tick * 2 + i * 23) % 60 + 20, 3, 4, [Y, P][i % 2]); }
      for (i = 0; i < 4; i++) { var x = 2 + i * 48; px(x, 62, 40, 30, "#1c5a5e"); px(x, 62, 40, 2, "#2f8a8c"); px(x + 3, 60, 34, 4, [Y, P][i % 2]); for (var j = 0; j < 3; j++) px(x + 6 + ((tick >> 1) * 3 + j * 11) % 28, 58 - (tick + j) % 3, 3, 2, shade([Y, P][i % 2], 1.4)); }
      px(0, 92, W, 16, "#0a2a2e"); for (i = 0; i < 9; i++) px(118 + i * 7, 16 + (i % 3), 5, 7, "#e8e0c8"); px(116, 14, 66, 1, "#8a7a5a"); // tickets on a line
    },
    lining: function () {
      px(0, 0, W, H, "#07060d"); g.globalAlpha = 0.5; for (var i = 0; i < 14; i++) line(i * 16 - 20, 0, i * 16 + 20, H, "#12101d", 1); g.globalAlpha = 1;
      var c = "#c8ccda"; for (i = 0; i < 40; i++) { var k = i / 40 * 4, s = 44, x = k < 1 ? k * s : k < 2 ? s : k < 3 ? (3 - k) * s : 0, y = k < 1 ? 0 : k < 2 ? (k - 1) * s : k < 3 ? s : (4 - k) * s; if (i % 4 !== 3) px(74 + x + boil(i), 24 + y + boil(i + 8), 3, 2, c); }
      for (i = 0; i < 6; i++) px(95, 28 + i * 7, 2, 3, "#6f7690"); snow(12, 0, 0, W, H, "#2a2738");
    },
    factory: function () { sky(["#1a0f0a", "#24140c", "#2e1a0e"]); gear(30, 34, 20, 1, "#4a2c18"); gear(72, 20, 12, -1.6, "#5e3a1f"); gear(160, 36, 24, -1, "#4a2c18"); px(0, 78, W, 8, "#3a3f52"); for (var i = 0; i < 14; i++) px((i * 16 + tick * 2) % (W + 16) - 16, 80, 8, 4, "#5a6078"); for (i = 0; i < 6; i++) disc((i * 36 + tick * 2) % (W + 20) - 10, 73, 4, i % 2 ? Y : P); px(0, 86, W, 22, "#1a0f0a"); for (i = 0; i < 5; i++) { g.globalAlpha = 0.12; disc(110 + i * 6 + Math.sin(tick / 6 + i) * 4, 60 - (tick + i * 14) % 60, 6 + i, "#fff"); } g.globalAlpha = 1; },
    drawer: function () { // two rails of teeth, meeting far below
      px(0, 0, W, H, "#080b16"); for (var y = 0; y < H + 6; y += 6) { var open = 14 + y * 0.5, o = (y / 6 + (tick >> 3)) % 2 < 1; px(96 - open - 26, y, 26, 4, o ? "#8990ab" : "#5a6078"); px(96 + open, y, 26, 4, o ? "#5a6078" : "#8990ab"); px(96 - open - 26, y, 26, 1, "#dfe4f2"); px(96 + open, y, 26, 1, "#dfe4f2"); }
      var b = Math.round(Math.sin(tick / 8)); g.save(); g.translate(64, 6 + b); g.scale(2, 2); FACE.zip(info.zip || "", false); g.restore();
    },
    seam: function () { SCENE.gap(); for (var y = 0; y < H; y += 9) { line(58, y, 136, y + 6, "#ffe9a8"); line(58, y + 6, 136, y, "#ffe9a8"); } px(84, 0, 12, H, Y); px(96, 0, 12, H, P); },
    road: function () { sky(["#f58a8a", "#ff9f80", "#ffb37a", "#ffd0a0"]); disc(140, 50, 12, "#fff0b0"); for (var i = 0; i < W; i++) { px(i, 50 + Math.abs((i * 1.3) % 80 - 40) * 0.6, 1, 60, "#c98fae"); px(i, 72 + Math.sin(i / 21) * 6, 1, 60, "#f4f0fa"); } line(60, 108, 104, 74, "#dcd2e6", 4); if (info.gold.every(Boolean)) person("nani", 78, 58); person("taracoat", 92, 56); snow(34, 0, 0, W, H); }
  };

  /* ---- photographs: 96 x 72, one for every gold button ---- */
  var PHOTO = [
    function () { px(0, 0, 96, 72, "#4a3a2a"); person("nani", 26, 26, "right"); px(44, 40, 42, 3, "#2f2015"); px(50, 34, 20, 6, "#241c2c"); px(58, 40, 28, 12, Y); glow(74, 20, 26, "#ffdf9a"); px(70, 12, 8, 6, "#ffdf9a"); },
    function () { px(0, 0, 96, 72, "#5f7f95"); px(0, 52, 96, 20, "#48606f"); for (var i = 0; i < 40; i++) px(hash(i) * 96, hash(i + 3) * 60, 1, 4, "#a9c6d6"); px(30, 58, 36, 4, "#8fb4c8"); person("small", 43, 32); [32, 38, 58, 64].forEach(function (x, i) { px(x, 48 + i % 2 * 3, 2, 4, "#cfe6f2"); }); },
    function () { px(0, 0, 96, 72, "#d9b48a"); px(0, 56, 96, 16, "#a8804f"); px(0, 16, 96, 1, "#5a4632"); px(24, 16, 48, 34, P); for (var i = 0; i < 6; i++) { px(24 + i * 8, 46, 8, 4, i % 2 ? GOLD : P); px(28 + i * 8, 24 + i % 2 * 8, 2, 2, GOLD); } px(27, 14, 2, 4, "#6b4630"); px(67, 14, 2, 4, "#6b4630"); disc(82, 10, 6, "#fff0b0"); },
    function () { px(0, 0, 96, 72, "#5a4452"); px(8, 6, 26, 60, "#2f2430"); px(10, 8, 22, 58, "#8fa9c4"); person("meera", 46, 30); px(45, 41, 7, 16, Y); px(52, 41, 7, 16, P); person("nani", 70, 31); },
    function () { px(0, 0, 96, 72, "#6b4a3a"); px(0, 44, 96, 28, "#8a5f45"); px(6, 38, 34, 8, SKIN); px(36, 40, 8, 4, SKIN); px(54, 42, 26, 6, "#c98a5e"); px(48, 43, 7, 3, "#c98a5e"); line(42, 38, 52, 30, STEEL); for (var i = 0; i < 20; i++) px(52 + i, 30 + Math.sin(i / 3) * 5, 1, 1, "#fff"); px(24, 50, 46, 12, "#dfd6c8"); for (i = 0; i < 7; i++) px(28 + i * 6, 55 + i % 2, 4, 1, i > 4 ? RED : "#6b4a3a"); },
    function () { px(0, 0, 96, 72, "#7a5a3a"); px(0, 50, 96, 22, "#5a3f2a"); px(62, 24, 28, 26, "#4f3a2c"); px(66, 28, 9, 7, "#ff9f50"); person("nani", 26, 26, "right"); person("meera", 42, 24); for (var i = 0; i < 4; i++) { px(12 + i * 20, 8 + i % 2 * 5, 3, 3, INK); px(14 + i * 20, 3 + i % 2 * 5, 1, 6, INK); } },
    function () { px(0, 0, 96, 72, "#2a2433"); px(56, 4, 30, 62, "#4a5a78"); snow(14, 56, 4, 29, 60); person("nani", 16, 32, "right"); person("meera", 66, 30); px(30, 44, 17, 8, P); px(49, 44, 17, 8, Y); for (var i = 0; i < 5; i++) px(47 + i % 2, 42 + i * 2, 2, 1, "#fff"); },
    function () { px(0, 0, 96, 72, "#8fa3bd"); for (var i = 0; i < 96; i++) px(i, 24 + Math.abs(i % 50 - 25), 1, 60, "#a9bbd0"); px(0, 48, 96, 24, "#e6ecf5"); for (i = 0; i < 9; i++) px(20 + i * 5, 66 - i * 2, 2, 1, "#a9b6cc"); px(68, 41, 3, 6, "#3d5a78"); px(68, 39, 3, 2, "#1d1522"); snow(50, 0, 0, 96, 72); },
    function () { px(0, 0, 96, 72, "#3a2f45"); px(12, 34, 72, 26, "#5a4632"); px(16, 28, 34, 26, Y); px(50, 28, 30, 26, P); disc(48, 32, 8, SKIN); px(41, 24, 15, 5, "#241a2b"); px(43, 33, 3, 1, INK); px(50, 33, 3, 1, INK); px(66, 10, 3, 1, "#fff"); px(72, 6, 4, 1, "#fff"); },
    function () { px(0, 0, 96, 72, "#c9a27a"); px(0, 54, 96, 18, "#94704f"); person("nani", 30, 27, "right"); person("tara", 52, 27); px(62, 20, 18, 1, "#5a4632"); [50, 44, 37, 29, 20].forEach(function (y) { px(82, y, 6, 1, "#5a4632"); }); px(86, 10, 1, 46, "#5a4632"); }
  ];

  var info = { sewn: 0, gold: [], worn: false };
  /* name is a scene, or "photo3". cast is who is standing there, speaker is the one talking. */
  root.drawScene = function (canvas, name, what, cast, speaker, now) {
    tick = Math.floor(now / 125); info = what; on(canvas, W, H);
    if (/^photo/.test(name)) {
      px(0, 0, W, H, "#0d0b16"); for (var i = 0; i < 40; i++) px(hash(i) * W, hash(i + 77) * H, 2, 1, "#1a1728");
      g.save(); g.translate(96, 54); g.rotate((hash(+name.slice(5)) - 0.5) * 0.12); px(-54, -46, 110, 96, "#05040b"); px(-55, -48, 110, 96, "#f4efe4"); g.translate(-48, -42);
      g.save(); g.beginPath(); g.rect(0, 0, 96, 72); g.clip(); PHOTO[+name.slice(5)](); g.globalAlpha = 0.16; px(0, 0, 96, 72, "#c98f4a"); g.restore(); px(18 + boil(1), 80, 60, 1, "#b8b0a0"); g.restore(); return;
    }
    if (!SCENE[name]) { px(0, 0, W, H, "#05040b"); return; }
    SCENE[name]();
    var spot = { brass: 20, thimble: 50, patch: name === "drawer" ? 34 : 80, needle: name === "drawer" ? 124 : 112, rose: 146, moth: 124, bead: 116, zip: 136 }, y = 53;
    cast.forEach(function (who) {
      if (who === "nani" && !/door|road/.test(name)) { person("nani", 118, 50); return; }
      if (who === "tara" && !/door|road/.test(name)) { person("tara", 70, 50); return; }
      if (!spot[who] || !(FACE[who] || FOLK[who]) || (who === "zip" && name === "drawer") || /road|door|shop|dawn/.test(name)) return;
      var hop = speaker === who && tick % 4 < 2 ? 2 : 0; g.fillStyle = "rgba(0,0,0,.4)"; g.fillRect(spot[who] + 6, y + 30, 20, 3);
      g.save(); g.translate(spot[who], y - 2 - hop); if (who === "zip") { g.beginPath(); g.rect(6, 3, 20, 29); g.clip(); } if (FACE[who]) FACE[who](cast.mood && cast.mood[who] || "", false); else dots(FOLK[who], 5, 9, 2); g.restore();
    });
  };
  root.drawPhoto = function (canvas, n, now) { root.drawScene(canvas, "photo" + n, info, [], "", now); };

  /* ---- chapter colours. Never yellow or pink: those mean something on the board. ---- */
  root.THEMES = [
    { wall: "#4a5cff", floor: "#0a0918", back: "#141a4a", weave: "plank", motif: "pin", air: "dust" },
    { wall: "#3d93e0", floor: "#08101c", back: "#10304f", weave: "twill", motif: "flag", air: "dust" },
    { wall: "#8f62ff", floor: "#0e0918", back: "#2a1a55", weave: "check", motif: "bloom", air: "petal" },
    { wall: "#55a58c", floor: "#07110f", back: "#12352c", weave: "fray", motif: "thread", air: "fog" },
    { wall: "#d0694a", floor: "#140a0a", back: "#46201a", weave: "quilt", motif: "pin", air: "spark" },
    { wall: "#7a6bff", floor: "#0c0a1c", back: "#26205c", weave: "check", motif: "bloom", air: "spark" },
    { wall: "#22b3ab", floor: "#061314", back: "#0c3a3c", weave: "tile", motif: "drop", air: "drip" },
    { wall: "#7c86a6", floor: "#0b0b14", back: "#1c1f30", weave: "fray", motif: "square", air: "dust" },
    { wall: "#d8833c", floor: "#130c07", back: "#432410", weave: "tile", motif: "gear", air: "steam" },
    { wall: "#8fc1ff", floor: "#080d18", back: "#1b3052", weave: "twill", motif: "tooth", air: "snow" }
  ];
  root.MOTIF = {
    pin: ["..##..", "..##..", "...#..", "...#..", "...#..", "...#.."], flag: ["####..", "#####.", "####..", "#.....", "#.....", "#....."], bloom: [".##.##.", "###.###", ".#####.", "..###..", ".#####.", "###.###", ".##.##."],
    thread: ["##....", "..#...", "...#..", "..#...", ".#....", "..##.."], drop: ["..#..", "..#..", ".###.", "#####", "#####", ".###."], square: ["#.##.#", "......", "#....#", "#....#", "......", "#.##.#"],
    gear: ["..#.#..", ".#####.", "##...##", ".#...#.", "##...##", ".#####.", "..#.#.."], tooth: ["####..", "####..", "..####", "..####", "####..", "####.."]
  };
})(window);
