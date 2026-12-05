// WORDWYRM game state: the board, the wyrm, the word being spelled and the
// letter tiles on the grass. Pure data plus the rules for setting a round
// up; update.js moves it and render.js draws it.

import { rngInt, rngPick, rngShuffle } from './random.js';
import { DECOY_LETTERS, WORD_BANK } from './words.js';

export const COLS = 20;
export const ROWS = 11;
export const START_LIVES = 3;

export function createGame(rng) {
  return {
    rng,
    screen: 'title', // title | playing | cheer | over
    snake: [],
    dir: { x: 1, y: 0 },
    pendingDir: { x: 1, y: 0 },
    target: null, // { word, theme, progress }
    tiles: [], // { x, y, kind: 'next' | 'decoy' | 'berry', letter }
    score: 0,
    lives: START_LIVES,
    wordsDone: [],
    lettersEaten: 0,
    streak: 0,
    bestStreak: 0,
    tickMs: 170,
    flash: null, // { kind: 'bad' | 'good', ticks }
    cheerTicks: 0,
    lastWord: null, // { word, points }
    usedWords: [],
    paused: false,
  };
}

export function cellKey(x, y) {
  return x + ',' + y;
}

export function occupiedCells(state) {
  const taken = new Set();
  for (const seg of state.snake) taken.add(cellKey(seg.x, seg.y));
  for (const tile of state.tiles) taken.add(cellKey(tile.x, tile.y));
  return taken;
}

export function freeCell(state) {
  const taken = occupiedCells(state);
  const open = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (!taken.has(cellKey(x, y))) open.push({ x, y });
    }
  }
  if (open.length === 0) return null;
  return open[rngInt(state.rng, open.length)];
}

// Put the wyrm back in the middle of the board, short and facing right.
export function respawnSnake(state) {
  const cy = Math.floor(ROWS / 2);
  const cx = Math.floor(COLS / 2) - 2;
  state.snake = [
    { x: cx + 3, y: cy },
    { x: cx + 2, y: cy },
    { x: cx + 1, y: cy },
    { x: cx, y: cy },
  ];
  state.dir = { x: 1, y: 0 };
  state.pendingDir = { x: 1, y: 0 };
}

// Deal the tiles for the letter the player needs now: two gold copies of
// the needed letter, three decoys that are never that letter, one berry.
export function placeTiles(state) {
  state.tiles = [];
  const needed = state.target.word[state.target.progress];
  const add = (kind, letter) => {
    const cell = freeCell(state);
    if (cell) state.tiles.push({ x: cell.x, y: cell.y, kind, letter });
  };
  add('next', needed);
  add('next', needed);
  const decoys = rngShuffle(
    state.rng,
    DECOY_LETTERS.filter((ch) => ch !== needed),
  ).slice(0, 3);
  for (const ch of decoys) add('decoy', ch);
  add('berry', null);
}

// Start spelling a fresh word the player has not banked this game.
export function nextWord(state) {
  const fresh = WORD_BANK.filter((entry) => !state.usedWords.includes(entry.word));
  const entry = rngPick(state.rng, fresh.length > 0 ? fresh : WORD_BANK);
  state.usedWords.push(entry.word);
  state.target = { word: entry.word, theme: entry.theme, progress: 0 };
  placeTiles(state);
}

export function startGame(state) {
  state.score = 0;
  state.lives = START_LIVES;
  state.wordsDone = [];
  state.lettersEaten = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.tickMs = 170;
  state.usedWords = [];
  state.flash = null;
  state.lastWord = null;
  respawnSnake(state);
  nextWord(state);
  state.screen = 'playing';
}
