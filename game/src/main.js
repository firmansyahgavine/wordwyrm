// WORDWYRM boot: wire state, input, sound and the render loop together,
// and — for the maker's screenshots — render one exact, seeded scene when
// the page is opened with ?shot=start|play|cheer|end&seed=N.

import { createGame, respawnSnake, startGame } from './state.js';
import { stepGame } from './update.js';
import { drawGame, VIEW_W, VIEW_H } from './render.js';
import { attachInput } from './input.js';
import { playCue, wakeAudio } from './audio.js';
import { makeRng } from './random.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') >>> 0;
const state = createGame(makeRng(seed || 1));

function sceneTitle() {
  respawnSnake(state);
  state.target = { word: 'DRAGON', theme: 'Animals & Beasts', progress: 2 };
  state.tiles = [
    { x: 15, y: 3, kind: 'next', letter: 'A' },
    { x: 4, y: 8, kind: 'decoy', letter: 'E' },
    { x: 17, y: 9, kind: 'berry', letter: null },
  ];
  state.screen = 'title';
}

function scenePlay() {
  state.snake = [
    { x: 9, y: 5 }, { x: 8, y: 5 }, { x: 7, y: 5 }, { x: 7, y: 6 },
    { x: 7, y: 7 }, { x: 8, y: 7 }, { x: 9, y: 7 }, { x: 10, y: 7 },
  ];
  state.dir = { x: 1, y: 0 };
  state.pendingDir = { x: 1, y: 0 };
  state.target = { word: 'DRAGON', theme: 'Animals & Beasts', progress: 3 };
  state.tiles = [
    { x: 13, y: 5, kind: 'next', letter: 'G' },
    { x: 16, y: 2, kind: 'next', letter: 'G' },
    { x: 3, y: 2, kind: 'decoy', letter: 'P' },
    { x: 12, y: 9, kind: 'decoy', letter: 'E' },
    { x: 5, y: 9, kind: 'decoy', letter: 'S' },
    { x: 18, y: 8, kind: 'berry', letter: null },
  ];
  state.score = 385;
  state.lives = 3;
  state.wordsDone = ['ORBIT'];
  state.lettersEaten = 8;
  state.streak = 3;
  state.bestStreak = 3;
  state.screen = 'playing';
}

function sceneCheer() {
  state.snake = [
    { x: 11, y: 6 }, { x: 10, y: 6 }, { x: 9, y: 6 }, { x: 8, y: 6 },
    { x: 8, y: 7 }, { x: 8, y: 8 }, { x: 9, y: 8 }, { x: 10, y: 8 },
    { x: 11, y: 8 }, { x: 12, y: 8 }, { x: 13, y: 8 },
  ];
  state.dir = { x: 1, y: 0 };
  state.pendingDir = { x: 1, y: 0 };
  state.target = { word: 'CASTLE', theme: 'Places', progress: 0 };
  state.tiles = [
    { x: 15, y: 4, kind: 'next', letter: 'C' },
    { x: 4, y: 3, kind: 'decoy', letter: 'M' },
    { x: 6, y: 9, kind: 'berry', letter: null },
  ];
  state.score = 545;
  state.lives = 3;
  state.wordsDone = ['ORBIT', 'DRAGON'];
  state.lettersEaten = 11;
  state.lastWord = { word: 'DRAGON', points: 160 };
  state.screen = 'cheer';
}

function sceneEnd() {
  state.snake = [
    { x: 6, y: 8 }, { x: 6, y: 7 }, { x: 6, y: 6 }, { x: 7, y: 6 }, { x: 8, y: 6 },
  ];
  state.dir = { x: 0, y: 1 };
  state.pendingDir = { x: 0, y: 1 };
  state.target = { word: 'VOYAGE', theme: 'The Sea', progress: 2 };
  state.tiles = [
    { x: 14, y: 3, kind: 'next', letter: 'Y' },
    { x: 3, y: 9, kind: 'decoy', letter: 'B' },
  ];
  state.score = 1240;
  state.lives = 0;
  state.wordsDone = ['ORBIT', 'DRAGON', 'CASTLE'];
  state.lettersEaten = 17;
  state.bestStreak = 5;
  state.screen = 'over';
}

const shot = params.get('shot');
window.__wordwyrm = state; // a handle for the maker's own playtests
if (shot) {
  if (shot === 'play') scenePlay();
  else if (shot === 'cheer') sceneCheer();
  else if (shot === 'end') sceneEnd();
  else sceneTitle();
  drawGame(ctx, state);
  document.body.dataset.ready = '1';
} else {
  sceneTitle();
  attachInput(state, {
    start() {
      wakeAudio();
      startGame(state);
    },
  });
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    acc += now - last;
    last = now;
    if (acc >= state.tickMs) {
      acc = 0;
      const cue = stepGame(state);
      playCue(cue);
    }
    drawGame(ctx, state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
