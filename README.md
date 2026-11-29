# Battle for Lucky Isle 🏝️

An object-show elimination game that runs in the browser. Two teams of everyday objects compete in mini-game challenges, and after every challenge someone gets launched off the island. The last one standing wins Lucky Isle.

## How a season works

1. Pick a contestant. You join **Team Sunburst** (4 players) against **Team Riptide** (4 players).
2. Each round is a random challenge. A team's score is the **average** of its members' scores.
3. The losing team's **lowest scorer is eliminated**.
4. When 4 contestants remain, the teams **merge**. From then on the lowest individual score goes home.
5. The final two face off in the finale.

**Free Play** lets you practise any challenge and tracks your best scores.

## Challenges

| | Challenge | Controls |
|---|---|---|
| ⚖️ | Teeter Peak: balance on a plank in the wind | Hold ← / →, or hold the left/right half of the screen |
| ⭐ | Starfall Snatch: catch stars, dodge rocks | Drag / move pointer, or ← / → |
| 🪵 | Log Leap: endless beach run | Tap / Space / ↑ |
| 📦 | Sky Stack: stack crates 20 high | Tap / Space |
| 🃏 | Mirror Match: memory card pairs | Tap cards |
| 🛶 | Raft Rally: alternate paddles to race | Alternate ← →, or tap left/right halves |

Works with mouse, keyboard and touch. The game is landscape: on an iPad or phone held upright it pauses and asks you to turn the device sideways.

## Run locally

It's plain HTML and JavaScript modules with no build step. Serve the folder with any static server:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

(Opening `index.html` straight from disk won't work, because browsers block ES modules on `file://`.)

## Deploy to GitHub Pages

Pages serves the site straight from the `main` branch (Settings → Pages → Source: **Deploy from a branch**, `main`, `/ (root)`). No build step is needed. Every push to `main` goes live within a minute or so. The `.nojekyll` file stops GitHub from running Jekyll over the files.

## Project layout

```
index.html, style.css     page shell and menu styling
js/main.js                season flow, teams, eliminations, menus
js/engine.js              shared drawing helpers (720×500 landscape logical canvas)
js/characters.js          the contestants (drawn procedurally)
js/games/*.js             one file per challenge
```

### Adding a challenge

Create `js/games/yourgame.js` that exports a class with a static `info` (`id`, `name`, `icon`, `desc`, `controls`), plus `update(dt)`, `draw(ctx)`, and optionally `onKey(code, down)` / `onPointer(type, x, y)`. Set `this.score` (0–100) and `this.done = true` when it ends. Then add it to `GAMES` in `js/main.js`.

### Adding a contestant

Add an entry to `CHARACTERS` in `js/characters.js` and a matching body drawer in `BODIES`.
