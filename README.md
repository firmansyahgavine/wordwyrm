# WORDWYRM — the snake that spells

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/firmansyahgavine/wordwyrm/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/firmansyahgavine/wordwyrm/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word game that runs offline in a desktop browser from its own
static files. A wyrm slithers around a grass board eating letters — and the
letters only count **in order**: spell the word on top of the screen, one
gold letter at a time, while decoy letters and your own tail try to cost
you your three hearts.

## The twist

Snake games make you eat whatever appears. WORDWYRM makes you eat an
*answer*. The word and its theme sit in the HUD; two gold copies of the
next letter are on the board among decoys that are never that letter.
Every letter you bank lights up in the word slots **and** turns one
segment of the wyrm's back gold, so your progress is written on the snake
itself. Bank the word and the wyrm speeds up; finish with a score built
from letter streaks, berries and whole words.

## How to play

- **Eat the GOLD letters in order** to spell the word shown up top
  (the HUD always names the next letter).
- **Wrong letters and crashes cost a heart** — a decoy bite also costs
  15 points and deals you a fresh, shorter wyrm. You have three hearts.
- **Berries are free points** (+25) and a little growth, no letter needed.
- **Bank a word** for 100 + 10 per letter, and the game speeds up ~6%.

| Key | Action |
| --- | --- |
| Arrow keys / WASD | Steer the wyrm |
| Enter or click | Start |
| P | Pause |
| R | Restart |

Sound is synthesised live with WebAudio — a blip per letter, a chord per
banked word. No audio files, no network, ever.

## Layout

- `game/` — the game itself: `index.html` plus ES modules in `game/src/`
  (`words.js` the word bank, `state.js` the board and round setup,
  `update.js` the rules in motion, `render.js` all drawing, `input.js`
  the controls, `audio.js` the synth, `random.js` the seeded RNG,
  `main.js` the boot and the screenshot scenes).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json` with the vendored house
  library in `vendor/`.
- `screenshots/` — four real renders of the game: how to play, a round in
  progress, a word banked, and the end of a run.
- `serve.ts` — a tiny local server: `node serve.ts`, then open
  http://localhost:8080.

MIT licensed.
