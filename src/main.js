/* Controls, sound, menus and saving. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "turncoat.v3", STEP = 1000 / 60, LOOKS = ["midnight", "arcade", "pocket"];
  var OTHER = "https://pranavshantagiri.github.io/worlds-hardest-game-my-edition/";
  var save = load(), run = null, index = 0, playing = false, back = null, last = 0, acc = 0, flip = false, ac = null;
  var held = {}, taps = {}, stick = { x: 0, y: 0 }, gp = { x: 0, y: 0, was: {}, on: false };
  var picked = 0, menuDir = "", menuWait = 0, mustRest = false, deafUntil = 0, beatOf = 0;
  var set = LEVELS, scene = null, said = {}, sayFor = 0, sceneLast = 0;

  /* Keep only what makes sense, so a damaged save can't break the menus. */
  function load() {
    var s = null, out = { best: {}, open: 1, story: 0, mute: false, look: LOOKS[0] };
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!s || typeof s !== "object") return out;
    LEVELS.forEach(function (d, i) {
      var t = s.best && s.best[d.name];
      if (typeof t === "number" && t > 0 && isFinite(t)) { out.best[d.name] = t; out.open = Math.max(out.open, Math.min(i + 2, LEVELS.length)); }
    });
    STORY.forEach(function (d) { var t = s.best && s.best[d.name]; if (typeof t === "number" && t > 0 && isFinite(t)) out.best[d.name] = t; });
    if (s.story >= 0) out.story = Math.min(Math.floor(s.story), STORY.length);
    if (s.open >= 1) out.open = Math.max(out.open, Math.min(Math.floor(s.open), LEVELS.length));
    out.mute = s.mute === true;
    if (LOOKS.indexOf(s.look) >= 0) out.look = s.look;
    return out;
  }
  function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }

  /* ---- sound ---- */
  function tone(from, to, len, type, vol, wait) {
    if (save.mute) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (wait || 0);
      o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len);
    } catch (e) {}
  }
  var SOUND = {
    flip: function () { var up = run.color === "a"; tone(up ? 392 : 523, up ? 523 : 392, 0.07, "square", 0.05); },
    unlock: function () { [330, 440, 660].forEach(function (f, i) { tone(f, f, 0.08, "square", 0.05, 0.1 + i * 0.06); }); },
    dye: function () { tone(300, 700, 0.12, "sine", 0.09); },
    tick: function () { tone(1200, 1200, 0.025, "square", 0.025); },
    swap: function () { tone(240, 240, 0.05, "square", 0.045); },
    noflip: function () { tone(120, 110, 0.06, "square", 0.05); },
    pellet: function () { tone(523, 523, 0.05, "square", 0.05); tone(784, 784, 0.08, "square", 0.05, 0.05); },
    check: function () { tone(440, 440, 0.07, "square", 0.05); tone(660, 660, 0.12, "square", 0.05, 0.07); },
    death: function () { tone(420, 60, 0.32, "square", 0.06); },
    done: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, f, 0.12, "square", 0.05, i * 0.09); }); },
    move: function () { tone(330, 330, 0.03, "square", 0.03); }
  };

  /* ---- menus. Stick or arrows to pick, A or Start to choose, B or C to go back ---- */
  function menu(title, text, items, opt) {
    opt = opt || {}; playing = false; back = opt.back || null;
    mustRest = true; // a direction held since before the menu opened does nothing until let go
    deafUntil = opt.pause ? performance.now() + 400 : 0;
    $("menu").hidden = false; $("console").classList.remove("on"); $("menu").className = opt.small ? "small" : "";
    $("m-title").textContent = title; $("m-text").innerHTML = text; // text is always written in this file
    var box = $("m-items"); box.innerHTML = ""; box.className = opt.two ? "two" : "";
    items.forEach(function (it) {
      var b = document.createElement(it.href ? "a" : "button");
      if (it.href) b.href = it.href; else { b.type = "button"; b.onclick = function () { if (it.go) it.go(); }; }
      if (!it.go && !it.href) b.setAttribute("aria-disabled", "true");
      b.appendChild(document.createTextNode(it.label));
      if (it.note) { var e = document.createElement("em"); e.textContent = it.note; if (it.fast) e.className = "fast"; b.appendChild(e); }
      b.onpointerenter = function () { pick(b); };
      b.onfocus = function () { picked = Array.prototype.indexOf.call(box.children, b); };
      box.appendChild(b);
    });
    pick(box.children[opt.at || 0]);
  }
  function pick(el) { el.focus({ preventScroll: true }); }
  function nextLevel() { var n = 0; while (n < LEVELS.length - 1 && save.best[LEVELS[n].name]) n++; return n; }
  function home(at) {
    var told = Math.min(save.story, STORY.length - 1);
    menu("Turncoat", "<p>Match a button's colour and it can't touch you.</p>", [
      { label: "Story", note: save.story >= STORY.length ? "finished" : save.story ? "chapter " + (told + 1) : "start here", go: function () { if (save.story) chapters(); else tell(0); } },
      { label: "Arcade", note: LEVELS.filter(function (d) { return save.best[d.name]; }).length + "/" + LEVELS.length, go: levels },
      { label: "How to play", go: help },
      { label: "Look", note: save.look, go: function () { save.look = LOOKS[(LOOKS.indexOf(save.look) + 1) % LOOKS.length]; store(); applyLook(); home(3); } },
      { label: "Sound", note: save.mute ? "off" : "on", go: function () { save.mute = !save.mute; store(); home(4); } },
      { label: "Where it came from", go: about }], { at: typeof at === "number" ? at : 0 });
  }
  function levels(from) { list("Arcade", LEVELS, save.open, nextLevel(), function (i) { begin(LEVELS, i); }, from); }
  function chapters(from) { list("Story", STORY, save.story + 1, Math.min(save.story, STORY.length - 1), tell, from); }
  function list(title, all, open, at, go, from) {
    menu(title, "", all.map(function (d, i) {
      var best = save.best[d.name];
      return { label: (i + 1) + " " + d.name, note: best ? best.toFixed(1) : i < open ? "" : "locked", fast: best && best <= d.par, go: i < open ? function () { go(i); } : null };
    }), { small: true, two: true, at: at, back: typeof from === "function" ? from : home });
  }

  /* ---- talking ---- */
  var NAMES = { patch: "Patch", brass: "Sgt. Brass", rose: "Mme. Rose", zip: "The Zip" }, PITCH = { patch: 520, brass: 180, rose: 640, zip: 95 };
  var line = "", typed = 0, speaker = "", typeWait = 0;
  function say(who, text) {
    speaker = who; line = text; typed = 0; typeWait = 0;
    $("talk").hidden = false; $("t-who").textContent = NAMES[who]; $("t-line").textContent = ""; drawFace($("t-face"), who);
  }
  function hush() { $("talk").hidden = true; line = ""; sayFor = 0; }
  function typeOn(ticks) {
    if (typed >= line.length || (typeWait += ticks) < 2) return;
    typed = Math.min(line.length, typed + Math.floor(typeWait / 2)); typeWait %= 2; $("t-line").textContent = line.slice(0, typed);
    if (typed % 3 === 0 && line[typed - 1] !== " ") tone(PITCH[speaker], PITCH[speaker] * 0.9, 0.03, speaker === "zip" ? "sawtooth" : "square", 0.02);
  }
  /* A scene is a list of [who, text]. A finishes the line, then moves on. B, C or Start skips. */
  function play(lines, then) {
    playing = false; $("menu").hidden = true; $("console").classList.remove("on"); $("talk").className = "scene";
    scene = { lines: lines, at: 0, then: then }; if (document.activeElement) document.activeElement.blur(); say(lines[0][0], lines[0][1]);
  }
  function nextLine() {
    if (typed < line.length) { typed = line.length; $("t-line").textContent = line; return; }
    if (++scene.at < scene.lines.length) say(scene.lines[scene.at][0], scene.lines[scene.at][1]); else endScene();
  }
  function endScene() { var then = scene.then; scene = null; hush(); then(); }
  function tell(i) { play(STORY[i].scene, function () { begin(STORY, i); }); }

  /* Lines spoken during a level, once each, on whichever half of the screen the player isn't in. */
  function chatter() {
    var c = Math.floor(run.x / Sim.TILE), r = Math.floor(run.y / Sim.TILE), low = run.y - Math.max(0, Math.min(run.L.rows * Sim.TILE - 336, run.y - 168)) > 150;
    lines().forEach(function (q, i) {
      if (said[i] || c < q[0] || r < q[1] || c >= q[0] + q[2] || r >= q[1] + q[3]) return;
      said[i] = true; $("talk").className = low ? "top" : ""; say(q[4], q[5]); sayFor = 150 + q[5].length * 4;
    });
    if (sayFor > 0) { $("talk").className = low ? "top" : ""; if (--sayFor === 0) hush(); }
  }
  function lines() { return set[index].says || []; }
  function help() {
    menu("How to play", "<p>Buttons that match your colour turn hollow and can't hurt you. The other colour kills. Steel always kills.</p>" +
      "<p>Eat every pellet, then reach the chequered exit. Gates and coloured pellets need their own colour. Dye floor changes yours. Locks open when you've eaten every pellet nearby.</p>" +
      "<p>Move: stick, arrows or WASD<br>Turn: A or Space<br>Retry: B or R<br>Pause: Start or Esc</p>", [{ label: "Back", go: home }], { small: true, back: home });
  }
  function about() {
    menu("Where it came from", "<p>Turncoat grew out of my World's Hardest Game. The bones are the same: a square, a maze, patrols that never change their pattern, things to collect, checkpoints and a death count.</p>" +
      "<p>There, the only answer to a patrol is to wait for a gap. I wanted a second answer, so here you can turn and walk straight through. Dodging alone won't finish it.</p>",
      [{ label: "Play World's Hardest Game", href: OTHER }, { label: "Back", go: home }], { small: true, back: home });
  }
  function pause() {
    if (playing) paused();
  }
  function paused() {
    var d = set[index], pick = set === STORY ? chapters : levels;
    menu("Paused", "<p>" + (index + 1) + ". " + d.name + ", target " + d.par + "s</p>", [
      { label: "Resume", go: resume }, { label: "Restart level", go: function () { begin(set, index); } },
      { label: set === STORY ? "Chapters" : "Levels", go: function () { pick(paused); } }, { label: "Main menu", go: home }], { small: true, back: resume });
  }
  function finish() {
    var sec = run.t / 60, d = set[index], all = set, i = index, old = save.best[d.name], more = i < all.length - 1, story = all === STORY;
    if (!old || sec < old) save.best[d.name] = sec;
    if (story) save.story = Math.max(save.story, i + 1); else save.open = Math.max(save.open, Math.min(i + 2, LEVELS.length));
    store(); hush();
    var text = "<p>" + sec.toFixed(1) + "s, " + run.deaths + (run.deaths === 1 ? " death" : " deaths") + "</p><p>" +
      (sec <= d.par ? "Beat the " + d.par + "s target" : "Target " + d.par + "s") + (old && sec < old ? ". New best" : "") + "</p>";
    var again = { label: "Play again", go: function () { begin(all, i); } }, pick = { label: story ? "Chapters" : "Levels", go: story ? chapters : levels };
    function results() {
      menu(more ? "Level clear" : story ? "The end" : "You beat it", text,
        more ? [{ label: story ? "Next chapter" : "Next level", go: function () { if (story) tell(i + 1); else begin(all, i + 1); } }, again, pick]
          : story ? [{ label: "Arcade", go: levels }, pick, again] : [pick, again], { small: true, back: pick.go, pause: true });
    }
    if (d.end) { deafUntil = performance.now() + 400; play(d.end, results); } else results();
  }
  function applyLook() { document.body.dataset.look = save.look; setLook(save.look); }

  /* ---- playing ---- */
  function begin(all, i) {
    var d = all[i]; set = all; index = i; run = Sim.create(Sim.compile(d)); said = {}; hush();
    beatOf = d.foes.reduce(function (n, f) { return f.beat || n; }, 0); $("hint").textContent = d.hint || ""; resume();
  }
  /* B restarts a small level. In a big one it goes back to the last checkpoint and counts as a death. */
  function retry() {
    if (run.L.cols <= Sim.COLS && run.L.rows <= Sim.ROWS || run.check < 0) begin(set, index);
    else if (!run.dead) { run.dead = Sim.DEATH_TICKS; run.deaths++; SOUND.death(); }
  }
  function resume() {
    $("menu").hidden = true; $("console").classList.add("on"); if (document.activeElement) document.activeElement.blur();
    flip = false; last = 0; acc = 0; playing = true; hud();
  }
  function hud() {
    var b = save.best[set[index].name];
    $("h-level").textContent = index + 1; $("h-pellets").textContent = Sim.count(run.got) + "/" + run.L.pellets.length;
    $("h-deaths").textContent = run.deaths; $("h-time").textContent = (run.t / 60).toFixed(1); $("h-best").textContent = b ? b.toFixed(1) : "--";
  }
  function clamp(n) { return Math.max(-1, Math.min(1, n)); }
  /* Two keys can hold the same way, and a tap shorter than a frame still counts. */
  function on(d) { for (var c in DIR) if (DIR[c] === d && (held[c] || taps[c])) return 1; return 0; }
  function aim() {
    return { x: clamp(on("right") - on("left") + stick.x + gp.x), y: clamp(on("down") - on("up") + stick.y + gp.y) };
  }
  function frame(now) {
    requestAnimationFrame(frame);
    pollGamepad();
    var a = aim();
    if (!stickHeld) { $("cap").style.setProperty("--x", a.x && a.y ? a.x * 0.72 : a.x); $("cap").style.setProperty("--y", a.x && a.y ? a.y * 0.72 : a.y); }
    if (scene) { typeOn(sceneLast ? Math.min(6, (now - sceneLast) / STEP) : 0); sceneLast = now; taps = {}; return; }
    sceneLast = 0;
    if (!playing) { taps = {}; steerMenu(a, now); return; }
    acc += last ? Math.min(now - last, 100) : 0; last = now;
    if (acc >= STEP) taps = {};
    while (acc >= STEP) {
      acc -= STEP;
      var ev = Sim.step(run, { ax: a.x, ay: a.y, flip: flip }); flip = false;
      ev.forEach(function (e) { if (SOUND[e]) SOUND[e](); });
      if (ev.indexOf("death") >= 0) buzz(60);
      if (beatOf) { var u = run.t % beatOf; if (u === 0) SOUND.swap(); else if (u === beatOf - Sim.HOLLOW || u === beatOf - Sim.HOLLOW / 2) SOUND.tick(); }
      chatter(); typeOn(1);
      if (run.done) { draw(run); hud(); finish(); return; }
    }
    draw(run, a.x || a.y ? [Math.sign(a.x), Math.sign(a.y)] : null); hud();
  }

  /* ---- controls ---- */
  function steerMenu(a, now) {
    var d = Math.abs(a.y) > 0.5 ? (a.y < 0 ? "up" : "down") : Math.abs(a.x) > 0.5 ? (a.x < 0 ? "left" : "right") : "";
    if (!d) { menuDir = ""; mustRest = false; return; }
    if (mustRest) return;
    if (d === menuDir && now < menuWait) return;
    menuWait = now + (d === menuDir ? 140 : 380); menuDir = d;
    var box = $("m-items"), all = Array.prototype.slice.call(box.children), at = picked;
    var wide = getComputedStyle(box).gridTemplateColumns.split(" ").length, to = at + { up: -wide, down: wide, left: wide > 1 ? -1 : 0, right: wide > 1 ? 1 : 0 }[d];
    if (wide === 1) to = (to + all.length) % all.length;
    if (all[to] && to !== at) { pick(all[to]); SOUND.move(); }
  }
  function choose() { ($("m-items").children[picked] || $("m-items").firstChild).click(); }
  function buzz(ms) { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }
  function press(k) {
    if (!playing && performance.now() < deafUntil) return; // so a last-moment turn doesn't skip the results
    if (scene) { if (k === "a") nextLine(); else endScene(); return; }
    if (k === "a") { if (playing) flip = true; else choose(); }
    else if (k === "b") { if (playing) retry(); else if (back) back(); }
    else if (k === "c") { if (playing) pause(); else if (back) back(); }
    else if (playing) pause(); else choose();
  }
  var BUTTON = { a: $("b-a"), b: $("b-b"), c: $("b-c"), start: $("b-start") };
  function down(k) { BUTTON[k].classList.add("down"); press(k); }
  function up(k) { BUTTON[k].classList.remove("down"); }
  Object.keys(BUTTON).forEach(function (k) {
    var b = BUTTON[k];
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} buzz(12); down(k); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) { b.addEventListener(n, function () { up(k); }); });
    b.addEventListener("click", function (e) { if (e.detail === 0) press(k); }); // screen readers and Enter
    b.tabIndex = -1;
  });

  var DIR = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down" };
  var KEYS = { Space: "a", KeyJ: "a", KeyR: "b", KeyK: "b", KeyL: "c", Escape: "c", KeyP: "start", Enter: "start" };
  addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (DIR[e.code]) { if (!e.repeat) { held[e.code] = taps[e.code] = true; mustRest = false; menuDir = ""; } e.preventDefault(); }
    else if (KEYS[e.code]) { e.preventDefault(); if (!e.repeat) down(KEYS[e.code]); }
  });
  addEventListener("keyup", function (e) {
    if (DIR[e.code]) held[e.code] = false;
    else if (KEYS[e.code]) { e.preventDefault(); up(KEYS[e.code]); }
  });
  function rest() { held = {}; taps = {}; pause(); Object.keys(BUTTON).forEach(up); }
  addEventListener("blur", rest);
  document.addEventListener("visibilitychange", function () { if (document.hidden) rest(); });
  addEventListener("mousedown", function (e) { if (!e.target.closest("button,a")) e.preventDefault(); }); // keep the menu highlight
  addEventListener("contextmenu", function (e) { if (e.target.closest("#stick,.key,.pill")) e.preventDefault(); });

  /* A round stick made square, so a full diagonal is as fast as two keys. Near-straight pushes snap straight. */
  function shape(x, y) {
    var d = Math.hypot(x, y); if (d < 0.22) return { x: 0, y: 0 };
    var big = Math.max(Math.abs(x), Math.abs(y)), power = Math.min(1, d / 0.7) / big; x *= power; y *= power;
    if (Math.abs(x) < 0.38 * Math.abs(y)) x = 0; else if (Math.abs(y) < 0.38 * Math.abs(x)) y = 0;
    return { x: x, y: y };
  }
  var base = $("stick"), stickHeld = false, finger = null;
  function drag(e) {
    var r = base.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (r.width * 0.3), y = (e.clientY - r.top - r.height / 2) / (r.height * 0.3);
    var d = Math.max(1, Math.hypot(x, y)); x /= d; y /= d; stick = shape(x, y);
    $("cap").style.setProperty("--x", x); $("cap").style.setProperty("--y", y);
  }
  base.addEventListener("pointerdown", function (e) { e.preventDefault(); if (stickHeld) return; stickHeld = true; finger = e.pointerId; base.classList.add("held"); try { base.setPointerCapture(e.pointerId); } catch (x) {} drag(e); });
  base.addEventListener("pointermove", function (e) { if (stickHeld && e.pointerId === finger) drag(e); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) {
    base.addEventListener(n, function (e) { if (e.pointerId !== finger) return; finger = null; stickHeld = false; base.classList.remove("held"); stick = { x: 0, y: 0 }; });
  });

  /* A real controller works too. */
  function pollGamepad() {
    var pads = navigator.getGamepads ? Array.prototype.filter.call(navigator.getGamepads(), function (p) { return p && p.connected !== false; }) : [];
    if (!pads.length && !gp.on) return;
    var x = 0, y = 0, now = {};
    pads.forEach(function (p) {
      var hit = function (i) { return p.buttons[i] && p.buttons[i].pressed; }, s = shape(p.axes[0] || 0, p.axes[1] || 0);
      x += s.x + (hit(15) ? 1 : 0) - (hit(14) ? 1 : 0); y += s.y + (hit(13) ? 1 : 0) - (hit(12) ? 1 : 0);
      if (hit(0)) now.a = true; if (hit(1)) now.b = true; if (hit(2) || hit(3)) now.c = true; if (hit(9)) now.start = true;
    });
    gp.x = clamp(x); gp.y = clamp(y);
    Object.keys(BUTTON).forEach(function (k) { if (now[k] && !gp.was[k]) down(k); else if (!now[k] && gp.was[k]) up(k); });
    gp.was = now;
    if (gp.on && !pads.length) pause(); // unplugged mid-run
    gp.on = pads.length > 0;
  }

  applyLook(); home(); requestAnimationFrame(frame);
})();
