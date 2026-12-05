// WORDWYRM rules in motion: one step of the game. Steering, eating letters
// in order, the price of a wrong letter, berries, crashes, banking a word
// and losing the last heart all live here, each with its readable feedback
// (score changes, flashes, the cheer pause) that render.js draws.

import { COLS, ROWS, cellKey, nextWord, placeTiles, respawnSnake } from './state.js';

export const POINTS = {
  letterBase: 10,
  letterStep: 5, // each later letter of the word is worth this much more
  berry: 25,
  wordBase: 100,
  wordPerLetter: 10,
  wrongPenalty: 15,
};

export function queueDirection(state, dx, dy) {
  // Never let the wyrm fold straight back onto its own neck.
  if (state.dir.x === -dx && state.dir.y === -dy) return;
  state.pendingDir = { x: dx, y: dy };
}

function loseHeart(state) {
  state.lives -= 1;
  state.streak = 0;
  state.grow = 0;
  state.flash = { kind: 'bad', ticks: 3 };
  if (state.lives <= 0) {
    state.screen = 'over';
    return true;
  }
  respawnSnake(state);
  placeTiles(state);
  return false;
}

function eatNextLetter(state) {
  const progress = state.target.progress;
  state.score += POINTS.letterBase + POINTS.letterStep * progress;
  state.lettersEaten += 1;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.target.progress += 1;
  // Grow by keeping the tail this step: mark growth via a flag on the head.
  state.grow = (state.grow || 0) + 1;
  if (state.target.progress >= state.target.word.length) {
    const points = POINTS.wordBase + POINTS.wordPerLetter * state.target.word.length;
    state.grow = 0; // the completing bite itself is the growth
    state.score += points;
    state.lastWord = { word: state.target.word, points };
    state.wordsDone.push(state.target.word);
    state.flash = { kind: 'good', ticks: 3 };
    state.cheerTicks = 6;
    state.screen = 'cheer';
    state.tickMs = Math.max(95, Math.round(state.tickMs * 0.94));
  } else {
    placeTiles(state);
  }
}

function eatDecoy(state) {
  state.score = Math.max(0, state.score - POINTS.wrongPenalty);
  // A wrong letter also trims the wyrm, on top of the lost heart's reset.
  loseHeart(state);
}

function eatBerry(state) {
  state.score += POINTS.berry;
  state.grow = (state.grow || 0) + 1;
  // Keep one berry on the board: deal a fresh set around the same target.
  placeTiles(state);
}

// Advance the game one tick. Returns a sound cue name for audio.js, or null.
export function stepGame(state) {
  if (state.flash && state.flash.ticks > 0) state.flash.ticks -= 1;
  if (state.screen === 'cheer') {
    state.cheerTicks -= 1;
    if (state.cheerTicks <= 0) {
      nextWord(state);
      state.screen = 'playing';
    }
    return null;
  }
  if (state.screen !== 'playing' || state.paused) return null;

  state.dir = state.pendingDir;
  const head = state.snake[0];
  const nx = head.x + state.dir.x;
  const ny = head.y + state.dir.y;

  // Walls end the run into them.
  if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) {
    return loseHeart(state) ? 'over' : 'hurt';
  }
  // So does the wyrm's own body (the tail tip is about to move away).
  const body = state.grow > 0 ? state.snake : state.snake.slice(0, -1);
  if (body.some((seg) => seg.x === nx && seg.y === ny)) {
    return loseHeart(state) ? 'over' : 'hurt';
  }

  state.snake.unshift({ x: nx, y: ny });
  const tileIndex = state.tiles.findIndex((t) => t.x === nx && t.y === ny);
  let cue = null;
  let respawned = false;
  if (tileIndex >= 0) {
    const tile = state.tiles[tileIndex];
    state.tiles.splice(tileIndex, 1);
    if (tile.kind === 'next') {
      eatNextLetter(state);
      cue = state.screen === 'cheer' ? 'word' : 'eat';
    } else if (tile.kind === 'decoy') {
      eatDecoy(state);
      respawned = true; // loseHeart dealt a fresh wyrm; do not trim it below
      cue = state.screen === 'over' ? 'over' : 'hurt';
    } else {
      eatBerry(state);
      cue = 'berry';
    }
  }
  if (state.screen === 'playing' && !respawned) {
    if (state.grow > 0) state.grow -= 1;
    else state.snake.pop();
  }
  return cue;
}
