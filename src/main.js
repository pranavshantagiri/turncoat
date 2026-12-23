/* Controls, sound, menus and saving. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "turncoat.v3", STEP = 1000 / 60, LOOKS = ["midnight", "arcade", "pocket", "snow"];
  var OTHER = "https://pranavshantagiri.github.io/worlds-hardest-game-my-edition/";
  var save = load(), run = null, index = 0, playing = false, back = null, last = 0, acc = 0, flip = false, pin = false, ac = null;
  var held = {}, taps = {}, stick = { x: 0, y: 0 }, gp = { x: 0, y: 0, was: {}, on: false };
  var picked = 0, menuDir = "", menuWait = 0, mustRest = false, deafUntil = 0, beatOf = 0;
  var set = LEVELS, scene = null, said = {}, sayFor = 0;

  /* Keep only what makes sense, so a damaged save can't break the menus. */
  function load() {
    var s = null, out = { v: 4, best: {}, open: 1, story: 0, gold: {}, choice: {}, outfit: "", mute: false, look: LOOKS[0] };
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!s || typeof s !== "object") return out;
    LEVELS.forEach(function (d, i) {
      var t = s.best && s.best[d.name];
      if (typeof t === "number" && t > 0 && isFinite(t)) { out.best[d.name] = t; out.open = Math.max(out.open, Math.min(i + 2, LEVELS.length)); }
    });
    STORY.forEach(function (d) { var t = s.best && s.best[d.name]; if (typeof t === "number" && t > 0 && isFinite(t)) out.best[d.name] = t; });
    // before version 4 the story had fewer chapters, so count the ones really finished
    if (s.v !== 4) while (out.story < STORY.length && out.best[STORY[out.story].name]) out.story++;
    else if (s.story >= 0) out.story = Math.min(Math.floor(s.story), STORY.length);
    STORY.forEach(function (d) { if (s.gold && s.gold[d.name] === true) out.gold[d.name] = true; });
    if (s.choice && typeof s.choice === "object") Object.keys(s.choice).forEach(function (k) { if (s.choice[k] >= 0 && s.choice[k] < 9) out.choice[k] = s.choice[k]; });
    if (typeof s.outfit === "string") out.outfit = s.outfit;
    if (s.open >= 1) out.open = Math.max(out.open, Math.min(Math.floor(s.open), LEVELS.length));
    out.mute = s.mute === true;
    if (LOOKS.indexOf(s.look) >= 0) out.look = s.look;
    return out;
  }
  function goldCount() { return STORY.filter(function (d) { return save.gold[d.name]; }).length; }
  function told() { return save.story >= STORY.length; }
  /* What the story pays out. Buttons are the ten gold ones. */
  var OUTFITS = [
    { id: "", name: "just Patch", has: function () { return true; } },
    { id: "flower", name: "Rose's flower", how: "3 gold buttons", has: function () { return goldCount() >= 3; } },
    { id: "cap", name: "Brass's cap", how: "6 gold buttons", has: function () { return goldCount() >= 6; } },
    { id: "scarf", name: "zip scarf", how: "finish the story", has: told },
    { id: "golden", name: "gold thread", how: "all 10 gold buttons", has: function () { return goldCount() >= STORY.length; } }];
  function looks() { return LOOKS.filter(function (l) { return l !== "snow" || told(); }); }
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
    needle: function () { tone(1400, 2100, 0.09, "triangle", 0.09); },
    stitch: function () { tone(300, 1500, 0.16, "sawtooth", 0.035); },
    sewn: function () { [392, 494, 587].forEach(function (f, i) { tone(f, f, 0.07, "triangle", 0.1, i * 0.05); }); },
    gold: function () { [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, f, 0.1, "triangle", 0.09, i * 0.07); }); },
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
      if (it.note) { var e = document.createElement("em"); e.textContent = it.note; if (it.fast) e.className = "fast"; if (it.gold) e.className = "gold"; b.appendChild(e); }
      b.onpointerenter = function () { pick(b); };
      b.onfocus = function () { picked = Array.prototype.indexOf.call(box.children, b); };
      box.appendChild(b);
    });
    pick(box.children[opt.at || 0]);
  }
  function pick(el) { picked = Array.prototype.indexOf.call($("m-items").children, el); el.focus({ preventScroll: true }); }
  function nextLevel() { var n = 0; while (n < LEVELS.length - 1 && save.best[LEVELS[n].name]) n++; return n; }
  function home(at) {
    var next = Math.min(save.story, STORY.length - 1);
    menu("Turncoat", "<p>Match a button's colour and it can't touch you.</p>", [
      { label: "Story", note: told() ? "finished" : save.story ? "chapter " + (next + 1) : "start here", go: function () { if (save.story) chapters(); else tell(0); } },
      { label: "Arcade", note: LEVELS.filter(function (d) { return save.best[d.name]; }).length + "/" + LEVELS.length, go: levels },
      { label: "The coat", note: goldCount() + "/" + STORY.length, gold: true, go: coat },
      { label: "How to play", go: help },
      { label: "Look", note: save.look, go: function () { var l = looks(); save.look = l[(l.indexOf(save.look) + 1) % l.length]; store(); applyLook(); home(4); } },
      { label: "Sound", note: save.mute ? "off" : "on", go: function () { save.mute = !save.mute; store(); home(5); } },
      { label: "Where it came from", go: about }], { at: typeof at === "number" ? at : 0 });
  }
  function paintCoat(canvas) { drawCoat(canvas, save.story / STORY.length, STORY.map(function (d) { return !!save.gold[d.name]; }), told()); }
  function coat() {
    var now = OUTFITS.filter(function (o) { return o.id === save.outfit; })[0], next = OUTFITS.filter(function (o) { return !o.has(); })[0];
    menu("The coat", '<canvas id="m-coat" role="img" aria-label="The coat so far"></canvas><p>' + save.story + " of " + STORY.length + " seams sewn, " + goldCount() + " of " + STORY.length + " gold buttons</p>" +
      (next ? "<p>Next outfit: " + next.name + ", " + next.how + "</p>" : ""), [
      { label: "Wear", note: now.name, go: function () { var all = OUTFITS.filter(function (o) { return o.has(); }); save.outfit = all[(all.indexOf(now) + 1) % all.length].id; store(); applyLook(); coat(); } },
      { label: "Photographs", note: goldCount() + "/" + STORY.length, gold: true, go: goldCount() ? album : null },
      { label: "Back", go: function () { home(2); } }], { small: true, back: function () { home(2); } });
    paintCoat($("m-coat"));
  }
  /* Look through the photographs again, in order. */
  function album() {
    var all = []; STORY.forEach(function (d, i) { if (save.gold[d.name]) all = all.concat(["@photo" + i], TALE[i].photo); });
    play(all, function () { $("console").classList.remove("on"); coat(); });
  }
  function levels(from) { list("Arcade", LEVELS, save.open, nextLevel(), function (i) { begin(LEVELS, i); }, from); }
  function chapters(from) { list("Story", STORY, save.story + 1, Math.min(save.story, STORY.length - 1), tell, from); }
  function list(title, all, open, at, go, from) {
    menu(title, "", all.map(function (d, i) {
      var best = save.best[d.name];
      return { label: (i + 1) + " " + d.name, gold: save.gold[d.name], note: best ? best.toFixed(best < 100 ? 1 : 0) : i < open ? "" : "locked", fast: best && best <= d.par, go: i < open ? function () { go(i); } : null };
    }), { small: true, two: true, at: at, back: typeof from === "function" ? from : home });
  }

  /* ---- talking ---- */
  var NAMES = { patch: "Patch", brass: "Sgt. Brass", rose: "Mme. Rose", zip: "The Zip", needle: "The Needle", nani: "Nani", tara: "Tara", coat: "", thimble: "Thimble", moth: "Moth", spool: "Old Spool", bead: "Little Bead", pin: "Steel Pin", odd: "Odd Button", fluff: "Fluff", tag: "Care Label" };
  var PITCH = { needle: 880, nani: 330, tara: 700, coat: 260, patch: 520, brass: 180, rose: 640, zip: 95, thimble: 780, moth: 420, spool: 210, bead: 940, pin: 1250, odd: 300, fluff: 360, tag: 600 };
  var line = [], typed = 0, speaker = "", mood = "", typeWait = 0, faceAt = -1, asking = null, chosen = 0, sceneDir = "", sceneWait = 0;

  /* "bead=0": was that the answer given? Nothing asked for means yes. */
  function given(rule) { if (!rule) return true; var p = rule.split("="); return save.choice[p[0]] === +p[1]; }
  /* Lay the whole line out at once, unseen, so words never jump to the next row while it is being typed. */
  function say(who, text, how) {
    var box = $("t-line"), style = "", word = null; speaker = who; mood = how || ""; line = []; typed = 0; typeWait = 0; faceAt = -1;
    $("talk").hidden = false; $("t-who").textContent = NAMES[who]; box.textContent = ""; $("t-face").hidden = who === "coat"; $("talk").dataset.who = who;
    text.split("").forEach(function (ch) {
      if (ch === "*") { style = style ? "" : "shake"; return; }
      if (ch === "_") { style = style ? "" : "sway"; return; }
      if (ch === "|") { line.push(null); return; }
      if (ch === " ") { word = null; box.appendChild(document.createTextNode(" ")); return; }
      if (!word) { word = document.createElement("span"); box.appendChild(word); }
      var e = document.createElement("i"); e.textContent = ch; if (style) { e.className = style; e.style.animationDelay = -(line.length % 9) * 0.09 + "s"; } word.appendChild(e); line.push(e);
    });
  }
  function hush() { $("talk").hidden = true; line = []; sayFor = 0; asking = null; }
  function shown() { return typed >= line.length; }
  function reveal(n) { while (typed < n && typed < line.length) { if (line[typed]) line[typed].classList.add("on"); typed++; } }
  function typeOn(ticks) {
    if (shown() || (typeWait += ticks) < 2) return;
    while (typeWait >= 2 && !shown()) { typeWait -= line[typed] ? 2 : 22; reveal(typed + 1); }
    if (typed % 3 === 0 && line[typed - 1]) tone(PITCH[speaker], PITCH[speaker] * 0.9, 0.03, speaker === "zip" ? "sawtooth" : "square", 0.02);
  }
  function portrait(now) {
    var k = Math.floor(now / 125); if (k === faceAt) return; faceAt = k;
    if (!$("talk").hidden && speaker && speaker !== "coat") drawFace($("t-face"), speaker, mood, !shown() && !!line[typed], now);
  }

  /* A conversation: see tale.js for how lines are written. A finishes the line, then moves on. B, C or Start skips
     to the next question or the end. small: over the game instead of a picture. */
  function play(lines, then, small) {
    playing = false; $("menu").hidden = true; asking = null; $("console").classList.toggle("on", !!small);
    if (!small && document.activeElement) document.activeElement.blur();
    scene = { lines: lines.slice(), at: -1, then: then, small: small, place: "", cast: [], back: false }; scene.cast.mood = {};
    $("t-scene").hidden = !!small; $("talk").className = small ? "small" + (low() ? " top" : "") : "scene";
    sceneDir = "held"; if (small) deafUntil = performance.now() + 250; // a turn pressed just before doesn't skip a line
    nextLine();
  }
  function nextLine(fast) {
    if (asking) { answer(); return; }
    if (scene.at >= 0 && !shown() && !fast) { reveal(line.length); return; }
    while (++scene.at < scene.lines.length) {
      var q = scene.lines[scene.at];
      if (typeof q === "string") { scene.place = q.slice(1); scene.cast = []; scene.cast.mood = {}; continue; }
      if (!Array.isArray(q)) { ask(q); return; }
      if (!given(q[3])) continue;
      if (scene.cast.indexOf(q[0]) < 0) scene.cast.push(q[0]);
      scene.cast.mood[q[0]] = q[2] || ""; if (fast) continue;
      say(q[0], q[1], q[2]); return;
    }
    endScene();
  }
  function ask(q) {
    say(q.who, q.q); asking = q; chosen = 0; var box = $("t-pick"); box.innerHTML = ""; box.hidden = false; $("talk").classList.add("asks");
    q.options.forEach(function (o, i) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = o; b.tabIndex = -1;
      b.onclick = function () { if (performance.now() < deafUntil) return; choosing(i); answer(); }; box.appendChild(b);
    });
    choosing(0); deafUntil = Math.max(deafUntil, performance.now() + 350);
  }
  function choosing(i) { chosen = i; Array.prototype.forEach.call($("t-pick").children, function (b, n) { b.classList.toggle("at", n === i); }); }
  function answer() {
    if (!shown()) { reveal(line.length); return; }
    var q = asking, more; asking = null; $("t-pick").hidden = true; $("talk").classList.remove("asks"); SOUND.move();
    if (q.key) { save.choice[q.key] = chosen; store(); }
    if (q.right === undefined) more = q.replies[chosen]; else if (chosen === q.right) { more = q.yes; SOUND.check(); } else { more = q.no; scene.back = true; SOUND.noflip(); }
    scene.lines.splice.apply(scene.lines, [scene.at + 1, 0].concat(more)); nextLine();
  }
  function endScene() { var s = scene; scene = null; $("t-scene").hidden = true; $("t-pick").hidden = true; hush(); s.then(s.back); }
  function steerScene(a, now) {
    var d = a.y < -0.5 || a.x < -0.5 ? -1 : a.y > 0.5 || a.x > 0.5 ? 1 : 0;
    if (!d) { sceneDir = ""; return; }
    if (!asking || sceneDir === "held" || (d === sceneDir && now < sceneWait)) return;
    sceneWait = now + 300; sceneDir = d; choosing((chosen + d + asking.options.length) % asking.options.length); SOUND.move();
  }
  var stage = 0; // how many seams are sewn at this point in the telling
  function setting() { return { sewn: stage / STORY.length, gold: STORY.map(function (d) { return !!save.gold[d.name]; }), worn: stage >= STORY.length, zip: scene.cast.mood.zip }; }
  function tell(i) {
    stage = i;
    play(["@shop", ["coat", "Chapter " + (i + 1) + ". |_" + STORY[i].name + "_"]].concat(TALE[i].scene), function () { begin(STORY, i); });
    scene.place = TALE[i].scene[0].slice(1);
  }

  /* ---- people inside the level ---- */
  function low() { return run.y - Math.max(0, Math.min(run.L.rows * Sim.TILE - 336, run.y - 168)) > 212; }
  function inside(q) { var c = Math.floor(run.x / Sim.TILE), r = Math.floor(run.y / Sim.TILE); return c >= q[0] && r >= q[1] && c < q[0] + q[2] && r < q[1] + q[3]; }
  /* Somebody wants a word. The clock and the buttons stop until they're done. In a chapter you have already
     finished they only speak if they have something to ask that changes the story. */
  function meet() {
    if (set !== STORY || run.dead || run.dart || run.done) return false;
    var all = run.L.def.folk.concat(run.L.def.asks);
    for (var i = 0; i < all.length; i++) {
      var f = all[i], here = inside(f.near);
      if (!here) { f.close = false; continue; }
      if (f.close) continue; f.close = true;
      if (f.met) { if (f.again) remark(f.who, f.again); continue; }
      var keyed = f.lines.concat(f.ask || []).some(function (q) { return q.key; });
      if (run.replay && !keyed) { f.met = true; if (f.again) remark(f.who, f.again); continue; }
      f.met = true; hush(); talkTo(f); return true;
    }
    return false;
  }
  function talkTo(f) {
    draw(run); hud();
    play(f.lines.concat(f.ask || []), function (back) { if (back) { f.met = false; f.close = false; sendBack(); } resume(); }, true);
  }
  /* A wrong answer: back to the checkpoint before this one. What was picked up stays picked up. */
  function sendBack() {
    var here = run.check < 0 ? 0 : run.L.checks[run.check].zone, before = -1;
    run.L.checks.forEach(function (c, i) { if (c.zone < here && (before < 0 || c.zone > run.L.checks[before].zone)) before = i; });
    var to = before < 0 ? run.L.start : run.L.checks[before]; run.check = before; run.x = to.x; run.y = to.y; run.color = "a"; run.cool = run.want = 0; run.needle = false; run.dart = null; run.grace = 0;
    run.L.def.folk.forEach(function (f) { f.close = false; }); SOUND.swap();
  }
  function remark(who, text, how) { $("talk").className = low() ? "top" : ""; $("t-pick").hidden = true; say(who, text, how); sayFor = 150 + text.length * 4; }
  function chatter() {
    if (set !== STORY) return;
    TALE[index].says.forEach(function (q, i) { if (said[i] || !inside(q)) return; said[i] = true; remark(q[4], q[5], q[6]); });
    if (sayFor > 0) { $("talk").className = low() ? "top" : ""; if (--sayFor === 0) hush(); }
  }
  function help() {
    function page(title, text, at) {
      menu(title, text, [{ label: at ? "Back" : "More", go: at ? home : more }], { small: true, back: at ? help : home });
    }
    function more() {
      page("How to play", "<p>Gates and coloured pellets need their own colour. Dye floor changes yours. Locks open when you've done everything nearby. In the story, listen: guards ask questions, and people remember what you tell them.</p>" +
        "<p>Red cushions hold pins. With a pin, B stitches: you dart three tiles, nothing can hurt you, and any tear you cross is sewn shut.</p>", 1);
    }
    page("How to play", "<p>Buttons that match your colour turn hollow and can't hurt you. The other colour kills. Steel always kills.</p><p>Pick up everything, then reach the chequered exit.</p>" +
      "<p>Move: stick, arrows, WASD<br>Turn: A or Space<br>Stitch: B or Shift<br>Retry: R or Pause<br>Pause: Start or Esc</p>", 0);
  }
  function about() {
    menu("Where it came from", "<p>Turncoat grew out of my World's Hardest Game. There, the only answer to a patrol is to wait for a gap. Here you can turn and walk straight through.</p>" +
      "<p>The story began with a real event: in the 1930s, zips pushed buttons off a lot of clothes. I wondered how the buttons took it.</p>",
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
    var had = OUTFITS.filter(function (o) { return o.has(); }), first = !told(), found = false;
    if (!old || sec < old) save.best[d.name] = sec;
    if (story) {
      save.story = Math.max(save.story, i + 1);
      found = run.L.pellets.some(function (o, n) { return o.gold && (run.got & (1 << n)); });
      if (found) save.gold[d.name] = true;
    } else save.open = Math.max(save.open, Math.min(i + 2, LEVELS.length));
    store(); hush(); $("b-b").classList.remove("ready");
    var won = OUTFITS.filter(function (o) { return o.has() && had.indexOf(o) < 0; }).map(function (o) { return o.name; });
    var text = "<p>" + sec.toFixed(1) + "s, " + run.deaths + (run.deaths === 1 ? " death" : " deaths") + "</p><p>" +
      (sec <= d.par ? "Beat the " + d.par + "s target" : "Target " + d.par + "s") + (old && sec < old ? ". New best" : "") + "</p>" +
      (story ? "<p>" + (save.gold[d.name] ? "Gold button found, " + goldCount() + " of " + STORY.length : "There is a gold button hidden in this chapter") + "</p>" : "") +
      (won.length ? "<p>New outfit: " + won.join(", ") + (first && told() ? ". New look: snow" : "") + "</p>" : "");
    var again = { label: "Play again", go: function () { begin(all, i); } }, pick = { label: story ? "Chapters" : "Levels", go: story ? chapters : levels };
    function results() {
      menu(more ? (story ? "Seam sewn" : "Level clear") : story ? "The end" : "You beat it", text,
        more ? [{ label: story ? "Next chapter" : "Next level", go: function () { if (story) tell(i + 1); else begin(all, i + 1); } }, again, pick]
          : story ? [{ label: "See the coat", go: coat }, pick, { label: "Arcade", go: levels }] : [pick, again], { small: true, back: pick.go, pause: true });
    }
    var last = ((story && TALE[i].end) || []).concat(story && !more ? TALE.sunrise(goldCount()) : []);
    stage = story ? i + 1 : 0; if (last.length) { deafUntil = performance.now() + 400; play(last, function () { results(); deafUntil = 0; }); } else results();
  }
  function applyLook() { document.body.dataset.look = save.look; setLook(save.look); setOutfit(save.outfit); }

  /* ---- playing ---- */
  var goal = "";
  /* A chapter as it is for this player: its people are in place, and anyone they helped has helped back. */
  function staged(d, i) {
    function copy(f) { return Object.assign({}, f); }
    return Object.assign({}, d, { foes: d.foes.filter(function (f) { return !f.help || !given(f.help); }), dark: d.dark && (given("moth=0") ? d.dark * 1.45 : d.dark),
      theme: i, folk: (TALE[i].folk || []).map(copy), asks: (TALE[i].asks || []).map(copy) });
  }
  function begin(all, i) {
    var d = all[i]; set = all; index = i; run = Sim.create(Sim.compile(all === STORY ? staged(d, i) : d)); run.replay = all === STORY && !!save.best[d.name]; said = {}; hush();
    beatOf = d.foes.reduce(function (n, f) { return f.beat || n; }, 0); goal = ""; $("hint").textContent = d.hint || "";
    $("l-b").textContent = run.L.needles ? "stitch" : "retry"; $("b-b").setAttribute("aria-label", "B: " + $("l-b").textContent); resume();
  }
  /* R, or B where there are no pins, restarts a small level. In a big one it goes back to the last checkpoint and counts as a death. */
  function retry() {
    if (run.L.cols <= Sim.COLS && run.L.rows <= Sim.ROWS || run.check < 0) begin(set, index);
    else if (!run.dead) { run.dead = Sim.DEATH_TICKS; run.deaths++; SOUND.death(); }
  }
  function resume() {
    $("menu").hidden = true; $("console").classList.add("on"); if (document.activeElement) document.activeElement.blur();
    flip = pin = false; last = 0; acc = 0; playing = true; hud();
  }
  function hud() {
    var b = save.best[set[index].name];
    $("h-level").textContent = index + 1; $("h-pellets").textContent = Sim.count(run.got & run.L.need) + "/" + Sim.count(run.L.need);
    if (set === STORY) { var z = run.check < 0 ? 0 : run.L.checks[run.check].zone, g = TALE[index].goals[z]; if (g !== goal) { goal = g; $("hint").textContent = g; } }
    $("b-b").classList.toggle("ready", run.needle);
    $("h-deaths").textContent = run.deaths; $("h-time").textContent = (run.t / 60).toFixed(1); $("h-best").textContent = b ? b.toFixed(1) : "--";
  }
  function clamp(n) { return Math.max(-1, Math.min(1, n)); }
  /* Two keys can hold the same way, and a tap shorter than a frame still counts. */
  function on(d) { for (var c in DIR) if (DIR[c] === d && (held[c] || taps[c])) return 1; return 0; }
  function aim() {
    return { x: clamp(on("right") - on("left") + stick.x + gp.x), y: clamp(on("down") - on("up") + stick.y + gp.y) };
  }
  var sceneAt = -1;
  function frame(now) {
    requestAnimationFrame(frame);
    pollGamepad();
    var a = aim();
    if (!stickHeld) { $("cap").style.setProperty("--x", a.x && a.y ? a.x * 0.72 : a.x); $("cap").style.setProperty("--y", a.x && a.y ? a.y * 0.72 : a.y); }
    portrait(now);
    if (scene) {
      typeOn(last ? Math.min(6, (now - last) / STEP) : 0); last = now; taps = {}; steerScene(a, now);
      if (scene && !scene.small && Math.floor(now / 125) !== sceneAt) { sceneAt = Math.floor(now / 125); drawScene($("t-scene"), scene.place, setting(), scene.cast, shown() ? "" : speaker, now); }
      return;
    }
    if (!playing) { taps = {}; steerMenu(a, now); return; }
    acc += last ? Math.min(now - last, 100) : 0; last = now;
    if (acc >= STEP) taps = {};
    while (acc >= STEP) {
      acc -= STEP;
      var ev = Sim.step(run, { ax: a.x, ay: a.y, flip: flip, stitch: pin }); flip = pin = false;
      ev.forEach(function (e) { if (SOUND[e]) SOUND[e](); });
      if (ev.indexOf("death") >= 0) buzz(60);
      if (beatOf) { var u = run.t % beatOf; if (u === 0) SOUND.swap(); else if (u === beatOf - Sim.HOLLOW || u === beatOf - Sim.HOLLOW / 2) SOUND.tick(); }
      chatter(); typeOn(1);
      if (ev.indexOf("gold") >= 0 && set === STORY) { var pic = index; draw(run); hush(); play(["@photo" + pic].concat(TALE[pic].photo), resume); return; }
      if (run.done) { draw(run); hud(); finish(); return; }
      if (meet()) return;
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
    if (scene) { if (k === "a") nextLine(); else if (!asking) nextLine(true); return; }
    if (k === "a") { if (playing) flip = true; else choose(); }
    else if (k === "b") { if (playing) { if (run.L.needles) pin = true; else retry(); } else if (back) back(); }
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
  var KEYS = { Space: "a", KeyJ: "a", KeyK: "b", KeyX: "b", ShiftLeft: "b", ShiftRight: "b", KeyL: "c", Escape: "c", KeyP: "start", Enter: "start" };
  addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (DIR[e.code]) { if (!e.repeat) { held[e.code] = taps[e.code] = true; mustRest = false; menuDir = ""; } e.preventDefault(); }
    else if (e.code === "KeyR") { if (playing && !e.repeat) retry(); }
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
