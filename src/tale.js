/* What people say in story mode, one entry for each chapter in story.js.

   scene and end play before and after the chapter. goals are shown under the screen, one for each checkpoint reached.
   says are passing remarks: [column, row, width, height, who, text, mood].
   folk stand in the level: at is where, near is how close you must come. The game stops while they talk. again is
   what they mutter if you come back. asks work the same way without anybody drawn.
   photo is the memory inside the chapter's gold button.

   In a list of lines, "@name" changes the picture and the rest are [who, text, mood, only if].
   "Only if" reads like "moth=0": the first answer was given to the question called moth.
   In text, *stars* shake, _lines_ sway and | is a pause.
   { who, q, options } is a question. With right, any other answer plays no and sends Patch back a checkpoint. With key,
   the answer is remembered. Some answers bring help later: see help in story.js.

   What really happened. The coat began as two things that belonged to Meera, Nani's daughter: her yellow raincoat and
   her pink festival skirt. Seven years ago Meera took a doctor's post in the mountains and wanted to take her baby,
   Tara. Nani said it was no place for a child. They both had hold of the coat, and it came apart down the front. Meera
   went into the snow without it and Tara stayed "until spring". Every autumn since, Nani has cut and sewn the coat to
   fit Tara, and every autumn she has unpicked the last seam in the night: once it is finished, Tara can go. Meera's letters are in the
   drawer, unopened. The Zip has lain beside them for seven years. It isn't jealous. It thinks that if the coat closes, Nani
   will be alone, and that a coat in two halves is the kindest thing it can give her. Brass and Rose are
   the same quarrel, still going on in the cloth. */
