/* Input, sound, menus and saving. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "whg-my-edition.v1", STEP = 1000 / 60;
  var save = load(), run = null, index = 0, playing = false, last = 0, acc = 0, flipAsked = false;
  var touch = matchMedia("(pointer:coarse)").matches;
  var held = {}, pad = {}, ac = null;

  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.best) return s; } catch (e) {}
    return { best: {}, open: 1, mute: false };
  }
  function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }

  function tone(from, to, len, type, vol) {
    if (save.mute) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len);
    } catch (e) {}
  }
  var SOUND = {
    flip: function () { tone(run.color === "a" ? 330 : 440, run.color === "a" ? 440 : 330, 0.07, "triangle", 0.16); },
    thread: function () { tone(660, 990, 0.12, "triangle", 0.16); },
    check: function () { tone(440, 660, 0.18, "sine", 0.16); },
    death: function () { tone(210, 55, 0.24, "sawtooth", 0.1); },
    done: function () { tone(440, 1320, 0.4, "triangle", 0.18); }
  };

  /* ---- menus ---- */
  function panel(title, text, actions, levels) {
    playing = false; document.querySelector("main").className = "menu";
    $("panel").hidden = false; $("b-pause").hidden = true;
    $("p-title").textContent = title; $("p-text").textContent = text;
    $("p-actions").innerHTML = ""; $("p-levels").innerHTML = "";
    actions.forEach(function (a) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = a[0]; b.onclick = a[1];
      $("p-actions").appendChild(b);
    });
    if (levels) LEVELS.forEach(function (d, i) {
      var li = document.createElement("li"), b = document.createElement("button"), best = save.best[i];
      var n = document.createElement("span"), v = document.createElement("span");
      n.textContent = (i + 1) + ". " + d.name; v.textContent = best ? best.toFixed(1) + "s" : "";
      if (best && best <= d.par) { v.className = "par"; v.title = "Under the " + d.par + "s target"; }
      b.type = "button"; b.disabled = i >= save.open; b.append(n, v); b.onclick = function () { begin(i); };
      li.appendChild(b); $("p-levels").appendChild(li);
    });
    $("p-actions").firstChild.focus({ preventScroll: true });
  }
  function title() {
    var next = 0; while (next < LEVELS.length - 1 && save.best[next]) next++;
    panel("World's Hardest Game (My Edition)", "Wear a button's colour and it can't touch you. Collect every spool of thread, then reach the green cloth. " +
      (touch ? "Move with the left pad, turn your coat with the Turn button." : "Move with arrows or WASD, turn your coat with Space."),
      [[next || save.best[0] ? "Continue" : "Start", function () { begin(next); }]], true);
  }
  function pause() {
    if (playing) panel("Paused", LEVELS[index].name + ", target " + LEVELS[index].par + "s",
      [["Resume", resume], ["Restart level", function () { begin(index); }], ["All levels", title]]);
  }
  function finish() {
    var sec = run.t / 60, d = LEVELS[index], old = save.best[index], more = index < LEVELS.length - 1;
    if (!old || sec < old) save.best[index] = sec;
    save.open = Math.max(save.open, Math.min(index + 2, LEVELS.length)); store();
    var text = sec.toFixed(1) + "s with " + run.deaths + (run.deaths === 1 ? " snag. " : " snags. ") +
      (sec <= d.par ? "Under the " + d.par + "s target." : "Target is " + d.par + "s.") + (old && sec < old ? " New best." : "");
    var again = ["Play again", function () { begin(index); }], all = ["All levels", title];
    panel(more ? d.name + " done" : "All sewn up", text,
      more ? [["Next level", function () { begin(index + 1); }], again, all] : [all, again]);
  }

  /* ---- running ---- */
  function begin(i) { index = i; run = Sim.create(Sim.compile(LEVELS[i])); $("hint").textContent = touch ? LEVELS[i].hint.replace("Space turns", "The Turn button turns") : LEVELS[i].hint; resume(); }
  function resume() {
    $("panel").hidden = true; $("b-pause").hidden = false; document.querySelector("main").className = "";
    if (document.activeElement) document.activeElement.blur();
    held = {}; pad = {}; flipAsked = false; last = 0; acc = 0; playing = true; hud();
  }
  function hud() {
    $("h-name").textContent = (index + 1) + ". " + LEVELS[index].name;
    $("h-threads").textContent = Sim.count(run.got) + "/" + run.L.threads.length;
    $("h-deaths").textContent = run.deaths; $("h-time").textContent = (run.t / 60).toFixed(1);
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (!playing) return;
    acc += last ? Math.min(now - last, 100) : 0; last = now;
    while (acc >= STEP && playing) {
      acc -= STEP;
      var ev = Sim.step(run, { left: held.left || pad.left, right: held.right || pad.right, up: held.up || pad.up, down: held.down || pad.down, flip: flipAsked });
      // a press during the cooldown waits for it, so quick double turns aren't lost
      if (ev.indexOf("noflip") < 0 || run.cool === 0) flipAsked = false;
      ev.forEach(function (e) { if (SOUND[e]) SOUND[e](); });
      if (run.done) { draw(run); hud(); finish(); return; }
    }
    draw(run); hud();
  }

  /* ---- input ---- */
  var CODES = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down" };
  addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === "Escape" || e.code === "KeyP") { if (playing) pause(); else if (run && $("p-title").textContent === "Paused") resume(); return; }
    if (!playing) return;
    if (CODES[e.code]) { held[CODES[e.code]] = true; e.preventDefault(); }
    else if (e.code === "Space") { if (!e.repeat) flipAsked = true; e.preventDefault(); }
    else if (e.code === "KeyR" && !e.repeat) begin(index);
  });
  addEventListener("keyup", function (e) {
    if (CODES[e.code]) held[CODES[e.code]] = false;
    if (playing && e.code === "Space") e.preventDefault();
  });
  addEventListener("blur", pause);
  document.addEventListener("visibilitychange", function () { if (document.hidden) pause(); });

  var stick = $("pad"), knob = stick.firstElementChild;
  function steer(e) {
    var b = stick.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2;
    var d = Math.hypot(x, y), m = Math.min(d, 48) / (d || 1), on = d > 12;
    pad = { left: on && x < -d * 0.38, right: on && x > d * 0.38, up: on && y < -d * 0.38, down: on && y > d * 0.38 };
    knob.style.transform = "translate(" + x * m + "px," + y * m + "px)";
  }
  function letGo() { pad = {}; knob.style.transform = ""; }
  stick.addEventListener("pointerdown", function (e) { e.preventDefault(); stick.setPointerCapture(e.pointerId); steer(e); });
  stick.addEventListener("pointermove", function (e) { if (stick.hasPointerCapture(e.pointerId)) steer(e); });
  stick.addEventListener("pointerup", letGo); stick.addEventListener("pointercancel", letGo);
  $("b-flip").addEventListener("pointerdown", function (e) { e.preventDefault(); flipAsked = true; });

  function muteLabel() { $("b-mute").textContent = save.mute ? "Sound off" : "Sound on"; $("b-mute").setAttribute("aria-pressed", save.mute); }
  $("b-mute").onclick = function () { save.mute = !save.mute; store(); muteLabel(); this.blur(); };
  $("b-pause").onclick = pause;

  muteLabel(); title(); requestAnimationFrame(frame);
})();
