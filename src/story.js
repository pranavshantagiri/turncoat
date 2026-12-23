/* Story mode. Levels here can be any size and are built from blocks:
     [tile, column, row, width, height, zone]   later blocks cover earlier ones
   Pellets and checkpoints carry the zone they belong to. Lock "1" opens when zone 1 is eaten, and so on.
   scene plays before the level. says are lines spoken while you play: [column, row, width, height, who, text]. */
(function (root) {
  "use strict";
  var M = root.MAKE || require("./levels.js").MAKE;
  var curtain = M.curtain, slide = M.slide, go = M.go, circuit = M.circuit, spoke = M.spoke, beat = M.beat, teeth = M.teeth, wheel = M.wheel;

  function all() { return Array.prototype.concat.apply([], arguments); }

  var STORY = [
    { name: "Fitting Room", par: 12, turns: 0, size: [42, 14],
      scene: [
        ["brass", "Attention! I am Sergeant Brass, First Yellow Buttons."],
        ["brass", "And you are... a scrap of cloth."],
        ["patch", "Patch, sir."],
        ["brass", "Since the Great Coat tore in two, we Yellows have been at war with the Pinks. They tore it."],
        ["patch", "Did anyone see them do it?"],
        ["brass", "No questions! Can you walk? Show me walking."]],
      build: [
        [".", 2, 5, 38, 4], ["S", 2, 5, 3, 4],
        ["o", 8, 5, 1, 1, 1], ["o", 11, 8, 1, 1, 1], ["o", 14, 6, 1, 1, 1], ["1", 17, 5, 1, 4], ["C", 18, 5, 2, 4, 1],
        ["o", 25, 6, 1, 1, 2], ["2", 29, 5, 1, 4], ["C", 30, 5, 1, 4, 2],
        ["o", 35, 7, 1, 1, 3], ["E", 38, 5, 2, 4]],
      says: [
        [2, 5, 4, 4, "brass", "Stick, arrows or WASD. Left foot, right foot. You have no feet. Improvise."],
        [6, 5, 4, 4, "brass", "Loose thread on the floor! Eat it. Doors open when you've eaten it all."],
        [13, 5, 4, 4, "brass", "Good. You eat like a moth."],
        [18, 5, 2, 4, "brass", "A checkpoint. If you come apart, we sew you back together here."],
        [21, 5, 2, 4, "brass", "Pink buttons ahead. They are rude and they kill you. Go when they've passed."],
        [30, 5, 2, 4, "brass", "A whole wall of buttons! But they're Yellow, and so are you. Walk right through."],
        [35, 5, 3, 4, "patch", "They didn't even look up."]],
      foes: all([go("b", [22, 5], [22, 8], 160, 0), go("b", [27, 8], [27, 5], 160, 0)], curtain("a", 33, 5, 8)) },

    { name: "Two Faces", par: 14, turns: 5, size: [48, 14],
      scene: [
        ["brass", "Adequate walking. Now, what's that on your back?"],
        ["patch", "My other side, sir. It's pink."],
        ["brass", "PINK?!"],
        ["patch", "I was cut from the seam. I've got both."],
        ["brass", "Both... Then you could stroll through their lines like you owned them."],
        ["brass", "Patch, my boy. How do you feel about espionage?"]],
      build: [
        [".", 2, 4, 44, 6], ["S", 2, 4, 3, 6],
        ["o", 11, 6, 1, 1, 1], ["1", 14, 4, 1, 6], ["C", 15, 4, 2, 6, 1],
        ["o", 23, 5, 1, 1, 2], ["o", 23, 8, 1, 1, 2], ["2", 29, 4, 1, 6], ["C", 30, 4, 2, 6, 2],
        ["b", 34, 4, 1, 6], ["p", 37, 6, 1, 1, 3], ["a", 40, 4, 1, 6], ["E", 44, 4, 2, 6]],
      says: [
        [2, 4, 5, 6, "brass", "That wall is Pink. Press A, or Space, and turn your coat before you touch it."],
        [10, 4, 3, 6, "brass", "Ha! They saluted you!"],
        [15, 4, 2, 6, "brass", "Now they're mixed. Turn in the gaps, not on top of them."],
        [30, 4, 3, 6, "brass", "Striped gates only open for their own colour."],
        [36, 4, 2, 6, "brass", "Pink thread. You have to be Pink to swallow it. Disgusting."],
        [41, 4, 2, 6, "patch", "It tastes the same, actually."]],
      foes: all(curtain("b", 9, 4, 9), curtain("b", 19, 4, 9), curtain("a", 22, 4, 9), curtain("b", 25, 4, 9), curtain("a", 28, 4, 9),
        [go("a", [36, 4], [36, 9], 120), go("a", [38, 9], [38, 4], 120)]) },

    { name: "Spy School", par: 24, turns: 2, size: [60, 14],
      scene: [
        ["rose", "Bonjour, little scrap. You walk like a Yellow and blush like a Pink."],
        ["patch", "Who are you?"],
        ["rose", "Madame Rose. I run the other side. I should like you to spy on Brass."],
        ["patch", "He just asked me to spy on you."],
        ["rose", "Of course he did, darling. Take both jobs. Everyone does."],
        ["rose", "First, a few things the Sergeant doesn't know how to teach."]],
      build: [
        [".", 2, 4, 56, 6], ["S", 2, 4, 3, 6],
        ["B", 7, 4, 2, 6], ["o", 13, 7, 1, 1, 1], ["1", 16, 4, 1, 6], ["C", 17, 4, 2, 6, 1],
        ["o", 25, 5, 1, 1, 2], ["o", 28, 8, 1, 1, 2], ["2", 32, 4, 1, 6], ["C", 33, 4, 2, 6, 2],
        [".", 38, 2, 10, 10], ["y", 38, 2, 1, 1, 3], ["p", 47, 2, 1, 1, 3], ["p", 38, 11, 1, 1, 3], ["y", 47, 11, 1, 1, 3], ["3", 49, 4, 1, 6], ["C", 50, 4, 2, 6, 3],
        ["o", 54, 6, 1, 1, 4], ["E", 56, 4, 2, 6]],
      says: [
        [2, 4, 4, 6, "rose", "Fresh dye on the floor, chéri. Step in it and it picks your colour for you."],
        [9, 4, 2, 6, "rose", "Now you're Pink, and that wall is not. Turn!"],
        [17, 4, 2, 6, "rose", "These ones change sides on the beat. When they go hollow, turn with them."],
        [33, 4, 3, 6, "rose", "Ah, the revolving door. Walk with it, turn as it passes. Never fight it."],
        [44, 4, 4, 6, "patch", "I'm getting dizzy."],
        [50, 4, 2, 6, "rose", "One last thing. The steel ones are nobody's friend. Not ours. Not theirs."],
        [55, 4, 1, 6, "patch", "Then whose are they?"]],
      foes: all(curtain("a", 11, 4, 9), beat("a", 21, 30, 4, 9, 120), wheel(["a", "b"], 42.5, 6.5, 1, 4, 4, 240),
        curtain("b", 52, 4, 9), [go("x", [53, 4], [53, 9], 120), go("x", [55, 9], [55, 4], 120)]) },

    { name: "Enemy Lines", par: 48, turns: 7, size: [48, 28],
      scene: [
        ["brass", "Your first mission. The Pinks keep their plans across no man's land."],
        ["brass", "Trenches, patrols, and a machine in the last room nobody has come back from."],
        ["patch", "Nobody?"],
        ["brass", "One chap came back. He was very flat."]],
      build: [
        [".", 2, 16, 20, 10], ["S", 2, 16, 2, 10], ["o", 9, 17, 1, 1, 1], ["o", 20, 24, 1, 1, 1], ["#", 7, 20, 3, 2], ["#", 14, 20, 3, 2],
        [".", 10, 12, 3, 4], ["1", 10, 15, 3, 1], ["C", 10, 13, 3, 2, 1],
        [".", 2, 2, 20, 10], ["p", 2, 2, 1, 1, 2], ["y", 21, 11, 1, 1, 2], ["o", 11, 6, 1, 1, 2], ["#", 5, 5, 4, 3], ["#", 15, 5, 4, 3],
        [".", 22, 5, 4, 3], ["2", 22, 5, 1, 3], ["C", 23, 5, 2, 3, 2],
        [".", 26, 2, 20, 10], ["b", 31, 2, 1, 10], ["a", 40, 2, 1, 10], ["o", 28, 10, 1, 1, 3], ["y", 36, 3, 1, 1, 3], ["p", 44, 3, 1, 1, 3],
        [".", 34, 12, 3, 4], ["3", 34, 12, 3, 1], ["C", 34, 13, 3, 2, 3],
        [".", 26, 16, 20, 10], ["o", 27, 24, 1, 1, 4], ["o", 27, 17, 1, 1, 4], ["o", 40, 25, 1, 1, 4], ["E", 44, 16, 2, 10]],
      says: [
        [2, 16, 3, 10, "brass", "Two sweeps, one of each. Turn between them."],
        [10, 13, 3, 2, "patch", "The plans aren't here. Just more buttons."],
        [23, 5, 2, 3, "brass", "Eyes open. Pink gate, then Yellow gate, and patrols in between."],
        [34, 13, 3, 2, "patch", "What IS that thing?"],
        [43, 16, 1, 10, "patch", "There's writing on it. YKK?"]],
      foes: all(slide("a", 5, 12, 16, 25, 160, 0), slide("b", 12, 20, 16, 25, 160, 0.5),
        circuit(["b", "a"], [[3, 3], [20, 3], [20, 10], [3, 10]], 10, 480), circuit(["x"], [[10, 4], [13, 4], [13, 9], [10, 9]], 2, 160),
        [go("a", [33, 2], [33, 11], 160), go("a", [35, 11], [35, 2], 160), go("b", [38, 2], [38, 11], 160), go("x", [37, 11], [37, 5], 120),
         go("b", [42, 2], [42, 11], 120), go("a", [43, 11], [43, 2], 160), go("a", [29, 2], [29, 11], 120)],
        wheel(["a", "b"], 35.5, 21, 1, 4, 6, 240), curtain("b", 42, 16, 25)) },

    { name: "The Rose Ballroom", par: 45, turns: 2, size: [54, 28],
      scene: [
        ["patch", "Madame Rose, the machine in no man's land. It wasn't yours, was it?"],
        ["rose", "Ours? We thought it was theirs."],
        ["patch", "They thought it was yours."],
        ["rose", "How curious. Come to the ball tonight. The steel ones will be there, and they do gossip."],
        ["rose", "Mind the dancers. They only turn one way."]],
      build: [
        [".", 2, 12, 8, 4], ["S", 2, 12, 3, 4],
        [".", 10, 3, 22, 22], ["y", 10, 3, 1, 1, 1], ["p", 31, 3, 1, 1, 1], ["p", 10, 24, 1, 1, 1], ["y", 31, 24, 1, 1, 1],
        ["1", 32, 12, 1, 4], [".", 33, 12, 19, 4], ["C", 33, 12, 2, 4, 1],
        ["y", 40, 12, 1, 1, 2], ["p", 45, 15, 1, 1, 2], ["E", 50, 12, 2, 4]],
      says: [
        [5, 12, 4, 4, "rose", "Four dropped threads, one in each corner. Go around with the dance."],
        [33, 12, 2, 4, "patch", "They said 'when the Zip comes up, no more buttons'. What's a Zip?"],
        [47, 12, 2, 4, "rose", "Oh, darling. Oh no."]],
      foes: all(wheel(["a", "b"], 20.5, 13.5, 6, 10, 8, 480), wheel(["b", "a"], 20.5, 13.5, 1, 4, 4, 240, -1),
        beat("a", 37, 42, 12, 15, 80), beat("b", 43, 48, 12, 15, 80)) },

    { name: "The Dye Works", par: 45, turns: 6, size: [24, 46],
      scene: [
        ["patch", "Sergeant! It wasn't the Pinks who tore the coat."],
        ["brass", "That is exactly what a Pink would say. And you're pink. Half of you."],
        ["patch", "Fine. I'll bring you proof."],
        ["brass", "The Dye Works has records of everything. It's a long climb, and the floors are wet."]],
      build: [
        [".", 2, 39, 20, 5], ["S", 2, 39, 3, 5], ["B", 7, 39, 2, 5], ["o", 12, 41, 1, 1, 1], ["A", 14, 39, 2, 5], ["o", 21, 43, 1, 1, 1],
        [".", 19, 36, 3, 3], ["1", 19, 38, 3, 1], ["C", 19, 36, 3, 2, 1],
        [".", 2, 31, 20, 5], ["B", 6, 31, 11, 5], ["o", 11, 33, 1, 1, 2], ["y", 3, 35, 1, 1, 2],
        [".", 2, 28, 3, 3], ["2", 2, 30, 3, 1], ["C", 2, 28, 3, 2, 2],
        [".", 2, 23, 20, 5], ["A", 7, 23, 2, 5], ["B", 11, 23, 2, 5], ["A", 15, 23, 2, 5], ["o", 10, 23, 1, 1, 3], ["p", 13, 27, 1, 1, 3], ["o", 20, 27, 1, 1, 3],
        [".", 19, 20, 3, 3], ["3", 19, 22, 3, 1], ["C", 19, 20, 3, 2, 3],
        [".", 2, 12, 20, 8], ["B", 12, 12, 6, 8], ["A", 6, 12, 6, 8], ["o", 17, 12, 1, 1, 4], ["o", 6, 19, 1, 1, 4], ["o", 6, 12, 1, 1, 4],
        [".", 2, 9, 3, 3], ["4", 2, 11, 3, 1], ["C", 2, 9, 3, 2, 4],
        [".", 2, 3, 20, 6], ["b", 9, 3, 1, 6], ["a", 15, 3, 1, 6], ["o", 12, 4, 1, 1, 5], ["E", 20, 3, 2, 6]],
      says: [
        [2, 39, 4, 5, "patch", "Pink puddle, yellow wall. Yellow puddle, pink wall. Who designed this?"],
        [19, 36, 3, 2, "patch", "One floor down. I mean up."],
        [2, 28, 3, 2, "patch", "Delivery notes. 'One zip, extra large. Cut to fit: Great Coat.'"],
        [19, 20, 3, 2, "patch", "Dated the day BEFORE the tear."],
        [2, 9, 3, 2, "patch", "Signed with... teeth marks. That's my proof."]],
      foes: all(curtain("a", 11, 39, 43), curtain("b", 18, 39, 43),
        [go("a", [8, 31], [8, 35], 120), go("a", [10, 35], [10, 31], 120), go("a", [13, 31], [13, 35], 120), go("a", [15, 35], [15, 31], 120), go("x", [5, 31], [5, 35], 80)],
        slide("b", 5, 10, 23, 27, 160, 0), slide("a", 12, 18, 23, 27, 160, 0.5),
        wheel(["a", "b"], 11.5, 15.5, 1, 3, 4, 240),
        slide("a", 5, 8, 3, 8, 120, 0), [go("x", [11, 3], [11, 8], 120), go("x", [13, 8], [13, 3], 120)], slide("b", 16, 19, 3, 8, 120, 0)) },

    { name: "The Button Factory", par: 36, turns: 4, size: [84, 14],
      scene: [
        ["patch", "Both of you, read this. The Zip tore the coat. A coat that zips doesn't need buttons."],
        ["brass", "...All these years I've been shouting at the wrong people."],
        ["rose", "You shout at everyone, Sergeant."],
        ["patch", "Where does it live?"],
        ["rose", "Under the old Button Factory. The line has never stopped running."],
        ["brass", "Mind the presses, lad. And the gears. And the... just mind everything."]],
      build: [
        [".", 2, 3, 80, 8], ["S", 2, 3, 2, 8],
        ["y", 11, 3, 1, 1, 1], ["y", 15, 10, 1, 1, 1], ["1", 19, 3, 1, 8], ["C", 20, 3, 2, 8, 1],
        ["y", 27, 10, 1, 1, 2], ["p", 34, 3, 1, 1, 2], ["2", 39, 3, 1, 8], ["C", 40, 3, 2, 8, 2],
        ["p", 45, 3, 1, 1, 3], ["y", 52, 10, 1, 1, 3], ["p", 59, 3, 1, 1, 3], ["y", 59, 10, 1, 1, 3], ["3", 62, 3, 1, 8], ["C", 63, 3, 2, 8, 3],
        ["o", 72, 3, 1, 1, 4], ["E", 80, 3, 2, 8]],
      says: [
        [2, 3, 3, 8, "brass", "Listen for the tick. Hollow means turn."],
        [20, 3, 2, 8, "rose", "Conveyors. They only carry their own."],
        [40, 3, 2, 8, "patch", "Three gears. All different."],
        [63, 3, 2, 8, "patch", "Presses. There's something humming under the floor."],
        [78, 3, 2, 8, "zip", "Zzzzzzzz."]],
      foes: all(beat("a", 6, 11, 3, 10, 80), beat("b", 12, 17, 3, 10, 80),
        slide("a", 23, 37, 3, 10, 240, 0), slide("b", 23, 37, 3, 10, 240, 0.5), [go("x", [30, 3], [30, 10], 120)],
        wheel(["a", "b"], 45.5, 6.5, 1, 3, 4, 240), wheel(["b", "a"], 52, 6.5, 1, 3, 4, 240, -1), wheel(["a", "b", "b"], 58.5, 6.5, 1, 3, 6, 240),
        [0, 1, 2].reduce(function (o, i) {
          var c = 67 + i * 4; // steel presses: the gap in each one is at the top, then the bottom
          for (var r = 0; r < 5; r++) o.push(go("x", [c, 3 + r], [c, 6 + r], 160, i / 2));
          return o;
        }, []), curtain("a", 69, 3, 10), curtain("b", 73, 3, 10), curtain("a", 77, 3, 10)) },

    { name: "The Zip", par: 45, turns: 6, size: [92, 16],
      scene: [
        ["zip", "Zzzo. The little scrap with two facezzz."],
        ["patch", "You tore the coat!"],
        ["zip", "Buttonzzz are slow. Buttonzzz fall off. I am the future. One pull, and I clozzze forever."],
        ["brass", "Not if somebody sews it up first! Patch, you've been eating thread since the day we met."],
        ["patch", "...That's what it was for?"],
        ["rose", "Run, darling. Through the teeth. We'll hold the edges together."]],
      build: [
        [".", 2, 3, 88, 10], ["S", 2, 3, 3, 10],
        ["o", 15, 7, 1, 1, 1], ["o", 24, 8, 1, 1, 1], ["1", 29, 3, 1, 10], ["C", 30, 3, 2, 10, 1],
        ["y", 38, 7, 1, 1, 2], ["p", 47, 8, 1, 1, 2], ["2", 54, 3, 1, 10], ["C", 55, 3, 2, 10, 2],
        ["p", 60, 3, 1, 1, 3], ["y", 71, 3, 1, 1, 3], ["y", 60, 12, 1, 1, 3], ["p", 71, 12, 1, 1, 3], ["3", 74, 3, 1, 10], ["C", 75, 3, 2, 10, 3],
        ["o", 81, 3, 1, 1, 4], ["o", 81, 12, 1, 1, 4], ["E", 88, 3, 2, 10]],
      says: [
        [2, 3, 3, 10, "brass", "The teeth open in a wave! Run with it, lad!"],
        [30, 3, 2, 10, "rose", "They've brought our own buttons into it. Turn as you run!"],
        [55, 3, 2, 10, "zip", "Round and round and round you go."],
        [75, 3, 2, 10, "patch", "Last stitch. For both sides."],
        [86, 3, 2, 10, "zip", "No! Not the seam!"]],
      foes: all(teeth(7, 27, 3, 12), teeth(33, 52, 3, 12), curtain("b", 36, 3, 12), curtain("a", 41, 3, 12), curtain("b", 46, 3, 12), curtain("a", 50, 3, 12),
        wheel(["a", "b", "x"], 65.5, 7.5, 1, 5, 6, 480), 
        slide("a", 78, 86, 3, 12, 240, 0), slide("b", 78, 86, 3, 12, 240, 0.5), [go("x", [82, 5], [82, 10], 120)]),
      end: [
        ["brass", "He's done it. The coat's in one piece!"],
        ["rose", "And who, exactly, is going to apologise first?"],
        ["brass", "...I may have shouted."],
        ["rose", "I may have enjoyed it."],
        ["zip", "What about me?"],
        ["patch", "There's a trouser fly on the next hanger. They're hiring."],
        ["brass", "Turncoat, they called you. What should we call you now?"],
        ["patch", "Patch is fine. I'm the bit that holds it together."]] }
  ];

  root.STORY = STORY;
  if (typeof module !== "undefined") module.exports = STORY;
})(typeof window !== "undefined" ? window : globalThis);
