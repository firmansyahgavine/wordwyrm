// WORDWYRM controls: the keyboard (and clicks) a player uses. Steering goes
// through update.js's queueDirection, which refuses a fold-back turn.

import { queueDirection } from './update.js';

const KEYS = {
  ArrowUp: [0, -1],
  KeyW: [0, -1],
  ArrowDown: [0, 1],
  KeyS: [0, 1],
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
  ArrowRight: [1, 0],
  KeyD: [1, 0],
};

export function attachInput(state, actions) {
  window.addEventListener('keydown', (event) => {
    const move = KEYS[event.code];
    if (move) {
      queueDirection(state, move[0], move[1]);
      event.preventDefault();
      return;
    }
    if (event.code === 'Enter' || event.code === 'Space') {
      if (state.screen === 'title') actions.start();
      event.preventDefault();
    } else if (event.code === 'KeyR') {
      if (state.screen === 'over' || state.screen === 'playing') actions.start();
    } else if (event.code === 'KeyP') {
      if (state.screen === 'playing') state.paused = !state.paused;
    }
  });
  window.addEventListener('mousedown', () => {
    if (state.screen === 'title') actions.start();
  });
}
