/* Levels. Each map is 24 x 14 tiles:
     #  wall         .  floor        S  start        E  exit
     o  thread       C  checkpoint   a  mustard buttonhole   b  plum buttonhole
   Buttons: k is "a" mustard, "b" plum or "x" steel. T is the ticks per cycle (60 = 1 second)
   and at is where in the cycle it begins, 0 to 1. Keep T a divisor of 480 so check.js can solve it.
   par is the target time in seconds. */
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

  var LEVELS = [
    { name: "First Fitting", par: 8, hint: "Buttons can't hurt you while you wear their colour. Space turns your coat.",
      map: [
        "", "", "", "",
        " ###################### ",
        " #SSS...............EE# ",
        " #SSS...............EE# ",
        " #SSS........o......EE# ",
        " #SSS...............EE# ",
        " ###################### "],
      foes: [].concat(curtain("a", 7, 5, 8), curtain("b", 11, 5, 8), curtain("a", 15, 5, 8)) },

    { name: "Pinstripe", par: 9, hint: "",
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
        slide("b", 12, 14, 4, 8, 120, 0.5), slide("a", 15, 17, 4, 8, 120, 0),
        [go("x", [18, 4], [18, 8], 120)]) },

    { name: "Revolving Door", par: 11, hint: "",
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
      foes: [].concat(curtain("b", 5, 6, 7), curtain("a", 18, 6, 7), spoke("a", 11.5, 6.5, 1, 4, 240, 0), spoke("b", 11.5, 6.5, 1, 4, 240, 0.25),
        spoke("a", 11.5, 6.5, 1, 4, 240, 0.5), spoke("b", 11.5, 6.5, 1, 4, 240, 0.75)) },

    { name: "Buttonholes", par: 17, hint: "Buttonholes only let their own colour through, and you can't turn inside one.",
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

    { name: "Steel", par: 10, hint: "Steel buttons match nothing.",
      map: [
        "", "", "",
        " ###################### ",
        " #SS................EE# ",
        " #SS................EE# ",
        " #SS....o.......o...EE# ",
        " #SS................EE# ",
        " #SS................EE# ",
        " ###################### "],
      foes: [].concat(curtain("b", 9, 4, 8), curtain("a", 14, 4, 8),
        [go("x", [5, 4], [5, 8], 80), go("x", [7, 8], [7, 4], 80), go("x", [11, 4], [11, 8], 80), go("x", [12, 8], [12, 4], 80),
         go("x", [16, 4], [16, 8], 60), go("x", [18, 8], [18, 4], 60)]) },

    { name: "The Loom", par: 11, hint: "",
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

    { name: "Hem Line", par: 22, hint: "",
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
      foes: [].concat(curtain("a", 10, 6, 7), curtain("b", 13, 10, 11),
        circuit(["a", "b"], [[4, 2], [15, 2], [15, 3], [4, 3]], 8, 240),
        [go("x", [17, 4], [18, 4], 120), go("x", [17, 5], [18, 5], 120)],
        circuit(["a", "a", "b", "b"], [[4, 6], [14, 6], [14, 7], [4, 7]], 8, 240),
        [go("x", [4, 8], [5, 8], 120), go("x", [4, 9], [5, 9], 120)],
        circuit(["b", "a"], [[7, 10], [18, 10], [18, 11], [7, 11]], 8, 240)) },

    { name: "Made to Measure", par: 24, hint: "",
      map: [
        " ###################### ",
        " #SS.....a........o#### ",
        " #SS.....a.........#### ",
        " ########a.........#### ",
        "       ##......... #    ",
        "       ##.........##### ",
        " ########..o......bCC## ",
        " #o......b........bCC## ",
        " #.......b...######.### ",
        " #..#########    ##.### ",
        " #..##############..### ",
        " #.................EEE# ",
        " #..o..............EEE# ",
        " ###################### "],
      foes: [].concat(
        [go("b", [5, 1], [5, 2], 60), go("a", [7, 2], [7, 1], 60)],
        spoke("a", 13, 4, 1, 3, 240, 0), spoke("b", 13, 4, 1, 3, 240, 0.33), spoke("x", 13, 4, 1, 3, 240, 0.66),
        [go("a", [4, 7], [4, 8], 60), go("b", [6, 8], [6, 7], 60),
         go("x", [2, 9], [3, 9], 80),
         go("a", [6, 11], [6, 12], 60), go("b", [8, 12], [8, 11], 60), go("x", [10, 11], [10, 12], 80),
         go("a", [12, 12], [12, 11], 60), go("b", [14, 11], [14, 12], 60), go("x", [16, 12], [16, 11], 80)]) }
  ];

  root.LEVELS = LEVELS;
  if (typeof module !== "undefined") module.exports = LEVELS;
})(typeof window !== "undefined" ? window : globalThis);
