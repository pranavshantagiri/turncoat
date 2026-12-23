/* Levels. Each map is 24 x 14 tiles:
     #  wall         .  floor        S  start        E  exit         C  checkpoint
     o  pellet       y  pellet you can only eat while yellow         p  the same for pink
     a  yellow gate  b  pink gate    A  yellow dye floor             B  pink dye floor
   Buttons: k is "a" yellow, "b" pink or "x" steel. T is the ticks per cycle (60 = 1 second)
   and at is where in the cycle it begins, 0 to 1. beat: n swaps the colour every n ticks.
   Keep T and twice the beat divisors of 480 so check.js can solve it.
   par is the target time in seconds. turns is the fewest turns a person must need. */
(function (root) {
  "use strict";

  /* A still or drifting column of buttons, one per tile. */
  function curtain(k, c, r0, r1) {
    var out = [];
    for (var r = r0; r <= r1; r++) out.push({ k: k, path: [[c, r]] });
    return out;
  }
  /* A column that slides along the row and back. */
  function slide(k, c0, c1, r0, r1, T, at) {
    var out = [];
    for (var r = r0; r <= r1; r++) out.push({ k: k, path: [[c0, r], [c1, r]], T: T, at: at || 0 });
    return out;
  }
  /* One button going back and forth. */
  function go(k, a, b, T, at) { return { k: k, path: [a, b], T: T, at: at || 0 }; }
  /* n buttons spaced evenly around a circuit. ks is a repeating colour pattern. */
  function circuit(ks, pts, n, T) {
    var out = [];
    for (var i = 0; i < n; i++) out.push({ k: ks[i % ks.length], path: pts, loop: true, T: T, at: i / n });
    return out;
  }
  /* A spoke of buttons turning about a point. */
  function spoke(k, c, r, r0, r1, T, at, dir) {
    var out = [];
    for (var d = r0; d <= r1; d++) out.push({ k: k, orbit: [c, r, d], T: T, at: at, dir: dir || 1 });
    return out;
  }

  /* A block of still buttons, one per tile, that swap colour together. */
  function beat(k, c0, c1, r0, r1, n) {
    var out = [];
    for (var c = c0; c <= c1; c++) for (var r = r0; r <= r1; r++) out.push({ k: k, path: [[c, r]], beat: n });
    return out;
  }

  var LEVELS = [
    { name: "First Fitting", par: 6, turns: 2, hint: "Matching buttons can't hurt you. A turns you.",
      map: [
        "", "", "", "",
        " ###################### ",
        " #SSS...............EE# ",
        " #SSS...............EE# ",
        " #SSS........o......EE# ",
        " #SSS...............EE# ",
        " ###################### "],
      foes: [].concat(curtain("a", 7, 5, 8), curtain("b", 11, 5, 8), curtain("a", 15, 5, 8)) },

    { name: "Pinstripe", par: 8, turns: 4, hint: "",
      map: [
        "", "", "",
        " ###################### ",
        " #SS................EE# ",
        " #SS.....o..........EE# ",
        " #SS................EE# ",
        " #SS...........o....EE# ",
        " #SS................EE# ",
        " ###################### "],
      foes: [].concat(slide("a", 5, 7, 4, 8, 120, 0), slide("b", 7, 9, 4, 8, 120, 0.5), slide("a", 10, 12, 4, 8, 120, 0),
        slide("b", 12, 14, 4, 8, 120, 0.5), slide("a", 15, 17, 4, 8, 120, 0)) },

    { name: "Buttonholes", par: 13, turns: 4, hint: "Gates only open for their own colour.",
      map: [
        "",
        " ###################### ",
        " #SS...a.....b......### ",
        " #SS...a.....b..o...### ",
        " #SS...a.....b......### ",
        " ################bb#### ",
        " ###......a.........### ",
        " ###..o...a.........### ",
        " ###......a.........### ",
        " ####bb################ ",
        " ###......a.....b...EE# ",
        " ###......a..o..b...EE# ",
        " ###......a.....b...EE# ",
        " ###################### "],
      foes: [go("b", [9, 2], [9, 4], 80), go("a", [11, 4], [11, 2], 80), go("b", [15, 2], [15, 4], 60), go("a", [18, 2], [18, 4], 60),
        go("a", [16, 6], [16, 8], 80), go("b", [14, 8], [14, 6], 80), go("a", [12, 6], [12, 8], 80), go("a", [7, 6], [7, 8], 60),
        go("a", [7, 10], [7, 12], 60), go("b", [8, 12], [8, 10], 80), go("a", [12, 10], [12, 12], 60), go("b", [14, 12], [14, 10], 60), go("a", [17, 10], [17, 12], 60)] },

    { name: "Wrong Side", par: 7, turns: 4, hint: "Eat coloured pellets in their own colour.",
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
        circuit(["a"], [[13, 8], [17, 8], [17, 4], [13, 4]], 8, 240), [go("x", [15, 5], [15, 7], 120)]) },

    { name: "Revolving Door", par: 10, turns: 2, hint: "",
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
        return all.concat(spoke(i % 2 ? "b" : "a", 11.5, 6.5, 1, 4, 160, i / 6));
      }, curtain("b", 5, 6, 7).concat(curtain("a", 18, 6, 7))) },

    { name: "Steel", par: 7, turns: 2, hint: "Steel buttons match nothing.",
      map: [
        "", "", "",
        " ###################### ",
        " #SS................EE# ",
        " #SS................EE# ",
        " #SS....o.......o...EE# ",
        " #SS................EE# ",
        " #SS................EE# ",
        " ###################### "],
      foes: [].concat(slide("b", 8, 10, 4, 8, 120, 0), slide("a", 13, 15, 4, 8, 120, 0.5),
        [go("x", [6, 4], [6, 8], 80), go("x", [11, 4], [11, 8], 120), go("x", [12, 8], [12, 4], 120), go("x", [17, 8], [17, 4], 80)]) },

    { name: "The Vat", par: 7, turns: 3, hint: "Dye floor changes your colour for you.",
      map: [
        "", "", "",
        " ###################### ",
        " #SS.B....A....AAAA.bE# ",
        " #SS.B....A....AAAA.bE# ",
        " #SS.B..o.A....AoAA.bE# ",
        " #SS.B....A....AAAA.bE# ",
        " #SS.B....A....AAAA.bE# ",
        " ###################### "],
      foes: [].concat(curtain("a", 7, 4, 8), slide("b", 12, 14, 4, 8, 120, 0),
        [go("b", [15, 4], [15, 8], 120), go("b", [17, 8], [17, 4], 120), go("x", [19, 4], [19, 8], 120)]) },

    { name: "The Loom", par: 7, turns: 4, hint: "",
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

    { name: "Hem Line", par: 16, turns: 4, hint: "",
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
        [go("x", [17, 4], [18, 4], 120), go("x", [17, 5], [18, 5], 120)],
        curtain("a", 10, 6, 7), slide("b", 5, 9, 6, 7, 120, 0), slide("b", 11, 14, 6, 7, 120, 0.5),
        [go("x", [4, 8], [5, 8], 120), go("x", [4, 9], [5, 9], 120)],
        slide("a", 7, 17, 10, 11, 240, 0), slide("b", 7, 17, 10, 11, 240, 0.5), curtain("b", 13, 10, 11)) },

    { name: "On the Beat", par: 13, turns: 1, hint: "They swap together. Turn while they're hollow.",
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
        beat("a", 7, 13, 10, 11, 80), beat("b", 14, 18, 10, 11, 80), [go("x", [4, 9], [5, 9], 120)]) },

    { name: "Made to Measure", par: 16, turns: 4, hint: "",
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
         go("x", [10, 11], [10, 12], 80), go("x", [16, 12], [16, 11], 80)],
        curtain("a", 6, 11, 12), curtain("b", 8, 11, 12), curtain("a", 12, 11, 12), curtain("b", 14, 11, 12)) }
  ];

  root.LEVELS = LEVELS;
  if (typeof module !== "undefined") module.exports = LEVELS;
})(typeof window !== "undefined" ? window : globalThis);
