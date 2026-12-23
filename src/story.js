/* Story mode. Levels here can be any size and are built from blocks:
     [tile, column, row, width, height, zone]   later blocks cover earlier ones
   Pellets, tears and checkpoints carry the zone they belong to. Lock "1" opens when zone 1 is done, and so on.
   Tiles: "t" tear to sew, "u" tear you may sew, "N" pincushion, "g" gold button. The rest are explained in levels.js.
   scene plays before the level and end after it: [who, text]. "coat" shows the coat as it is so far.
   says are lines spoken while you play: [column, row, width, height, who, text].
   dark: how far Patch can see, in tiles. whole: the zone after which Patch wears both colours at once.

   The plot. Nani's coat must be in one piece by sunrise, when Tara leaves for the mountains, or it goes in the
   rag bag. It came apart down the front, and the Yellow and Pink buttons have blamed each other ever since.
   Patch, a scrap with a side of each colour, wants to belong to one of them and spies for both. In fact Nani
   unpicked the coat herself, to let it out for Tara, and cut Patch to join the halves. Her hands got too shaky to
   finish. The Zip was bought to do the job instead and has kept the war going, because a coat with buttons has
   no use for a zip. Patch stops trying to pick a side, and becomes the seam. */
(function (root) {
  "use strict";
  var M = root.MAKE || require("./levels.js").MAKE;
  var curtain = M.curtain, slide = M.slide, go = M.go, circuit = M.circuit, beat = M.beat, teeth = M.teeth, wheel = M.wheel;
  function all() { return Array.prototype.concat.apply([], arguments); }
  /* The Zip's slider: a big steel lump on a rail. */
  function slider(pts, T, at) { return { k: "x", path: pts, loop: pts.length > 2, T: T, at: at || 0, r: 17 }; }

  var STORY = [
    { name: "Fitting Room", par: 12, turns: 0, size: [42, 14],
      scene: [
        ["coat", "Nani's shop, the last night of autumn. On the back hook hangs a coat in two halves."],
        ["nani", "Tara leaves for the mountains at sunrise. If it isn't in one piece by then, it goes in the rag bag."],
        ["nani", "My hands won't do small stitches any more. Goodnight, old coat."],
        ["coat", "The light goes out. Things that were lying still get up."],
        ["brass", "You there! On the floor! Name and button number!"],
        ["patch", "Patch. I don't think I'm a button."],
        ["brass", "Then what ARE you?"],
        ["patch", "I was hoping somebody would tell me."]],
      build: [
        [".", 2, 5, 38, 4], ["S", 2, 5, 3, 4],
        ["o", 8, 5, 1, 1, 1], ["o", 11, 8, 1, 1, 1], ["o", 14, 6, 1, 1, 1], ["1", 17, 5, 1, 4], ["C", 18, 5, 2, 4, 1],
        ["o", 25, 6, 1, 1, 2], ["2", 29, 5, 1, 4], ["C", 30, 5, 1, 4, 2],
        ["o", 35, 7, 1, 1, 3], ["E", 38, 5, 2, 4],
        [".", 24, 3, 2, 2], ["g", 24, 3, 1, 1, 2]],
      says: [
        [2, 5, 4, 4, "brass", "Stick, arrows or WASD. Left foot, right foot. You have no feet. Improvise."],
        [6, 5, 4, 4, "brass", "Loose thread on the floor! Pick it up. Doors open when a room is tidy."],
        [13, 5, 4, 4, "brass", "Good. A tidy scrap is a useful scrap."],
        [18, 5, 2, 4, "brass", "A checkpoint. If you come apart, this is where we put you back together."],
        [21, 5, 2, 4, "brass", "Pink buttons! They tore this coat. They will tear you. Go when they've passed."],
        [30, 5, 2, 4, "brass", "A whole wall of us! But we're Yellow, and so are you. Walk right through."],
        [35, 5, 3, 4, "patch", "They let me in. Is this what belonging is?"]],
      foes: all([go("b", [22, 5], [22, 8], 160, 0), go("b", [27, 8], [27, 5], 160, 0)], curtain("a", 33, 5, 8)) },

    { name: "Two Faces", par: 14, turns: 5, size: [48, 14],
      scene: [
        ["brass", "Good walking. We Yellows hold the left half. The Pinks hold the right. One night the front tore open, and it was THEM."],
        ["patch", "Did anybody see it happen?"],
        ["brass", "It was dark. What's that on your back?"],
        ["patch", "My other side. It's pink."],
        ["brass", "PINK?! ...Wait. You could stroll through their lines like you owned them."],
        ["brass", "Spy for me, Patch. When we win, I'll have you sewn on with the rest of us."],
        ["patch", "Sewn on? For good?"],
        ["brass", "Double thread."]],
      build: [
        [".", 2, 4, 44, 6], ["S", 2, 4, 3, 6],
        ["o", 11, 6, 1, 1, 1], ["1", 14, 4, 1, 6], ["C", 15, 4, 2, 6, 1],
        ["o", 23, 5, 1, 1, 2], ["o", 23, 8, 1, 1, 2], ["2", 29, 4, 1, 6], ["C", 30, 4, 2, 6, 2],
        ["b", 34, 4, 1, 6], ["p", 37, 6, 1, 1, 3], ["a", 40, 4, 1, 6], ["E", 44, 4, 2, 6],
        [".", 25, 10, 1, 2], ["g", 25, 11, 1, 1, 2]],
      says: [
        [2, 4, 5, 6, "brass", "That wall is Pink. Press A, or Space, and turn your coat before you touch it."],
        [10, 4, 3, 6, "brass", "Ha! They saluted you!"],
        [15, 4, 2, 6, "brass", "Now they're mixed. Turn in the gaps, not on top of them."],
        [30, 4, 3, 6, "brass", "Striped gates only open for their own colour."],
        [36, 4, 2, 6, "brass", "Pink thread. You have to be Pink to pick it up. Disgusting."],
        [41, 4, 2, 6, "patch", "It's the same thread, sir."]],
      foes: all(curtain("b", 9, 4, 9), curtain("b", 19, 4, 9), curtain("a", 22, 4, 9), curtain("b", 25, 4, 9), curtain("a", 28, 4, 9),
        [go("a", [36, 4], [36, 9], 120), go("a", [38, 9], [38, 4], 120)]) },

    { name: "Spy School", par: 24, turns: 2, size: [60, 14],
      scene: [
        ["rose", "Bonsoir, little scrap. You walk like a Yellow and blush like a Pink."],
        ["patch", "Are you the one who tore the coat?"],
        ["rose", "Moi? The Yellows tore it, chéri. Brass pulled too hard. He always does."],
        ["rose", "Spy for me instead. When we win, I'll have you sewn over the heart. The best spot on any coat."],
        ["patch", "He offered me double thread."],
        ["rose", "Then take both jobs, and learn the things he can't teach you."]],
      build: [
        [".", 2, 4, 56, 6], ["S", 2, 4, 3, 6],
        ["B", 7, 4, 2, 6], ["o", 13, 7, 1, 1, 1], ["1", 16, 4, 1, 6], ["C", 17, 4, 2, 6, 1],
        ["o", 25, 5, 1, 1, 2], ["o", 28, 8, 1, 1, 2], ["2", 32, 4, 1, 6], ["C", 33, 4, 2, 6, 2],
        [".", 38, 2, 10, 10], ["y", 38, 2, 1, 1, 3], ["p", 47, 2, 1, 1, 3], ["p", 38, 11, 1, 1, 3], ["y", 47, 11, 1, 1, 3], ["3", 49, 4, 1, 6], ["C", 50, 4, 2, 6, 3],
        ["o", 54, 6, 1, 1, 4], ["E", 56, 4, 2, 6],
        [".", 43, 12, 2, 1], ["g", 43, 12, 1, 1, 3]],
      says: [
        [2, 4, 4, 6, "rose", "Fresh dye on the floor. Step in it and it picks your colour for you."],
        [9, 4, 2, 6, "rose", "Now you're Pink, and that wall is not. Turn!"],
        [17, 4, 2, 6, "rose", "These change sides on the beat. When they go hollow, turn with them."],
        [33, 4, 3, 6, "rose", "Ah, the revolving door. Walk with it, turn as it passes. Never fight it."],
        [44, 4, 4, 6, "patch", "Two bosses, two promises. What could go wrong?"],
        [50, 4, 2, 6, "rose", "One last thing. The steel ones are nobody's friend. Not ours. Not theirs."],
        [55, 4, 1, 6, "patch", "Then whose are they?"]],
      foes: all(curtain("a", 11, 4, 9), beat("a", 21, 30, 4, 9, 120), wheel(["a", "b"], 42.5, 6.5, 1, 4, 4, 240),
        curtain("b", 52, 4, 9), [go("x", [53, 4], [53, 9], 120), go("x", [55, 9], [55, 4], 120)]) },

    { name: "Enemy Lines", par: 48, turns: 7, size: [48, 28],
      scene: [
        ["coat", "Between the two halves lies the gap. Both sides call it no man's land."],
        ["brass", "Something in there is chewing up my patrols. Find out what the Pinks have built."],
        ["rose", "Something in there is eating my girls. Find out what the Yellows have built."],
        ["patch", "You both... never mind. I'm going."]],
      build: [
        [".", 2, 16, 20, 10], ["S", 2, 16, 2, 10], ["o", 9, 17, 1, 1, 1], ["o", 20, 24, 1, 1, 1], ["#", 7, 20, 3, 2], ["#", 14, 20, 3, 2],
        [".", 10, 12, 3, 4], ["1", 10, 15, 3, 1], ["C", 10, 13, 3, 2, 1],
        [".", 2, 2, 20, 10], ["p", 2, 2, 1, 1, 2], ["y", 21, 11, 1, 1, 2], ["o", 11, 6, 1, 1, 2], ["#", 5, 5, 4, 3], ["#", 15, 5, 4, 3],
        [".", 22, 5, 4, 3], ["2", 22, 5, 1, 3], ["C", 23, 5, 2, 3, 2],
        [".", 26, 2, 20, 10], ["b", 31, 2, 1, 10], ["a", 40, 2, 1, 10], ["o", 28, 10, 1, 1, 3], ["y", 36, 3, 1, 1, 3], ["p", 44, 3, 1, 1, 3],
        [".", 34, 12, 3, 4], ["3", 34, 12, 3, 1], ["C", 34, 13, 3, 2, 3],
        [".", 26, 16, 20, 10], ["o", 27, 24, 1, 1, 4], ["o", 27, 17, 1, 1, 4], ["o", 40, 25, 1, 1, 4], ["E", 44, 16, 2, 10],
        ["g", 35, 21, 1, 1, 4]],
      says: [
        [2, 16, 3, 10, "brass", "Two sweeps, one of each. Turn between them."],
        [10, 13, 3, 2, "patch", "Pinks on one side, Yellows on the other. They're both guarding against nothing."],
        [23, 5, 2, 3, "rose", "Eyes open. Pink gate, Yellow gate, and patrols in between."],
        [34, 13, 3, 2, "patch", "That's no button. And something's stuck in the middle of it. It's shining."],
        [43, 16, 1, 10, "needle", "Oi! Scrap! Down here!"]],
      foes: all(slide("a", 5, 12, 16, 25, 160, 0), slide("b", 12, 20, 16, 25, 160, 0.5),
        circuit(["b", "a"], [[3, 3], [20, 3], [20, 10], [3, 10]], 10, 480), circuit(["x"], [[10, 4], [13, 4], [13, 9], [10, 9]], 2, 160),
        [go("a", [33, 2], [33, 11], 160), go("a", [35, 11], [35, 2], 160), go("b", [38, 2], [38, 11], 160), go("x", [37, 11], [37, 5], 120),
         go("b", [42, 2], [42, 11], 120), go("a", [43, 11], [43, 2], 160), go("a", [29, 2], [29, 11], 120)],
        wheel(["a", "b"], 35.5, 21, 1, 4, 6, 240), curtain("b", 42, 16, 25)),
      end: [
        ["needle", "Thank you. I've been stuck in that floor since the coat came apart."],
        ["patch", "You're a needle."],
        ["needle", "I'm THE needle. I sewed every stitch of this coat. And you've got thread all over you."],
        ["needle", "Patch, was it? How would you like to do something about that gap?"]] },

    { name: "The Pincushion", par: 24, turns: 1, size: [70, 14],
      scene: [
        ["needle", "Never mind who tore it. Torn is torn. It wants sewing, and I can't pull my own thread."],
        ["patch", "I'm just a scrap."],
        ["needle", "You're cloth with thread in it and somewhere to be. That's most of a tailor."],
        ["needle", "Take a pin from a cushion. Then go straight at the tear, and don't stop halfway."]],
      build: [
        [".", 2, 4, 66, 6], ["S", 2, 4, 3, 6],
        ["N", 8, 6, 2, 2], ["t", 13, 4, 1, 6, 1], ["o", 17, 5, 1, 1, 1], ["1", 19, 4, 1, 6], ["C", 20, 4, 2, 6, 1],
        ["N", 24, 6, 2, 2], ["o", 29, 5, 1, 1, 2], ["N", 31, 6, 2, 2], ["t", 35, 4, 2, 6, 2], ["2", 40, 4, 1, 6], ["C", 41, 6, 2, 2, 2],
        [".", 31, 1, 2, 2], ["u", 31, 3, 2, 1, 2], ["g", 31, 1, 1, 1, 2],
        ["#", 41, 4, 2, 2], ["#", 41, 8, 2, 2], [".", 43, 1, 11, 12], ["t", 43, 4, 11, 1, 3], ["t", 43, 9, 11, 1, 3], ["N", 48, 6, 1, 2],
        ["y", 53, 1, 1, 1, 3], ["p", 43, 12, 1, 1, 3], ["#", 54, 4, 2, 2], ["#", 54, 8, 2, 2], ["3", 54, 6, 1, 2], ["C", 55, 6, 2, 2, 3],
        ["N", 58, 6, 1, 2], ["o", 63, 8, 1, 1, 4], ["E", 66, 4, 2, 6]],
      says: [
        [2, 4, 5, 6, "needle", "That red cushion is full of pins. Walk over it to take one."],
        [9, 4, 3, 6, "needle", "Now face the tear and press B, or Shift. Through you go!"],
        [14, 4, 3, 6, "needle", "Look behind you. That's sewn. Nothing in this coat can open it again."],
        [20, 4, 2, 6, "needle", "While you're stitching, nothing can touch you. Not even steel. One pin, one stitch."],
        [30, 4, 3, 6, "patch", "There's something gold up there..."],
        [43, 6, 3, 2, "needle", "Two tears, one cushion. Come back for another pin."],
        [55, 6, 2, 2, "needle", "Last one. Stitch the steel, then watch your colour. You've two talents now. Use both."]],
      foes: all(curtain("x", 27, 4, 9), curtain("b", 38, 4, 9), [go("x", [44, 2], [53, 2], 240), go("x", [53, 11], [44, 11], 240)],
        [go("a", [46, 1], [46, 3], 120), go("b", [50, 10], [50, 12], 120)], curtain("x", 60, 4, 9), curtain("b", 62, 4, 9), curtain("a", 65, 4, 9)) },

    { name: "The Rose Ballroom", par: 50, turns: 2, size: [54, 28],
      scene: [
        ["patch", "The machine in the gap isn't Yellow, Madame Rose. It isn't yours either. It's steel."],
        ["rose", "Steel... There were steel guests at my last ball. Nobody would say who invited them."],
        ["patch", "I'd like to come to this one."],
        ["rose", "You'll need to dance. Everything turns one way, and the middle turns the other. Sew what you can on the way round."]],
      build: [
        [".", 2, 12, 8, 4], ["S", 2, 12, 3, 4],
        [".", 10, 3, 22, 22], ["y", 10, 3, 1, 1, 1], ["p", 31, 24, 1, 1, 1], ["g", 20, 13, 1, 1, 1],
        [".", 27, 1, 3, 1], ["t", 27, 2, 3, 1, 1], [".", 12, 26, 3, 1], ["t", 12, 25, 3, 1, 1], ["N", 31, 7, 1, 2], ["N", 10, 19, 1, 2],
        ["1", 32, 12, 1, 4], [".", 33, 12, 19, 4], ["C", 33, 12, 2, 4, 1],
        ["N", 35, 13, 1, 2], ["t", 42, 12, 1, 4, 2], ["y", 40, 12, 1, 1, 2], ["p", 45, 15, 1, 1, 2], ["E", 50, 12, 2, 4]],
      says: [
        [5, 12, 4, 4, "rose", "Go round with the dance, chéri. Turn when a partner passes you."],
        [26, 3, 6, 4, "needle", "There's a tear up here, in the hem of the ballroom. And a cushion."],
        [33, 12, 2, 4, "patch", "The steel ones were talking. 'Keep them fighting till sunrise, and the Zip gets the coat.'"],
        [47, 12, 2, 4, "rose", "A zip? In MY coat?"]],
      foes: all(wheel(["a", "b"], 20.5, 13.5, 6, 10, 8, 480), wheel(["b", "a"], 20.5, 13.5, 1, 4, 4, 240, -1),
        beat("a", 37, 42, 12, 15, 80), beat("b", 43, 48, 12, 15, 80)) },

    { name: "The Dye Works", par: 52, turns: 6, size: [24, 46],
      scene: [
        ["patch", "There's a zip. It wants the war to last till sunrise, so neither of you can close the coat."],
        ["brass", "A likely story! Bring me proof. On paper. With a stamp."],
        ["needle", "The Dye Works keeps a ticket for every job this shop ever did. Top floor."],
        ["patch", "Of course it's the top floor."]],
      build: [
        [".", 2, 39, 20, 5], ["S", 2, 39, 3, 5], ["B", 7, 39, 2, 5], ["o", 12, 41, 1, 1, 1], ["A", 14, 39, 2, 5], ["o", 21, 43, 1, 1, 1],
        [".", 19, 36, 3, 3], ["1", 19, 38, 3, 1], ["C", 19, 36, 3, 2, 1],
        [".", 2, 31, 20, 5], ["B", 6, 31, 11, 5], ["o", 11, 33, 1, 1, 2], ["y", 3, 35, 1, 1, 2],
        [".", 2, 28, 3, 3], ["2", 2, 30, 3, 1], ["C", 2, 28, 3, 2, 2],
        [".", 2, 23, 20, 5], ["A", 7, 23, 2, 5], ["B", 11, 23, 2, 5], ["A", 15, 23, 2, 5], ["o", 10, 23, 1, 1, 3], ["p", 13, 27, 1, 1, 3], ["o", 20, 27, 1, 1, 3],
        [".", 19, 20, 3, 3], ["3", 19, 22, 3, 1], ["C", 19, 20, 3, 2, 3],
        [".", 2, 12, 20, 8], ["B", 12, 12, 6, 8], ["A", 6, 12, 6, 8], ["o", 17, 12, 1, 1, 4], ["o", 6, 19, 1, 1, 4], ["o", 6, 12, 1, 1, 4],
        [".", 2, 9, 3, 3], ["4", 2, 11, 3, 1], ["C", 2, 9, 3, 2, 4],
        [".", 2, 3, 20, 6], ["b", 9, 3, 1, 6], ["a", 15, 3, 1, 6], ["N", 3, 3, 1, 2], ["t", 12, 3, 1, 6, 5], ["o", 18, 3, 1, 1, 5], ["E", 20, 3, 2, 6],
        ["g", 11, 15, 1, 1, 4]],
      says: [
        [2, 39, 4, 5, "patch", "Pink puddle, yellow wall. Yellow puddle, pink wall. Who designed this?"],
        [19, 36, 3, 2, "patch", "One floor down. I mean up."],
        [2, 28, 3, 2, "patch", "A ticket. 'One zip, extra large. For the old coat.' So that's true."],
        [19, 20, 3, 2, "needle", "Keep climbing. There's an older one."],
        [2, 9, 3, 2, "patch", "'Unpick down the front. Let out for Tara.' Signed... Nani?"]],
      foes: all(curtain("a", 11, 39, 43), curtain("b", 18, 39, 43),
        [go("a", [8, 31], [8, 35], 120), go("a", [10, 35], [10, 31], 120), go("a", [13, 31], [13, 35], 120), go("a", [15, 35], [15, 31], 120), go("x", [5, 31], [5, 35], 80)],
        slide("b", 5, 10, 23, 27, 160, 0), slide("a", 12, 18, 23, 27, 160, 0.5),
        wheel(["a", "b"], 11.5, 15.5, 1, 3, 4, 240),
        slide("a", 5, 8, 3, 8, 120, 0), [go("x", [11, 3], [11, 8], 120), go("x", [13, 8], [13, 3], 120)], slide("b", 16, 19, 3, 8, 120, 0)),
      end: [
        ["patch", "Nobody tore it. Nani unpicked it herself, to make it bigger for Tara. It was never a war."],
        ["brass", "Impossible. Who told you to go looking for that? Rose?"],
        ["rose", "Rose? He works for ME, you brass doorknob."],
        ["brass", "He works for ME!"],
        ["patch", "I... said yes to both of you."],
        ["brass", "Turncoat."],
        ["rose", "Turncoat."],
        ["coat", "They agree on something at last. They drop Patch down a hole in the pocket."]] },

    { name: "The Lining", par: 55, turns: 3, size: [44, 30], dark: 4.6,
      scene: [
        ["coat", "Inside the lining there is no left and no right. It is very dark."],
        ["patch", "I only wanted to be on a side."],
        ["needle", "I fell down the same hole. I'm a needle. I go where thread goes."],
        ["patch", "There's nobody down here to be useful to."],
        ["needle", "Then let's just sew. It helps. It's all I've ever done about anything."]],
      build: [
        [".", 2, 2, 16, 6], ["S", 2, 2, 2, 6], ["y", 9, 2, 1, 1, 1], ["p", 14, 7, 1, 1, 1], ["1", 18, 4, 1, 2], ["C", 19, 4, 2, 2, 1],
        [".", 21, 2, 20, 12], ["N", 22, 12, 1, 2], ["t", 36, 2, 1, 12, 2], ["o", 28, 2, 1, 1, 2], ["o", 40, 3, 1, 1, 2],
        ["2", 38, 14, 3, 1], ["C", 38, 15, 3, 1, 2],
        [".", 21, 16, 20, 12], ["N", 39, 26, 1, 2], ["t", 27, 16, 1, 12, 3], ["y", 33, 27, 1, 1, 3], ["o", 23, 27, 1, 1, 3],
        ["N", 22, 17, 1, 1], [".", 23, 29, 1, 1], ["u", 23, 28, 1, 1, 3], ["g", 23, 29, 1, 1, 3],
        ["3", 20, 20, 1, 3], ["C", 18, 20, 2, 3, 3],
        [".", 2, 16, 16, 12], ["#", 7, 20, 6, 4], ["y", 16, 26, 1, 1, 4], ["p", 3, 26, 1, 1, 4], ["E", 2, 16, 3, 2]],
      says: [
        [2, 2, 3, 6, "needle", "Listen for them. You can see their eyes if you look."],
        [19, 4, 2, 2, "patch", "There are chalk marks on the wall. A shape, drawn round and round."],
        [37, 2, 4, 12, "patch", "It's square. It's... my size."],
        [38, 15, 3, 1, "needle", "Read the label, Patch. 'Joining piece. One side of each.'"],
        [18, 20, 2, 3, "patch", "She didn't cut me off the coat. She cut me FOR the coat. I'm not on a side."],
        [13, 16, 4, 4, "needle", "You're the seam. Took you long enough."],
        [5, 17, 3, 3, "patch", "There's light up there. And a very angry sergeant."]],
      foes: all(slide("b", 5, 10, 2, 7, 240, 0), slide("a", 11, 16, 2, 7, 240, 0.5),
        wheel(["a", "b", "x"], 29.5, 7.5, 1, 4, 3, 480), [go("x", [38, 4], [38, 11], 160)],
        wheel(["b", "a"], 34, 21.5, 1, 4, 4, 240, -1), [go("a", [25, 16], [25, 27], 240), go("b", [24, 27], [24, 16], 240)],
        circuit(["a", "b", "x"], [[4, 18], [15, 18], [15, 25], [4, 25]], 9, 480)) },

    { name: "The Button Factory", par: 40, turns: 2, size: [84, 14],
      scene: [
        ["brass", "...You're back. Listen. My patrol walked over one of your seams tonight. It held. They met a Pink on the other side."],
        ["rose", "They shared a joke, chéri. A bad one. Nobody died."],
        ["patch", "I'm not spying for either of you any more."],
        ["brass", "No. We rather thought we might work for you."],
        ["rose", "The Zip keeps its slider under the old Button Factory. We'll run the line. You get through it."],
        ["needle", "One hour to sunrise. No pressure."]],
      build: [
        [".", 2, 3, 80, 8], ["S", 2, 3, 2, 8],
        ["y", 11, 3, 1, 1, 1], ["y", 15, 10, 1, 1, 1], ["1", 19, 3, 1, 8], ["C", 20, 3, 2, 8, 1],
        ["y", 27, 10, 1, 1, 2], ["p", 34, 3, 1, 1, 2], ["2", 39, 3, 1, 8], ["C", 40, 3, 2, 8, 2],
        ["p", 45, 3, 1, 1, 3], ["y", 52, 10, 1, 1, 3], ["p", 59, 3, 1, 1, 3], ["y", 59, 10, 1, 1, 3], ["3", 62, 3, 1, 8], ["C", 63, 3, 2, 8, 3],
        ["o", 72, 3, 1, 1, 4], ["N", 65, 6, 1, 2], ["t", 75, 3, 1, 8, 4], ["g", 52, 6, 1, 1, 3], ["E", 80, 3, 2, 8]],
      says: [
        [2, 3, 3, 8, "brass", "Listen for the tick. Hollow means turn."],
        [20, 3, 2, 8, "rose", "Conveyors. They only carry their own."],
        [40, 3, 2, 8, "patch", "Three gears. All different."],
        [63, 3, 2, 8, "needle", "Presses, and a tear behind them. Take a pin with you."],
        [78, 3, 2, 8, "zip", "Zzzzo. The little ssseam."]],
      foes: all(beat("a", 6, 11, 3, 10, 80), beat("b", 12, 17, 3, 10, 80),
        slide("a", 23, 37, 3, 10, 240, 0), slide("b", 23, 37, 3, 10, 240, 0.5), [go("x", [30, 3], [30, 10], 120)],
        wheel(["a", "b"], 45.5, 6.5, 1, 3, 4, 240), wheel(["b", "a"], 52, 6.5, 1, 3, 4, 240, -1), wheel(["a", "b", "b"], 58.5, 6.5, 1, 3, 6, 240),
        [0, 1, 2].reduce(function (o, i) {
          var c = 67 + i * 4; // steel presses: the gap in each one is at the top, then the bottom
          for (var r = 0; r < 5; r++) o.push(go("x", [c, 3 + r], [c, 6 + r], 160, i / 2));
          return o;
        }, []), curtain("a", 69, 3, 10), curtain("b", 73, 3, 10), curtain("a", 77, 3, 10)) },

    { name: "The Zip", par: 48, turns: 5, size: [102, 16], whole: 3,
      scene: [
        ["zip", "I have been in that drawer for ssseven years. Three coatsss. Three timesss they sssent me back."],
        ["zip", "If the buttonsss make up, nobody needsss a zip. It isss the rag bag for me. So. No sssewing."],
        ["patch", "You could have just said."],
        ["zip", "Who listensss to a ZIP?"],
        ["needle", "Three tears down his track, Patch, and then the front of the coat. Sunrise in minutes."],
        ["patch", "Brass on the left. Rose on the right. I've got the middle."]],
      build: [
        [".", 2, 3, 98, 10], ["S", 2, 3, 3, 10],
        ["o", 15, 7, 1, 1, 1], ["o", 24, 8, 1, 1, 1], ["1", 29, 3, 1, 10], ["C", 30, 3, 2, 10, 1],
        ["y", 38, 7, 1, 1, 2], ["p", 47, 8, 1, 1, 2], ["2", 54, 3, 1, 10], ["C", 55, 3, 2, 10, 2],
        ["N", 58, 7, 1, 2], ["N", 73, 7, 1, 2], ["t", 65, 3, 1, 4, 3], ["t", 65, 9, 1, 4, 3], ["y", 71, 3, 1, 1, 3], ["p", 60, 12, 1, 1, 3],
        ["3", 75, 3, 1, 10], ["C", 76, 3, 2, 10, 3],
        ["N", 80, 7, 1, 2], ["t", 87, 3, 1, 10, 4], ["N", 89, 7, 1, 2], ["t", 94, 3, 2, 10, 4], ["g", 91, 3, 1, 1, 4], ["E", 97, 3, 3, 10]],
      says: [
        [2, 3, 3, 10, "brass", "His teeth open in a wave! Run with it, lad!"],
        [30, 3, 2, 10, "rose", "He's dragged our own buttons into it. Turn as you run!"],
        [55, 3, 2, 10, "zip", "Mind the ssslider. It hasss never missed."],
        [66, 3, 3, 10, "needle", "His track's coming shut! Sew both ends!"],
        [76, 3, 2, 10, "brass", "Yellows, with Patch!"],
        [78, 3, 2, 10, "rose", "Pinks, with Patch!"],
        [80, 3, 2, 10, "patch", "Both sides. At once. Oh, that's what I'm for."],
        [88, 3, 2, 10, "needle", "One more. Down the front. Straight and true."]],
      foes: all(teeth(7, 27, 3, 12), teeth(33, 52, 3, 12), curtain("b", 36, 3, 12), curtain("a", 41, 3, 12), curtain("b", 46, 3, 12), curtain("a", 50, 3, 12),
        [slider([[60, 4], [71, 4], [71, 11], [60, 11]], 480)], wheel(["a", "b"], 65.5, 7.5, 2, 5, 4, 480, -1),
        curtain("a", 79, 3, 12), curtain("b", 81, 3, 12), curtain("a", 83, 3, 12), curtain("b", 84, 3, 12), curtain("a", 88, 3, 12), curtain("b", 90, 3, 12), curtain("a", 92, 3, 12), curtain("b", 93, 3, 12),
        [slider([[85, 4], [85, 11]], 160), slider([[91, 11], [91, 5]], 120)]),
      end: [
        ["coat", "The last stitch goes in. For the first time in seven years, the coat has a front."],
        ["zip", "Ssso that isss that. I will sssee myself to the rag bag."],
        ["patch", "There's a pocket on the inside, by the heart. It's got a hole in it. I know. I fell through it."],
        ["needle", "A pocket like that wants something that opens and shuts."],
        ["zip", "...Me?"],
        ["brass", "Well, don't dawdle, man. Fall in!"],
        ["rose", "Patch. We each promised you a place. Where would you like to be sewn?"],
        ["patch", "I'm already there."]] }
  ];

  /* After the credits line. The coat is finished either way; the gold buttons decide how it closes. */
  STORY.sunrise = function (gold) {
    var full = gold >= STORY.length;
    return [
      ["nani", "Who... who did this? Look at the seam. That's my stitch. That's my own stitch."],
      ["tara", "Nani! It fits! What's this bit in the middle, with a side of each colour?"],
      ["nani", "That's the piece that holds it together."],
      full ? ["tara", "And it's got all ten gold buttons! You said they were lost!"]
        : ["tara", gold ? "It's got " + gold + " gold button" + (gold === 1 ? "" : "s") + " and some safety pins. I like the pins." : "There aren't any buttons. Just safety pins, all the way down. I love it."],
      full ? ["nani", "I looked for those for seven years. Go on, do them up. All the way to the top."]
        : ["nani", "The other gold ones are still in there somewhere, I expect. They always turn up."],
      ["coat", full ? "Tara goes out into the first snow, buttoned up to the chin. Nobody in the coat is cold." : "Tara goes out into the first snow. Nobody in the coat is cold."]];
  };

  root.STORY = STORY;
  if (typeof module !== "undefined") module.exports = STORY;
})(typeof window !== "undefined" ? window : globalThis);
