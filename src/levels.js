/* Levels. Each map is 24 x 14 tiles:
     #  wall         .  floor        S  start        E  exit         C  checkpoint
     o  pellet       y  pellet you can only eat while yellow         p  the same for pink
     a  yellow gate  b  pink gate    A  yellow dye floor             B  pink dye floor
     t  tear to sew  u  tear you may leave open                      N  pincushion      g  gold button, optional
   Buttons: k is "a" yellow, "b" pink or "x" steel. T is the ticks per cycle (60 = 1 second)
   and at is where in the cycle it begins, 0 to 1. beat: n swaps the colour every n ticks.
   Keep T and twice the beat divisors of 480 so check.js can solve it.
   par is the target time in seconds. turns is the fewest turns a person must need. */
(function (root) {
  "use strict";

  /* Foes made together carry the same g, so tools/lazy.js can judge a set piece as a whole. */
  var made = 0;
  function piece(name, foes) { made++; foes.forEach(function (f) { f.g = name + " " + made; }); return foes; }

  /* A still or drifting column of buttons, one per tile. */
  function curtain(k, c, r0, r1) {
    var out = [];
    for (var r = r0; r <= r1; r++) out.push({ k: k, path: [[c, r]] });
    return piece("curtain", out);
  }
  /* A column that slides along the row and back. */
  function slide(k, c0, c1, r0, r1, T, at) {
    var out = [];
    for (var r = r0; r <= r1; r++) out.push({ k: k, path: [[c0, r], [c1, r]], T: T, at: at || 0 });
    return piece("slide", out);
  }
  /* One button going back and forth. */
  function go(k, a, b, T, at) { return { k: k, path: [a, b], T: T, at: at || 0 }; }
  /* n buttons spaced evenly around a circuit. ks is a repeating colour pattern. */
  function circuit(ks, pts, n, T) {
    var out = [];
    for (var i = 0; i < n; i++) out.push({ k: ks[i % ks.length], path: pts, loop: true, T: T, at: i / n });
    return piece("circuit", out);
  }
  /* A spoke of buttons turning about a point. */
  function spoke(k, c, r, r0, r1, T, at, dir) {
    var out = [];
    for (var d = r0; d <= r1; d++) out.push({ k: k, orbit: [c, r, d], T: T, at: at, dir: dir || 1 });
    return piece("spoke", out);
  }

  /* A block of still buttons, one per tile, that swap colour together. */
  function beat(k, c0, c1, r0, r1, n) {
    var out = [];
    for (var c = c0; c <= c1; c++) for (var r = r0; r <= r1; r++) out.push({ k: k, path: [[c, r]], beat: n });
    return piece("beat", out);
  }

  /* Steel teeth above and below rows r0 to r1 that open and close in a wave. It travels right a little
     slower than the player. */
  function teeth(c0, c1, r0, r1) {
    var out = [], reach = (r1 - r0 - 1) / 2;
    for (var c = c0; c <= c1; c++) {
      var u = -(c - c0) / 16; u -= Math.floor(u);
      out.push(go("x", [c, r0], [c, r0 + reach], 240, u), go("x", [c, r1], [c, r1 - reach], 240, u),
        go("x", [c, r0 - 1], [c, r0 + reach - 1], 240, u), go("x", [c, r1 + 1], [c, r1 - reach + 1], 240, u));
    }
    return piece("teeth", out);
  }
  /* n arms around a hub, colours repeating through ks. */
  function wheel(ks, c, r, r0, r1, n, T, dir) {
    var out = [];
    for (var i = 0; i < n; i++) out = out.concat(spoke(ks[i % ks.length], c, r, r0, r1, T, i / n, dir));
    return piece("wheel", out);
  }

  var LEVELS = [
    { name: "The Vat", par: 5, turns: 3, hint: "Dye floor changes your colour for you.",
      map: [
        "", "", "",
        " ###################### ",
        " #SS.B....A....AAAA.bE# ",
        " #SS.B....A....AAAA.bE# ",
        " #SS.B..o.A....AoAA.bE# ",
        " #SS.B....A....AAAA.bE# ",
        " #SS.B....A....AAAA.bE# ",
        " ###################### "],
      foes: [].concat(curtain("a", 7, 4, 8), slide("b", 12, 14, 4, 8, 80, 0),
        [go("b", [15, 4], [15, 8], 80), go("b", [17, 8], [17, 4], 80), go("x", [19, 4], [19, 8], 80)]) },

    { name: "The Loom", par: 6, turns: 4, hint: "",
      map: [
        "", "", "", "",
        " ###################### ",
        " #SS................EE# ",
        " #SS..o..........o..EE# ",
        " #SS................EE# ",
        " ###################### "],
      foes: [].concat(slide("a", 4, 18, 5, 7, 240, 0), slide("b", 4, 18, 5, 7, 240, 0.25),
        slide("a", 4, 18, 5, 7, 240, 0.5), slide("b", 4, 18, 5, 7, 240, 0.75),
        [go("x", [11, 5], [11, 7], 60)]) },

    { name: "Revolving Door", par: 9, turns: 2, hint: "",
      map: [
        "", "",
        "       ##########       ",
        "       #o......o#       ",
        "       #........#       ",
        " #######........####### ",
        " #SS................EE# ",
        " #SS................EE# ",
        " #######........####### ",
        "       #........#       ",
        "       #o......o#       ",
        "       ##########       "],
      foes: [0, 1, 2, 3, 4, 5].reduce(function (all, i) {
        return all.concat(spoke(i % 2 ? "b" : "a", 11.5, 6.5, 1, 4, 240, i / 6));
      }, curtain("b", 5, 6, 7).concat(curtain("a", 18, 6, 7))) },

    { name: "Double Door", par: 14, turns: 1, hint: "",
      map: [
        "",
        " ###################### ",
        " #S.p.......y.......yE# ",
        " #S..................E# ",
        " #S..................E# ",
        " #S..................E# ",
        " #S..................E# ",
        " #S..................E# ",
        " #S..................E# ",
        " #S..................E# ",
        " #S.y.......p.......pE# ",
        " ###################### "],
      foes: wheel(["a", "b"], 7.5, 6, 1, 4, 6, 240).concat(wheel(["b", "a"], 16, 6, 1, 4, 6, 240, -1)) },

    { name: "On the Beat", par: 15, turns: 1, hint: "They swap together. Turn while they're hollow.",
      map: [
        "", "",
        " ###################### ",
        " #SS..............CC### ",
        " #SS..............CC### ",
        " ################...### ",
        " ################...### ",
        " ###o..............o### ",
        " ###...............o### ",
        " ###..################# ",
        " ###................EE# ",
        " ###................EE# ",
        " ###################### "],
      foes: [].concat(beat("a", 5, 16, 3, 4, 80),
        beat("a", 12, 15, 7, 8, 80), beat("b", 8, 11, 7, 8, 80),
        beat("a", 7, 13, 10, 11, 80), beat("b", 14, 18, 10, 11, 80), [go("x", [4, 9], [5, 9], 160)]) },

    { name: "Wrong Side", par: 6, turns: 4, hint: "Eat coloured pellets in their own colour.",
      map: [
        "", "", "",
        " ###################### ",
        " #SS................EE# ",
        " #SS................EE# ",
        " #SS.p...y......p...EE# ",
        " #SS................EE# ",
        " #SS................EE# ",
        " ###################### "],
      foes: [].concat(circuit(["b"], [[7, 4], [10, 4], [10, 8], [7, 8]], 7, 240),
        circuit(["a"], [[13, 8], [17, 8], [17, 4], [13, 4]], 8, 240), [go("x", [9, 4], [9, 8], 80), go("x", [15, 4], [15, 8], 80)]) },

    { name: "Clockwork", par: 16, turns: 1, hint: "",
      map: [
        "     ##############     ",
        "    #y............p#    ",
        "    #..............#    ",
        "    #..............#    ",
        "    #..............#    ",
        " ####..............#### ",
        " #SS.......o........EE# ",
        " #SS................EE# ",
        " ####..............#### ",
        "    #..............#    ",
        "    #..............#    ",
        "    #..............#    ",
        "    #p............y#    ",
        "     ##############     "],
      foes: wheel(["a", "b"], 11.5, 6.5, 1, 2, 4, 160, -1).concat(wheel(["a", "b"], 11.5, 6.5, 3, 6, 6, 240)) },

    { name: "Hem Line", par: 20, turns: 4, hint: "",
      map: [
        "",
        " ###################### ",
        " #SS...............o### ",
        " #SS................### ",
        " ################..#### ",
        " ################..#### ",
        " ###o...........CC..### ",
        " ###............CC..### ",
        " ###..################# ",
        " ###..################# ",
        " ###................EE# ",
        " ###........o.......EE# ",
        " ###################### "],
      foes: [].concat(
        slide("a", 5, 15, 2, 3, 240, 0), slide("b", 5, 15, 2, 3, 240, 0.5),
        [go("x", [17, 4], [18, 4], 80), go("x", [17, 5], [18, 5], 120)],
        curtain("a", 10, 6, 7), slide("b", 5, 9, 6, 7, 80, 0), slide("b", 11, 14, 6, 7, 80, 0.5),
        [go("x", [4, 8], [5, 8], 80), go("x", [4, 9], [5, 9], 120)],
        slide("a", 7, 17, 10, 11, 240, 0), slide("b", 7, 17, 10, 11, 240, 0.5), curtain("b", 13, 10, 11)) },

    { name: "Zipper", par: 7, turns: 3, hint: "Run with the wave.",
      map: [
        "",
        " ###################### ",
        " #SS................EE# ",
        " #SS................EE# ",
        " #SS................EE# ",
        " #SS................EE# ",
        " #SS....y....p......EE# ",
        " #SS................EE# ",
        " #SS................EE# ",
        " #SS................EE# ",
        " #SS................EE# ",
        " #SS................EE# ",
        " ###################### "],
      foes: [].concat(teeth(5, 18, 2, 11), curtain("b", 7, 2, 11), curtain("a", 11, 2, 11), curtain("b", 15, 2, 11)) },

    { name: "Cross Stitch", par: 11, turns: 1, hint: "Sew all four tears.",
      map: [
        "",
        " ###################### ",
        " #SS......tt........y.# ",
        " #........tt..........# ",
        " #....N...tt.....N....# ",
        " #EE......tt..........# ",
        " #tttttttt##tttttttttt# ",
        " #tttttttt##tttttttttt# ",
        " #........tt..........# ",
        " #...N....tt....N.....# ",
        " #........tt..........# ",
        " #.p......tt..........# ",
        " ###################### "],
      foes: slide("b", 5, 9, 2, 5, 160, 0).concat(slide("a", 13, 20, 2, 5, 240, 0), slide("a", 3, 8, 8, 11, 160, 0), slide("b", 12, 20, 8, 11, 240, 0.5),
        [go("x", [7, 2], [7, 7], 160), go("x", [16, 7], [16, 2], 160), go("x", [6, 11], [6, 6], 160), go("x", [16, 6], [16, 11], 160)]) },

    { name: "Made to Measure", par: 22, turns: 4, hint: "",
      map: [
        " ###################### ",
        " #SS.....a........o#### ",
        " #SS.....a.........#### ",
        " ########a.........#### ",
        "       ##......... #    ",
        "       ##.........##### ",
        " ########..o......##### ",
        " #o......b........##### ",
        " #.......b...########## ",
        " #..#########    ###### ",
        " #..##############..### ",
        " #CC...............EEE# ",
        " #..o..............EEE# ",
        " ###################### "],
      foes: [].concat(
        [go("b", [5, 1], [5, 2], 60), go("a", [7, 2], [7, 1], 60)],
        spoke("a", 13, 4, 1, 3, 240, 0), spoke("b", 13, 4, 1, 3, 240, 0.33), spoke("x", 13, 4, 1, 3, 240, 0.66),
        [go("a", [4, 7], [4, 8], 60), go("b", [6, 8], [6, 7], 60),
         go("x", [2, 9], [3, 9], 80),
         go("x", [10, 11], [10, 12], 60), go("x", [16, 12], [16, 11], 60)],
        curtain("a", 6, 11, 12), curtain("b", 8, 11, 12), curtain("a", 12, 11, 12), curtain("b", 14, 11, 12)) }
  ];

  root.LEVELS = LEVELS;
  root.MAKE = { curtain: curtain, slide: slide, go: go, circuit: circuit, spoke: spoke, beat: beat, teeth: teeth, wheel: wheel };
  if (typeof module !== "undefined") module.exports = { LEVELS: LEVELS, MAKE: root.MAKE };
})(typeof window !== "undefined" ? window : globalThis);
