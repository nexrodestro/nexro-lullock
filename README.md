# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun](https://img.shields.io/badge/make.fun-Lullock-8d7ba8)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A complete, original, playable web app for desktop Chrome. No install, no network.

## How to open it

Serve `game/` with any static server and open `index.html`:

```sh
node serve.ts
# then open http://localhost:8080
```

## How a session goes

One slow rotating puzzle, seven dream pieces. Turn the piece with ← → (or A / D,
or drag around the ring) at a gentle pace, and settle it with Space, Enter or a
click when it feels right. Each settled piece dims the room a little more and
quiets the sound a little more — the light and the volume ease, never jump.
After the seventh piece, three slow breaths close the session (in for 4 seconds,
out for 6), then goodnight. No score, no timer, no fail state, no fast action.

- **M** mute · **P** pause · **R** a new night

## The files

| File | Job |
| --- | --- |
| `game/index.html` | the page |
| `game/src/config.js` | tuning, palette, pieces, breathing |
| `game/src/random.js` | seeded random + smooth noise |
| `game/src/puzzle.js` | the ring, the hollows, turning and settling |
| `game/src/dim.js` | the dimming curve and palette blend |
| `game/src/audio.js` | synth pad, chimes, breath tone |
| `game/src/input.js` | keyboard, mouse and drag |
| `game/src/art.js` | sky, stars, moon, hills, ring, pieces |
| `game/src/render.js` | title, play, breathing cue, goodnight |
| `game/src/shots.js` | screenshot staging through real play |
| `game/src/main.js` | the loop and the state machine |

Screenshots are real renders of the game's own code (`?shot=` staging):
1-start (bright title), 2-play (three pieces settled), 3-dim (six settled, deep
night), 4-breathe (the closing breathing cue).

## License

MIT — see `LICENSE`.
