# World's Hardest Game (My Edition)

A hard little dodging game for the browser. You are a patch of cloth with two sides, mustard and plum. Buttons of the colour you're wearing pass straight over you. The other colour ends your run, and steel buttons always do.

**Play:** https://pranavshantagiri.github.io/worlds-hardest-game-my-edition/

Collect every spool of thread, then reach the green cloth. There are eight levels, each with a target time.

| Action | Keys | Touch |
|---|---|---|
| Move | Arrows or WASD | Left pad |
| Turn your coat | Space | Turn button |
| Pause | Esc or P | Pause |
| Restart level | R | Pause, then Restart level |

## Run it locally

Open `index.html`. There is nothing to install or build.

## Make levels

Levels are ASCII maps in `src/levels.js`, with the format explained at the top of the file. After changing one, run:

```
node tools/check.js
```

It finds a route through every level, replays it with the real game rules, and fails if a level can't be finished or can be finished without turning. Add a number to check one level: `node tools/check.js 3`.

| File | What it does |
|---|---|
| `src/sim.js` | Game rules |
| `src/levels.js` | Levels |
| `src/draw.js` | Canvas drawing |
| `src/main.js` | Input, sound, menus, saving |