(function (root) {
  "use strict";
  var TALE = [
    { // 1. Fitting Room
      goals: ["Find out where you are", "Find the parade ground", "Join the Yellows"],
      scene: ["@shop",
        ["coat", "Nani's shop. The last night of autumn."],
        ["tara", "Is it done, Nani? The bus is at sunrise.", "happy"],
        ["nani", "Nearly. Bed, now. You've a mountain to climb tomorrow."],
        ["tara", "You said nearly last year.", "sad"],
        ["nani", "...|So I did.", "soft"],
        ["nani", "Listen to me, coat. In one piece by morning, or it's the rag bag. I can't do another year of this.", "tired"],
        "@dark",
        ["coat", "The light goes out. A scrap of cloth slides off the table and lands on the floor of the coat."],
        ["coat", "It is yellow on one side and pink on the other. |It sits up."],
        "@yellow",
        ["brass", "*You there!* On the floor! State what you are!", "shock"],
        ["patch", "I was hoping somebody would tell me."],
        { who: "brass", q: "Well, what do you FEEL like?", key: "self", options: ["A button", "A scrap", "I don't know yet"], replies: [
          [["brass", "Ha! Flattering. You've no holes, lad.", "happy"]],
          [["brass", "Scraps get swept up. I'd keep that to yourself.", "tired"]],
          [["brass", "Hm. Honest. It'll get you nowhere.", "smug"]]] },
        ["patch", "It says 'Patch' on this chalk mark. Is that a name?"],
        ["brass", "It is now. The parade ground's that way. There'll be a password. *Ask around.*"]],
      folk: [
        { who: "thimble", at: [6, 5], near: [5, 5, 2, 4], lines: [
          ["thimble", "Oh! You made me jump. I live on Nani's finger, usually."],
          ["thimble", "Going to see the Sergeant? He'll want the password. It's _double thread_. It's the strongest thing he can think of."],
          ["patch", "Thank you. Do you know what I am?"],
          ["thimble", "I know what you're _for_. But I'm not to say. She made me promise.", "sad"]],
          again: "The password's 'double thread', dear." }],
      asks: [
        { near: [18, 5, 2, 4], lines: [["brass", "Halt! Nobody crosses this line without the password.", "angry"]],
          ask: { who: "brass", q: "What holds a button on for life?", options: ["Good manners", "Double thread", "A safety pin"], right: 1,
            yes: [["brass", "Correct! *Stand up straight.* This is a checkpoint. If you come apart, this is where we put you back together.", "happy"]],
            no: [["brass", "Wrong! Back to the start. Try *talking* to people, lad.", "angry"]] } }],
      says: [
        [2, 5, 3, 4, "brass", "Stick, arrows or WASD. Left foot, right foot. You have no feet. Improvise."],
        [7, 5, 4, 4, "brass", "Loose thread on the floor! Pick it up. Doors open when a room is tidy."],
        [21, 5, 1, 4, "brass", "Pink buttons! They tore this coat. They will tear you. Go when they've passed.", "angry"],
        [30, 5, 2, 4, "brass", "A whole wall of us! But we're Yellow, and so are you. Walk right through."],
        [35, 5, 3, 4, "patch", "They moved over for me. Is this what belonging is?", "happy"]],
      photo: [["coat", "Inside the gold button there is a photograph."],
        ["coat", "A lamp, a sewing machine, and Nani with dark hair. She is making a raincoat, very small and very yellow."],
        ["patch", "That yellow. That's _this_ yellow."]]
    },
    { // 2. Two Faces
      goals: ["Turn your coat", "Get past the Pink sentry", "Reach Madame Rose"],
      scene: ["@yellow",
        ["brass", "We Yellows hold the left half. The Pinks hold the right. Seven years ago the front tore open, and it was THEM."],
        ["patch", "Did anybody see it happen?"],
        ["brass", "It was dark. There was shouting. |Big shouting. From outside.", "sad"],
        ["brass", "...What's that on your back?"],
        ["patch", "My other side. It's pink."],
        ["brass", "*PINK?!* |...Wait. You could stroll through their lines as if you owned them.", "shock"],
        ["brass", "Spy for me, Patch. When we win, I'll have you sewn on with the rest of us.", "happy"],
        ["patch", "Sewn on? For good?"],
        ["brass", "Double thread."]],
      folk: [
        { who: "odd", at: [16, 4], near: [15, 4, 2, 6], lines: [
          ["odd", "Mind out. I'm nobody. I'm the odd button. I came off a cardigan."],
          ["patch", "Whose side are you on?"],
          ["odd", "No one's asked. |It's quiet. You get to like it. |You don't, really.", "sad"],
          ["odd", "There's a Pink sentry ahead. She only lets real Pinks by. She'll ask who won the last dance at Rose's ball."],
          ["odd", "It was the _moth_. Everyone was furious."]],
          again: "The moth won the dance. I was there. Nobody noticed." },
        { who: "bead", at: [31, 9], near: [30, 4, 2, 6], lines: [["bead", "Stop! Um. Please. You came from the Yellow side. Prove you're one of us."]],
          ask: { who: "bead", q: "Who won the last dance at the ball?", options: ["Madame Rose", "The Sergeant", "The moth"], right: 2,
            yes: [["bead", "It did! It ate my sash! |Go on through. Sorry. I'm new.", "happy"]],
            no: [["bead", "No... I'm supposed to send you back. I'm sorry! *I'm so sorry!*", "sad"]] } }],
      says: [
        [2, 4, 5, 6, "brass", "That wall is Pink. Press A, or Space, and turn your coat before you touch it."],
        [10, 4, 3, 6, "brass", "Ha! They saluted you!", "happy"],
        [17, 4, 1, 6, "brass", "Now they're mixed. Turn in the gaps, not on top of them."],
        [33, 4, 1, 6, "brass", "Striped gates only open for their own colour."],
        [36, 4, 2, 6, "brass", "Pink thread. You have to be Pink to pick it up. Disgusting.", "angry"],
        [41, 4, 2, 6, "patch", "It's the same thread, sir."]],
      photo: [["coat", "A wet street. A little girl in the yellow raincoat has both feet in one puddle."],
        ["coat", "On the back, in Nani's writing: _Meera, 5. Would not come in._"],
        ["patch", "Meera? Not Tara?"]]
    },
    { // 3. Spy School
      goals: ["Learn the dye", "Learn the beat", "Learn the revolving door", "Pass Rose's test"],
      scene: ["@pink",
        ["rose", "Bonsoir, little scrap. You walk like a Yellow and blush like a Pink."],
        ["patch", "Are you the one who tore the coat?"],
        ["rose", "*Moi?* Brass pulled, chéri. He always pulls.", "angry"],
        ["patch", "He says you did."],
        ["rose", "And that is the whole war. Seven years, and you have heard all of it.", "tired"],
        ["rose", "Spy for me instead. When we win, I'll have you sewn over the heart. The best spot on any coat."],
        { who: "patch", q: "(Two bosses now. What do I tell her?)", key: "rose", options: ["Yes", "I'll have to think", "Why do you want to win?"], replies: [
          [["rose", "So quick! You'd say yes to anybody, wouldn't you? |...I was like that.", "sad"]],
          [["rose", "Think while you walk. That's how I'll know you're clever.", "happy"]],
          [["rose", "...|Because if we stop, somebody has to say what it was about.", "soft"]]] },
        ["rose", "Come. I'll teach you what he can't."]],
      folk: [
        { who: "spool", at: [34, 4], near: [33, 4, 2, 6], lines: [
          ["spool", "Mind my thread! Forty years I've been running out and I've not run out yet."],
          ["patch", "Were you here when the coat was made?"],
          ["spool", "I was IN the making of it. It wasn't a coat to begin with. It was two things out of one girl's cupboard."],
          ["spool", "The left half was a _raincoat_. The right half was a _festival skirt_. Nani put them together so she could wear both at once."],
          ["patch", "So they weren't enemies. They were in the same cupboard."],
          ["spool", "Now walk _with_ that door, turn as it passes, and don't fight it."]],
          again: "Raincoat on the left, festival skirt on the right." }],
      asks: [
        { near: [50, 4, 2, 6], lines: [["rose", "Bien. You've learned to move. Have you learned to _listen_?"]],
          ask: { who: "rose", q: "What was my half, before it was half a coat?", options: ["A curtain", "A raincoat", "A festival skirt"], right: 2,
            yes: [["rose", "...With gold along the hem. I had forgotten anybody knew that.", "soft"], ["rose", "One last thing. The steel ones are nobody's friend. Not ours. Not theirs."], ["patch", "Then whose are they?"]],
            no: [["rose", "Non. You weren't listening. Someone down there was *talking* to you, chéri. Go back.", "smug"]] } }],
      says: [
        [2, 4, 4, 6, "rose", "Fresh dye on the floor. Step in it and it picks your colour for you."],
        [9, 4, 2, 6, "rose", "Now you're Pink, and that wall is not. Turn!"],
        [17, 4, 2, 6, "rose", "These change sides on the beat. When they go hollow, turn with them."],
        [44, 4, 4, 6, "patch", "Two bosses, two promises. What could go wrong?"]],
      photo: [["coat", "A pink skirt with a gold hem, pegged on a line in the sun."],
        ["coat", "_Meera's first festival. She danced until the hem came down._"],
        ["patch", "A raincoat and a skirt. Both hers."]]
    },
    { // 4. Enemy Lines
      goals: ["Cross no man's land", "Find out who is guarding what", "Get past the steel guard", "Reach the shining thing"],
      scene: ["@gap",
        ["coat", "Between the two halves lies the gap. Both sides call it no man's land."],
        ["brass", "Something in there is chewing up my patrols. Find out what the Pinks have built.", "angry"],
        ["rose", "Something in there is eating my girls. Find out what the Yellows have built.", "sad"],
        ["patch", "You both...| never mind. I'm going.", "tired"]],
      folk: [
        { who: "bead", at: [24, 7], near: [23, 5, 2, 3], lines: [
          ["bead", "Don't shout! It's me. From the gate. I, um. I ran away.", "sad"],
          ["bead", "I don't want to fight. I hide here and count the threads. Please don't tell the Sergeant where I am."],
          ["patch", "There's nobody fighting out here. They're all guarding against each other guarding."],
          ["bead", "There's the steel ones. They ask everybody the same thing: _what do we keep shut?_"],
          ["bead", "And you have to say _the drawer_. I don't know what drawer."]],
          again: "You say 'the drawer'. And you never saw me." },
        { who: "pin", at: [36, 14], near: [34, 13, 3, 2], lines: [["pin", "Click. Stop. Not Yellow. Not Pink. Not steel. What ARE you?"]],
          ask: { who: "pin", q: "What do we keep shut?", options: ["The gate", "The drawer", "Our mouths"], right: 1,
            yes: [["pin", "Click. The drawer. And it STAYS shut, he says. For her own good."], ["patch", "Whose own good?"], ["pin", "...Click."]],
            no: [["pin", "Wrong. Click. Out."]] } }],
      says: [
        [2, 16, 3, 10, "brass", "Two sweeps, one of each. Turn between them."],
        [10, 13, 3, 2, "patch", "Pinks on one side, Yellows on the other. They're both guarding against nothing."],
        [27, 5, 3, 4, "rose", "Eyes open. Pink gate, Yellow gate, and patrols in between."],
        [43, 16, 1, 10, "needle", "*Oi! Scrap!* Down here!", "shock"]],
      photo: [["coat", "A shop door. A tall girl in a coat that is yellow on the left and pink on the right, holding it out by the hem to show it off."],
        ["coat", "_Meera, 17. She said choose. I said why should you?_"],
        ["patch", "It was whole."]],
      end: ["@gap",
        ["needle", "Thank you. I've been stuck in that floor since the coat came apart.", "happy"],
        ["patch", "You're a needle."],
        ["needle", "I'm THE needle. Every stitch of this coat went through my eye."],
        ["patch", "Then you know who tore it."],
        ["needle", "...|I know who was holding it.", "sad"],
        ["patch", "Who?"],
        ["needle", "Ask me when you can sew. How would you like to do something about that gap?"]]
    },
    { // 5. The Pincushion
      goals: ["Sew your first tear", "Sew the double tear", "Sew both hems", "Put it all together"],
      scene: ["@yellow",
        ["brass", "Report! What did you find in the gap?"],
        ["patch", "Steel. Pins. They aren't Rose's, sir."],
        ["brass", "Rubbish. One of her girls is hiding out there, I know it. A little blue bead.", "angry"],
        { who: "brass", q: "Did you see her?", key: "bead", options: ["I didn't see anyone", "Yes. By the pink gate"], replies: [
          [["brass", "Hm. You're a bad liar, Patch. |...Dismissed.", "tired"]],
          [["brass", "Good lad! We'll fetch her in.", "happy"], ["patch", "(Why does that feel like something coming undone?)", "sad"]]] },
        "@cushion",
        ["needle", "Never mind who tore it. Torn is torn. It wants sewing, and I can't pull my own thread."],
        ["patch", "I'm just a scrap."],
        ["needle", "You're cloth with thread in it and somewhere to be. That's most of a tailor."]],
      folk: [
        { who: "thimble", at: [42, 6], near: [41, 6, 2, 2], lines: [
          ["thimble", "You're _sewing!_ Oh, look at you."],
          ["patch", "Why hasn't Nani done this already?"],
          ["thimble", "She has, dear. Every autumn. Out come the scissors and the chalk, and she sews it right to the last seam."],
          ["thimble", "_Seven_ autumns now. And every time, in the morning, that last seam's open again.", "sad"],
          ["patch", "Who opens it?"],
          ["thimble", "I'm only a thimble. I go where the finger goes."]],
          again: "Seven autumns, dear. Seven." }],
      asks: [
        { near: [55, 6, 2, 2], lines: [["needle", "Hold still. Something's bothering you. It's making your stitches crooked."]],
          ask: { who: "patch", q: "(How many times has Nani nearly finished this coat?)", options: ["Never", "Three", "Seven"], right: 2,
            yes: [["patch", "Seven times. Nobody's that unlucky."], ["needle", "No. |They aren't.", "sad"], ["needle", "Stitch the steel, then watch your colour. You've two talents now. Use both."]],
            no: [["needle", "That's not what the thimble said. Go and *listen* this time."]] } }],
      says: [
        [2, 4, 5, 6, "needle", "That red cushion is full of pins. Walk over it to take one."],
        [9, 4, 3, 6, "needle", "Now face the tear and press B, or Shift. Through you go!"],
        [14, 4, 3, 6, "needle", "Look behind you. That's sewn. Nothing in this coat can open it again.", "happy"],
        [20, 4, 2, 6, "needle", "While you're stitching, nothing can touch you. Not even steel. One pin, one stitch."],
        [30, 4, 3, 6, "patch", "There's something gold up there..."],
        [43, 6, 3, 2, "needle", "Two tears, one cushion. Come back for another pin."]],
      photo: [["coat", "Two hands, close up. An old one guides a young one. Between them, a needle."],
        ["coat", "_Meera's first seam. Crooked. I told her it was perfect._"],
        ["needle", "I remember that. I was so proud I nearly bent.", "soft"]]
    },
    { // 6. The Rose Ballroom
      goals: ["Dance, and sew both hems", "Leave before they notice"],
      scene: ["@pink",
        ["patch", "The machine in the gap isn't Yellow, Madame Rose. It isn't yours either. It's steel."],
        ["rose", "Steel...| There were steel guests at my last ball. Nobody would say who invited them.", "shock"],
        ["rose", "My little bead came home last night. She says a scrap told no tales about her.", "happy", "bead=0"],
        ["rose", "They took my little bead last night. The Yellows. Somebody told them where to look.", "sad", "bead=1"],
        ["patch", "...", "sad", "bead=1"],
        "@ball",
        ["rose", "You'll need to dance. Everything turns one way, and the middle turns the other."],
        ["patch", "Why do you still hold balls, if there's a war?"],
        ["rose", "She used to dance in me, chéri. If I keep the music going, she might come back for the skirt.", "soft"]],
      folk: [
        { who: "moth", at: [6, 12], near: [5, 12, 2, 4], lines: [
          ["moth", "Hhhello. I'm not here. I'm not invited."],
          ["patch", "Didn't you win last time?"],
          ["moth", "I was only trying to reach the lamp. |If the steel ones stop you, say you're staying _till sunrise_. That's on the invitation."],
          ["moth", "It's dark in the lining, where I live. I'm so hungry. |You have a loose thread, just there."]],
          ask: { who: "moth", q: "Could I...? Only the end of it?", key: "moth", options: ["Go on, then", "No. I need all of me"], replies: [
            [["coat", "It eats very politely. Patch is one thread smaller, and doesn't mind."], ["moth", "I'll remember. If you're ever down there in the dark, _look for me_.", "happy"]],
            [["moth", "No. No, quite right. Everybody does.", "sad"]]] },
          again: "'Till sunrise.' That's what the invitation says." }],
      asks: [
        { near: [33, 12, 2, 4], lines: [["pin", "Click. You're not on the list. Nobody leaves early. Nobody closes anything."]],
          ask: { who: "pin", q: "How long are you staying?", options: ["Till midnight", "Till sunrise", "For ever"], right: 1,
            yes: [["pin", "Click. Till sunrise. That's right. Keep them dancing, keep them fighting, till sunrise. Then she can't go."], ["patch", "...Who can't go?"], ["pin", "The Zip says I talk too much. Click."]],
            no: [["pin", "That's not what it says. Click. *Out.*"]] } }],
      says: [
        [8, 12, 2, 4, "rose", "Go round with the dance, chéri. Turn when a partner passes you."],
        [26, 3, 6, 4, "needle", "There's a tear up here, in the hem of the ballroom. And a cushion."],
        [47, 12, 2, 4, "rose", "A zip? In *MY* coat?", "shock"]],
      photo: [["coat", "The shop, very full of people. Meera is laughing at something outside the picture. Nani is laughing at Meera."],
        ["coat", "_Shop's busiest day. She says when she's a doctor I can stop working. I said, and do what?_"],
        ["patch", "Nani looks so different when somebody's there."]]
    },
    { // 7. The Dye Works
      goals: ["Climb to the ticket office", "Climb. Read everything", "Climb. Find an older ticket", "Find out whose name is on it", "Take the ticket back down"],
      scene: ["@dye",
        ["patch", "There's a zip. It wants the war to last till sunrise, so the coat can't close."],
        ["brass", "A likely story! Bring me proof. On paper. With a *stamp*.", "angry"],
        ["needle", "The Dye Works keeps a ticket for every job this shop ever did. Top floor."],
        ["patch", "Of course it's the top floor.", "tired"],
        ["needle", "Patch. |You might not like what you find up there.", "sad"]],
      asks: [
        { near: [2, 28, 3, 2], lines: [
          ["coat", "A ticket on a nail. _One zip, extra large. For the old coat. Quick as you can, I can't look at it._"],
          ["coat", "Stamped underneath, three times: *RETURNED.*"],
          ["patch", "She bought it to fix everything. And then sent it back. Three times.", "sad"]] },
        { near: [19, 20, 3, 2], lines: [
          ["coat", "Seven tickets, pinned one on top of the other. One for every autumn."],
          ["coat", "They all say the same. _Unpick the front seam. By hand. After dark._"],
          ["coat", "And they are all signed in the same small, neat writing. |_Nani._"],
          ["patch", "..."]] }],
      folk: [
        { who: "spool", at: [4, 10], near: [2, 9, 3, 2], lines: [["spool", "Ticket office! You'll be after the seven. I can't hand them over unless you can say whose they are. Rules."]],
          ask: { who: "spool", q: "Whose name is on all seven?", options: ["Sergeant Brass", "Madame Rose", "Nani"], right: 2,
            yes: [["spool", "Aye. |Forty years I've been on that shelf. I've never told a soul.", "sad"], ["patch", "She sews it all day. And then she undoes it.", "sad"]],
            no: [["spool", "Then you've not read them. They're one floor down. Off you go."]] } }],
      says: [
        [2, 39, 4, 5, "patch", "Pink puddle, yellow wall. Yellow puddle, pink wall. Who designed this?", "tired"],
        [19, 36, 3, 2, "patch", "One floor down. I mean up."]],
      photo: [["coat", "Night. Snow at the window. Two people have hold of one coat."],
        ["coat", "Nani's mouth is open. So is Meera's. In the corner, a baby in a basket has started to cry."],
        ["patch", "Nobody's side tore it. |They both just wouldn't let go.", "sad"]],
      end: ["@gap",
        ["patch", "Nobody in here tore it. It was them. Out there. And Nani's been unpicking it ever since.", "sad"],
        ["brass", "Impossible. Seven years I've... |Who told you to go looking for that? *Rose?*", "shock"],
        ["rose", "Rose? He works for ME, you brass doorknob.", "angry"],
        ["brass", "He works for ME!", "angry"],
        { who: "patch", q: "(They're both looking at you.)", key: "truth", options: ["I said yes to both of you", "I wanted someone to keep me"], replies: [
          [["brass", "*Turncoat.*", "angry"], ["rose", "*Turncoat.*", "angry"]],
          [["rose", "...Oh, chéri.", "sad"], ["brass", "That's as may be. |He's still a *turncoat.*", "tired"]]] },
        ["coat", "They agree on something at last."],
        "@lining",
        ["coat", "There is a hole in the inside pocket. |They drop Patch down it."]]
    },
    { // 8. The Lining
      goals: ["Find a way through the dark", "Sew the long tear", "Work out what you are", "Climb back to the light"],
      scene: ["@lining",
        ["coat", "Inside the lining there is no left and no right. It is very dark."],
        ["patch", "I only wanted to be on a side.", "sad"],
        ["patch", "I was so busy being whatever they needed. I don't think I was ever anything.", "sad"],
        ["needle", "I fell down the same hole. I'm a needle. I go where thread goes."],
        ["moth", "Hhhello. You gave me your thread. |I've been saving my shine. Here.", "happy", "moth=0"],
        ["coat", "The moth settles on Patch's shoulder, and glows. You can see further.", "", "moth=0"],
        ["patch", "There's nobody down here to be useful to."],
        ["needle", "Then don't be useful. Just come along. |And sew, if you like. It helps."]],
      folk: [
        { who: "tag", at: [40, 15], near: [38, 15, 3, 1], lines: [
          ["tag", "Care label. Read me. Nobody ever reads me."],
          ["tag", "_One joining piece. One side of each. Cut to fit the gap._"],
          ["patch", "There's a drawing. It's square. It's...| my size.", "shock"],
          ["tag", "Cut seven years ago. The morning after. She was going to put it right straight away. She had you in her hand."],
          ["patch", "What happened?"],
          ["tag", "The baby woke up. |And then I suppose it was spring.", "sad"]],
          again: "One joining piece. One side of each." },
        { who: "fluff", at: [19, 21], near: [18, 20, 2, 3], lines: [["needle", "So. You've read the label. Say it out loud. It doesn't count till you say it."]],
          ask: { who: "needle", q: "What are you, Patch?", options: ["A Yellow", "A Pink", "The seam"], right: 2,
            yes: [["patch", "She didn't cut me OFF the coat. She cut me FOR the coat. |I'm not on a side. I'm the seam.", "happy"], ["needle", "Took you long enough.", "happy"],
              ["fluff", "...mm? who's there? it's only me. i'm fluff. i'm what's left of things."],
              { who: "fluff", q: "everyone goes past. would you sit down? just for a bit?", key: "fluff", options: ["Sit down", "I have to go. There's no time"], replies: [
                [["coat", "They sit in the dark. Nobody says anything useful. |It is the nicest part of the whole night."], ["fluff", "thank you. if something's ever going to squash you, i'll get in its teeth.", "happy"]],
                [["fluff", "oh. yes. that's what they say.", "sad"]]] }],
            no: [["needle", "That's what THEY said you were. What did the *label* say?"]] } }],
      says: [
        [2, 2, 3, 6, "needle", "Listen for them. You can see their eyes if you look."],
        [19, 4, 2, 2, "patch", "There are chalk marks on the wall. A shape, drawn round and round."],
        [5, 17, 3, 3, "patch", "There's light up there. And a very worried sergeant."]],
      photo: [["coat", "A white road going up into white mountains. One line of footprints. A small figure, a long way off."],
        ["coat", "She isn't wearing a coat."],
        ["coat", "There is nothing written on the back of this one."]]
    },
    { // 9. The Button Factory
      goals: ["Listen for the tick", "Ride the conveyors", "Cross the three gears", "Get past the presses to the drawer"],
      scene: ["@yellow",
        ["brass", "...You're back. |I've been standing at that hole. All night, if you must know.", "sad"],
        ["brass", "My patrol walked over one of your seams. It held. They met a Pink on the other side."],
        ["rose", "They shared a joke, chéri. A bad one. Nobody died.", "happy"],
        ["bead", "I told it! It was about a zebra.", "happy", "bead=0"],
        ["patch", "I'm not spying for either of you any more."],
        ["brass", "No. We rather thought we might work for you.", "soft"],
        ["patch", "Nani unpicks it because when it's done, Tara goes. To the mountains. To Meera."],
        ["rose", "To _Meera_...| She's going to Meera?", "shock"],
        ["brass", "The girl in the raincoat. |Then what are we standing about for?", "happy"],
        "@factory",
        ["needle", "The Zip's drawer is behind the old Button Factory. One hour to sunrise. No pressure."]],
      folk: [
        { who: "odd", at: [41, 3], near: [40, 3, 2, 8], lines: [
          ["odd", "Me again. Nobody. |I rolled into that drawer once. I know what he's got in there."],
          ["odd", "_Letters_. Seven years of them. From the mountains. Every one still stuck down."],
          ["patch", "Nani never opened them?"],
          ["odd", "He sleeps on them. He says if you don't open a thing, it can't be bad news.", "sad"],
          { who: "patch", q: "(The odd button is looking at its feet.)", key: "odd", options: ["Come with us. There's a buttonhole free", "Thank you. Stay safe"], replies: [
            [["odd", "...You're asking me? |Somebody's asking _me?_", "shock"]],
            [["odd", "Always do.", "sad"]]] }],
          again: "Letters. That's what's in the drawer." }],
      asks: [
        { near: [63, 3, 2, 8], lines: [["pin", "Click. Last gate. He says nobody gets through who doesn't know what he's looking after."]],
          ask: { who: "pin", q: "What's in the drawer?", options: ["Spare zips", "Letters", "Gold"], right: 1,
            yes: [["pin", "...Click. |You're going to open it, aren't you. |Good. It's horrible, keeping something shut."], ["fluff", "psst. it's me. i'm in the middle press. it won't be squashing anybody.", "happy", "fluff=0"], ["needle", "Presses, and a tear behind them. Take a pin with you."]],
            no: [["pin", "No. Click. Back."]] } }],
      says: [
        [2, 3, 3, 8, "brass", "Listen for the tick. Hollow means turn."],
        [20, 3, 2, 8, "rose", "Conveyors. They only carry their own."],
        [42, 3, 1, 8, "patch", "Three gears. All different."],
        [78, 3, 2, 8, "zip", "Zzzzo. The little ssseam."]],
      photo: [["coat", "A baby, fast asleep on the cutting table. Half a yellow coat under her. Half a pink one on top."],
        ["coat", "_Tara. Only until spring._"],
        ["patch", "She's been wearing it all along.", "soft"]]
    },
    { // 10. The Zip
      goals: ["Run with the teeth", "Run, and turn", "Close his track", "Be the seam"],
      scene: ["@drawer",
        ["zip", "Ssso. You climbed all this way to ssshut a coat."],
        ["patch", "Three times she bought you and three times she sent you back. That must have been awful."],
        ["zip", "You think thisss is about ME?", "angry"],
        ["zip", "I lie in that drawer and I _lisssten_. Every night she talksss to that child. If the coat isss finished, the child goesss. And then the shop isss quiet."],
        ["zip", "Have you ever heard a shop with nobody in it? |I am keeping it open. *I am the only one looking after her.*", "sad"],
        { who: "patch", q: "(It isn't what you expected him to say.)", key: "zip", options: ["You love her. So do I", "You're wrong. Move"], replies: [
          [["zip", "...", "sad"], ["zip", "That isss not fair. |Nobody hasss ever sssaid it.", "soft"], ["zip", "I ssstill can't let you. But I will not enjoy it."]],
          [["zip", "Then come and *MOVE ME.*", "angry"]]] },
        ["brass", "Yellows on the left! Three tears down his track, Patch, then the front of the coat!"],
        ["rose", "And Pinks on the right. You've got the middle, chéri."],
        ["bead", "I asked my whole row to stand aside for you! They said yes!", "happy", "bead=0"]],
      folk: [
        { who: "thimble", at: [31, 3], near: [30, 3, 2, 10], lines: [
          ["thimble", "Patch! Wait, wait. I promised her I'd never say. But I've been on that finger forty years."],
          ["thimble", "Everybody thinks it's her hands. _Her hands are fine._"],
          ["thimble", "It's goodbye. She can sew anything in the world except _goodbye_.", "sad"],
          ["thimble", "He'll ask you. He asks himself, every night."]],
          again: "Her hands are fine. It's goodbye she can't sew." }],
      asks: [
        { near: [55, 3, 2, 10], lines: [["zip", "Ssstop there. You sssay you know her. Then tell me."]],
          ask: { who: "zip", q: "Why doesss she unpick it?", options: ["Her hands shake", "She's angry with Meera", "She can't say goodbye"], right: 2,
            yes: [["zip", "...Yesss.", "sad"], ["patch", "If it stays open, she never has to. But neither does anybody get to come _home_."], ["zip", "*Mind the ssslider.* It hasss never missed.", "angry"]],
            no: [["zip", "You don't know her at ALL.", "angry"]] } }],
      says: [
        [2, 3, 3, 10, "brass", "His teeth open in a wave! *Run with it, lad!*"],
        [32, 3, 1, 10, "rose", "He's dragged our own buttons into it. Turn as you run!"],
        [66, 3, 3, 10, "needle", "His track's coming shut! Sew both ends!"],
        [76, 3, 2, 10, "brass", "*Yellows, with Patch!*", "happy"],
        [78, 3, 2, 10, "rose", "*Pinks, with Patch!*", "happy"],
        [80, 3, 2, 10, "patch", "Both sides. At once. _Oh, that's what I'm for._", "happy"],
        [88, 3, 2, 10, "needle", "One more. Down the front. Straight and true."]],
      photo: [["coat", "A height chart on the shop wall. Nani is holding the pencil. Tara is standing on her toes."],
        ["coat", "The marks go up and up. Next to each one, very small, Nani has written how much to let the coat out."],
        ["patch", "Seven years of making it bigger. |She always knew she'd have to finish it.", "soft"]],
      end: ["@seam",
        ["coat", "The last stitch goes in. For the first time in seven years, the coat has a front."],
        ["zip", "Then ssshe will be alone. And you did it.", "sad"],
        "@drawer",
        ["patch", "There are seven years of letters under you. Somebody's been knocking all this time."],
        ["zip", "...If it isss bad newsss?", "sad"],
        ["patch", "Then she shouldn't read it by herself."],
        { who: "zip", q: "What isss a zip for, if nothing needsss keeping ssshut?", key: "place", options: ["Opening things", "There's a pocket by the heart with a hole in it", "I don't know. Come and find out"], replies: [
          [["zip", "Opening. |...I had only ever thought of the other half."]],
          [["zip", "A pocket. |For lettersss?"], ["patch", "For letters.", "happy"]],
          [["zip", "That isss the first honest thing anybody hasss sssaid to me in this coat."]]] },
        "@seam",
        ["brass", "Well, don't dawdle, man. Fall in!", "happy"],
        ["coat", "The odd button takes the empty buttonhole near the top. It fits. Nobody mentions that it doesn't match.", "", "odd=0"],
        ["rose", "Patch. We each promised you a place. Where would you like to be sewn?"],
        ["patch", "I'm already there.", "happy"]]
    }
  ];

  /* After the last chapter. The coat is finished either way. With all ten photographs back in it, Nani remembers
     the whole of it, not only the worst night. */
  TALE.sunrise = function (gold) {
    var full = gold >= TALE.length;
    return ["@dawn",
      ["nani", "Who...| who did this? That's my stitch. That's my own stitch.", "shock"],
      ["nani", "I came down to unpick it. |God forgive me. I came down with the scissors in my hand.", "sad"],
      ["tara", "Nani! It fits! What's this bit in the middle, with a side of each colour?", "happy"],
      ["nani", "That's...| that's the piece that holds it together. I cut it for your mother.", "soft"],
      ["tara", "There's a zip on the pocket. |Nani, it's full of letters."],
      ["nani", "...", "sad"]].concat(full ? [
        ["tara", "And gold buttons! All ten! There's a picture inside every one. Is that Mum? In the _puddle?_", "happy"],
        ["nani", "She would not come in. |She never would come in out of the weather.", "happy"],
        ["coat", "Nani opens the first letter. Then she sits down, and opens all the others."],
        ["coat", "_Come up, Ma. There's a room with good light. I kept a table by the window. Bring the machine. I'm sorry. Come up._"],
        ["nani", "Seven years. She's been asking me for seven years.", "sad"],
        ["tara", "The bus is in ten minutes."],
        ["nani", "...|Then fetch my shawl.", "happy"],
        "@door",
        ["coat", "The sign on the shop door says _CLOSED_. Under it, in chalk: _Gone to see my daughter._"],
        "@road",
        ["coat", "Two people go up the white road, and one coat, buttoned to the chin."],
        ["patch", "Is this what belonging is?", "soft"],
        ["brass", "Eyes front, lad. |...Yes.", "happy"]
      ] : [
        ["tara", gold ? "It's got " + gold + " gold button" + (gold === 1 ? "" : "s") + " with pictures in, and safety pins for the rest. I like the pins." : "There aren't any buttons. Just safety pins, all the way down. I love it.", "happy"],
        ["nani", "The other gold ones are still in there, somewhere. |So is a lot else.", "soft"],
        ["nani", "Go on. Go. Tell her...| tell her it was finished. I finished it.", "sad"],
        "@door",
        ["coat", "Nani stands at the door until the road is empty. |The shop is very quiet."],
        ["coat", "Then she sits down with the letters in her lap, and picks up the first one."],
        ["zip", "_Ssslowly. I am right here._", "soft"],
        "@road",
        ["coat", "Tara goes up the white road. Nobody in the coat is cold."]]);
  };

  root.TALE = TALE;
  if (typeof module !== "undefined") module.exports = TALE;
})(typeof window !== "undefined" ? window : globalThis);
