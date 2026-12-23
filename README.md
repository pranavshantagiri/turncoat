# Turncoat

A hard little arcade game that runs in the browser, played on an old-school console with a stick and three big buttons. You have two sides, yellow and pink. Buttons that match you pass straight through. The other colour kills you, and steel always does.

**Play:** https://pranavshantagiri.github.io/turncoat/

**Story** follows Patch, a scrap of cloth hired as a spy by both sides of a button war. Three chapters teach you to play, then five big scrolling ones find out who really tore the Great Coat. **Arcade** is ten short, hard rooms against the clock.

Eat every pellet, then reach the chequered exit. Along the way:

- **Gates** open only for their own colour, and you can't turn inside one.
- **Coloured pellets** can only be eaten while you wear their colour.
- **Dye floor** changes your colour for you.
- **Locks** open when you have eaten every pellet in that part of the level.
- **Beat buttons** swap colour together, and go hollow and harmless just before they do.

| Action | Console | Keys |
|---|---|---|
| Move | Stick | Arrows or WASD |
| Turn | A | Space |
| Retry level | B | R |
| Menu | C | Esc |
| Pause | Start | P or Enter |

A USB or Bluetooth controller works too. Pick one of three looks from the main menu.

## Where it came from

Turncoat grew out of [World's Hardest Game (My Edition)](https://github.com/pranavshantagiri/worlds-hardest-game-my-edition). It keeps the square, the maze, the fixed patrols, the things to collect, the checkpoints and the death count. There, the only answer to a patrol is to wait for a gap. Here you can also turn and walk straight through, and after the first chapter, no level can be finished by dodging alone.

## Run it locally

Open `index.html`. There is nothing to install or build.

## Make levels

Arcade levels are ASCII maps in `src/levels.js`. Story levels are bigger, so they are built from blocks in `src/story.js`, along with their dialogue. Each file explains its format at the top. After changing one, run:

```
node tools/check.js
```

For every level it checks that:

- there is a route that still works if you are a tenth of a second early or late the whole way
- it needs at least as many turns as the level says, however patient you are
- the target time is slower than that comfortable route
- random input never puts you inside a wall or a closed gate

To check one level, name its mode and number: `node tools/check.js story 4`.

| File | What it does |
|---|---|
| `src/sim.js` | Game rules |
| `src/levels.js` | Arcade levels |
| `src/story.js` | Story levels and dialogue |
| `src/draw.js` | Canvas drawing |
| `src/main.js` | Input, sound, menus, saving |

The font is Press Start 2P, under the SIL Open Font License in `fonts/OFL.txt`.
