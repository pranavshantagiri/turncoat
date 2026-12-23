/* Everything on the canvas. Units are board pixels; the context is scaled to fit. */
(function (root) {
  "use strict";
  var S = root.Sim, T = S.TILE, W = S.COLS * T, H = S.ROWS * T;
  var COAT = { a: "#e2a42b", b: "#7a2c63" }, TRIM = { a: "#5c3c05", b: "#f0cfe4" };
  var cvs = document.getElementById("cvs"), ctx = cvs.getContext("2d"), cloth = null, clothOf = null;

  function isWall(ch) { return ch === " " || ch === "#"; }

  function resize() {
    var w = Math.round((cvs.clientWidth || W) * (root.devicePixelRatio || 1));
    if (cvs.width !== w) { cvs.width = w; cvs.height = Math.round(w * H / W); cloth = null; }
  }

  /* The floor never changes within a level, so paint it once. */
  function paintCloth(L) {
    cloth = document.createElement("canvas"); cloth.width = cvs.width; cloth.height = cvs.height; clothOf = L;
    var g = cloth.getContext("2d"), k = cvs.width / W, c, r, i;
    g.scale(k, k); g.fillStyle = "#18352f"; g.fillRect(0, 0, W, H);
    function at(c, r) { return c < 0 || r < 0 || c >= S.COLS || r >= S.ROWS ? " " : L.tiles[r * S.COLS + c]; }
    for (r = 0; r < S.ROWS; r++) for (c = 0; c < S.COLS; c++) if (!isWall(at(c, r))) {
      g.fillStyle = "#0f231f"; g.fillRect(c * T - 1, r * T + 3, T + 5, T + 3);
    }
    for (r = 0; r < S.ROWS; r++) for (c = 0; c < S.COLS; c++) {
      var ch = at(c, r), x = c * T, y = r * T;
      if (isWall(ch)) continue;
      g.fillStyle = ch === "S" || ch === "C" || ch === "E" ? "#b9cdb8" : "#e6dcc6";
      g.fillRect(x, y, T + 0.5, T + 0.5);
      g.fillStyle = "rgba(70,55,25,.07)";
      for (i = 0; i < T; i += 4) { g.fillRect(x + i, y, 1, T); g.fillRect(x, y + i, T, 1); }
    }
    g.strokeStyle = "#8d7f62"; g.lineWidth = 1.2; g.setLineDash([4, 4]); g.beginPath();
    for (r = 0; r < S.ROWS; r++) for (c = 0; c < S.COLS; c++) {
      if (isWall(at(c, r))) continue;
      var X = c * T, Y = r * T;
      if (isWall(at(c, r - 1))) { g.moveTo(X, Y + 2.5); g.lineTo(X + T, Y + 2.5); }
      if (isWall(at(c, r + 1))) { g.moveTo(X, Y + T - 2.5); g.lineTo(X + T, Y + T - 2.5); }
      if (isWall(at(c - 1, r))) { g.moveTo(X + 2.5, Y); g.lineTo(X + 2.5, Y + T); }
      if (isWall(at(c + 1, r))) { g.moveTo(X + T - 2.5, Y); g.lineTo(X + T - 2.5, Y + T); }
    }
    g.stroke();
  }

  function dot(x, y, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }

  /* Mustard has four holes, plum has two, steel has a cross: readable without colour. */
  function button(k, x, y, safe) {
    if (k === "x") {
      dot(x, y, 7.5, "#1b1a17"); ctx.strokeStyle = "#dfe5e6"; ctx.lineWidth = 1.8; ctx.beginPath();
      ctx.moveTo(x - 3, y - 3); ctx.lineTo(x + 3, y + 3); ctx.moveTo(x + 3, y - 3); ctx.lineTo(x - 3, y + 3); ctx.stroke();
      return;
    }
    ctx.globalAlpha = safe ? 0.45 : 1;
    dot(x, y, 7.5, "#1b1a17"); dot(x, y, 6.4, COAT[k]);
    if (k === "a") { dot(x - 2, y - 2, 1.1, TRIM.a); dot(x + 2, y - 2, 1.1, TRIM.a); dot(x - 2, y + 2, 1.1, TRIM.a); dot(x + 2, y + 2, 1.1, TRIM.a); }
    else { dot(x - 2.2, y, 1.3, TRIM.b); dot(x + 2.2, y, 1.3, TRIM.b); }
    ctx.globalAlpha = 1;
  }

  function spool(x, y) {
    ctx.fillStyle = "#1b1a17"; ctx.fillRect(x - 6, y - 7, 12, 14);
    ctx.fillStyle = "#c9352b"; ctx.fillRect(x - 4, y - 4, 8, 8);
    ctx.fillStyle = "#e9c9a0"; ctx.fillRect(x - 5, y - 6, 10, 2.5); ctx.fillRect(x - 5, y + 3.5, 10, 2.5);
  }

  function patch(s) {
    var h = S.HALF, squash = s.cool > S.FLIP_COOLDOWN - 6 ? Math.abs(s.cool - (S.FLIP_COOLDOWN - 3)) / 3 : 1;
    if (s.dead) squash = s.dead / S.DEATH_TICKS;
    ctx.save(); ctx.translate(s.x, s.y); ctx.scale(Math.max(squash, 0.08), s.dead ? squash : 1);
    ctx.fillStyle = "#1b1a17"; ctx.fillRect(-h - 1, -h - 1, h * 2 + 2, h * 2 + 2);
    ctx.fillStyle = s.dead ? "#c9352b" : COAT[s.color]; ctx.fillRect(-h + 0.5, -h + 0.5, h * 2 - 1, h * 2 - 1);
    ctx.strokeStyle = TRIM[s.color]; ctx.lineWidth = 1.2; ctx.setLineDash([2.6, 1.8]); ctx.strokeRect(-h + 3, -h + 3, h * 2 - 6, h * 2 - 6);
    ctx.restore();
  }

  function draw(s) {
    var L = s.L; resize();
    if (!cloth || clothOf !== L) paintCloth(L);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(cloth, 0, 0);
    ctx.scale(cvs.width / W, cvs.width / W);
    var ready = S.count(s.got) === L.threads.length;
    L.tiles.forEach(function (ch, i) {
      var x = (i % S.COLS) * T, y = Math.floor(i / S.COLS) * T;
      if (ch === "a" || ch === "b") {
        ctx.globalAlpha = ch === s.color ? 0.3 : 1;
        ctx.fillStyle = COAT[ch]; ctx.fillRect(x, y, T, T);
        ctx.fillStyle = TRIM[ch];
        if (ch === "a") { ctx.fillRect(x + 6, y + 5, 2, 14); ctx.fillRect(x + 16, y + 5, 2, 14); } else ctx.fillRect(x + 11, y + 5, 2, 14);
        ctx.globalAlpha = 1;
      } else if (ch === "E" && ready) { ctx.fillStyle = "#86b98a"; ctx.fillRect(x, y, T, T); }
    });
    L.checks.forEach(function (c, i) {
      ctx.strokeStyle = i === s.check ? "#c9352b" : "#6e8a70"; ctx.lineWidth = 2; ctx.strokeRect(c.x - 6, c.y - 6, 12, 12);
    });
    L.threads.forEach(function (o, i) { if (!(s.got & (1 << i))) spool(o.x, o.y); });
    S.positions(L, s.t).forEach(function (p, i) { var k = L.foes[i].k; button(k, p[0], p[1], k === s.color); });
    patch(s);
  }
  root.draw = draw;
})(window);
