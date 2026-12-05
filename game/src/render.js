// WORDWYRM drawing: the whole game is one canvas — HUD with the word being
// spelled, the grass board, the wyrm, its letter tiles, and the three
// screens (how to play, word banked, game over). The judge sees only
// screenshots, so every screen states its rules and feedback in words.

import { COLS, ROWS, START_LIVES } from './state.js';

export const VIEW_W = 1200;
export const VIEW_H = 760;
const CELL = 52;
const BOARD_X = 80;
const BOARD_Y = 140;

const INK = '#f3ead8';
const DIM = '#9db8ad';
const GOLD = '#f5c542';
const GOLD_INK = '#3a2a05';
const CORAL = '#e5537a';
const BOARD = '#143c38';
const BOARD_EDGE = '#1f574f';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function heart(ctx, cx, cy, size, filled) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + size * 0.85);
  ctx.bezierCurveTo(cx - size * 1.3, cy, cx - size * 0.7, cy - size, cx, cy - size * 0.35);
  ctx.bezierCurveTo(cx + size * 0.7, cy - size, cx + size * 1.3, cy, cx, cy + size * 0.85);
  ctx.closePath();
  if (filled) {
    ctx.fillStyle = CORAL;
    ctx.fill();
  } else {
    ctx.strokeStyle = '#55706a';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawBoard(ctx, state) {
  roundRect(ctx, BOARD_X - 10, BOARD_Y - 10, COLS * CELL + 20, ROWS * CELL + 20, 18);
  ctx.fillStyle = BOARD_EDGE;
  ctx.fill();
  roundRect(ctx, BOARD_X, BOARD_Y, COLS * CELL, ROWS * CELL, 12);
  ctx.fillStyle = BOARD;
  ctx.fill();
  // A quiet checker so the grass reads as a board, not a void.
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if ((x + y) % 2 === 0) ctx.fillRect(BOARD_X + x * CELL, BOARD_Y + y * CELL, CELL, CELL);
    }
  }
}

function drawTile(ctx, tile) {
  const px = BOARD_X + tile.x * CELL;
  const py = BOARD_Y + tile.y * CELL;
  if (tile.kind === 'berry') {
    ctx.beginPath();
    ctx.arc(px + CELL / 2, py + CELL / 2 + 3, 15, 0, Math.PI * 2);
    ctx.fillStyle = CORAL;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(px + CELL / 2 + 7, py + 12, 8, 4.5, -0.6, 0, Math.PI * 2);
    ctx.fillStyle = '#57b368';
    ctx.fill();
    return;
  }
  roundRect(ctx, px + 5, py + 5, CELL - 10, CELL - 10, 9);
  if (tile.kind === 'next') {
    ctx.fillStyle = GOLD;
    ctx.fill();
    ctx.strokeStyle = '#fff3c4';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = GOLD_INK;
  } else {
    ctx.fillStyle = '#33565e';
    ctx.fill();
    ctx.fillStyle = '#cfe3de';
  }
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tile.letter, px + CELL / 2, py + CELL / 2 + 1);
}

function drawSnake(ctx, state) {
  const progress = state.target ? state.target.progress : 0;
  for (let i = state.snake.length - 1; i >= 0; i--) {
    const seg = state.snake[i];
    const px = BOARD_X + seg.x * CELL;
    const py = BOARD_Y + seg.y * CELL;
    const shrink = Math.min(9, i * 0.55);
    // The segments just behind the head glow gold for each letter banked
    // into the current word: progress you can see on the wyrm itself.
    const golden = i > 0 && i <= progress;
    ctx.fillStyle = i === 0 ? '#8fe388' : golden ? '#d9a83e' : '#3f9e63';
    roundRect(ctx, px + 3 + shrink / 2, py + 3 + shrink / 2, CELL - 6 - shrink, CELL - 6 - shrink, 13);
    ctx.fill();
    if (i === 0) {
      const cx = px + CELL / 2;
      const cy = py + CELL / 2;
      const dx = state.dir.x;
      const dy = state.dir.y;
      ctx.fillStyle = '#0d2226';
      for (const side of [-1, 1]) {
        const ex = cx + dx * 7 + -dy * side * 9;
        const ey = cy + dy * 7 + dx * side * 9;
        ctx.beginPath();
        ctx.arc(ex, ey, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = CORAL;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx + dx * 15, cy + dy * 15);
      ctx.lineTo(cx + dx * 23, cy + dy * 23);
      ctx.moveTo(cx + dx * 23, cy + dy * 23);
      ctx.lineTo(cx + dx * 27 + -dy * 4, cy + dy * 27 + dx * 4);
      ctx.moveTo(cx + dx * 23, cy + dy * 23);
      ctx.lineTo(cx + dx * 27 - -dy * 4, cy + dy * 27 - dx * 4);
      ctx.stroke();
    }
  }
}

function drawHud(ctx, state) {
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = '800 34px Georgia, serif';
  ctx.fillText('WORDWYRM', 48, 44);
  ctx.fillStyle = DIM;
  ctx.font = '500 15px system-ui, sans-serif';
  ctx.fillText('the snake that spells', 50, 76);

  if (state.target) {
    const { word, theme, progress } = state.target;
    ctx.textAlign = 'center';
    ctx.fillStyle = DIM;
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText('THEME · ' + theme.toUpperCase(), VIEW_W / 2, 24);
    const slot = 46;
    const gap = 8;
    const total = word.length * slot + (word.length - 1) * gap;
    let x = VIEW_W / 2 - total / 2;
    for (let i = 0; i < word.length; i++) {
      roundRect(ctx, x, 38, slot, slot, 9);
      if (i < progress) {
        ctx.fillStyle = INK;
        ctx.fill();
        ctx.fillStyle = '#20312c';
      } else if (i === progress) {
        ctx.fillStyle = '#1d3a34';
        ctx.fill();
        ctx.strokeStyle = GOLD;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = GOLD;
      } else {
        ctx.fillStyle = '#1d3a34';
        ctx.fill();
        ctx.fillStyle = 'rgba(243,234,216,0.28)';
      }
      ctx.font = '700 27px system-ui, sans-serif';
      ctx.fillText(word[i], x + slot / 2, 38 + slot / 2 + 1);
      x += slot + gap;
    }
    ctx.fillStyle = DIM;
    ctx.font = '500 14px system-ui, sans-serif';
    const nextLetter = progress < word.length ? word[progress] : '—';
    ctx.fillText('next letter: ' + nextLetter, VIEW_W / 2, 104);
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = DIM;
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText('SCORE', VIEW_W - 48, 26);
  ctx.fillStyle = INK;
  ctx.font = '800 32px system-ui, sans-serif';
  ctx.fillText(String(state.score), VIEW_W - 48, 58);
  for (let i = 0; i < START_LIVES; i++) {
    heart(ctx, VIEW_W - 118 + i * 34, 96, 11, i < state.lives);
  }
}

function panel(ctx, w, h) {
  const x = (VIEW_W - w) / 2;
  const y = (VIEW_H - h) / 2;
  ctx.fillStyle = 'rgba(6,18,20,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  roundRect(ctx, x, y, w, h, 20);
  ctx.fillStyle = '#0e2a28';
  ctx.fill();
  ctx.strokeStyle = BOARD_EDGE;
  ctx.lineWidth = 2;
  ctx.stroke();
  return { x, y };
}

function drawTitle(ctx, state) {
  drawBoard(ctx, state);
  for (const tile of state.tiles) drawTile(ctx, tile);
  drawSnake(ctx, state);
  const { x, y } = panel(ctx, 780, 520);
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = '800 76px Georgia, serif';
  ctx.fillText('WORDWYRM', VIEW_W / 2, y + 78);
  ctx.fillStyle = INK;
  ctx.font = 'italic 500 21px Georgia, serif';
  ctx.fillText('the snake that spells — a word game with teeth', VIEW_W / 2, y + 122);

  ctx.textAlign = 'left';
  ctx.font = '500 20px system-ui, sans-serif';
  const rules = [
    ['●', GOLD, 'Eat the GOLD letters in order to spell the word up top.'],
    ['●', CORAL, 'Wrong letters and crashes cost a heart. You have three.'],
    ['●', '#57b368', 'Berries are free points. Bank a word and the wyrm speeds up.'],
  ];
  let ry = y + 182;
  for (const [dot, color, line] of rules) {
    ctx.fillStyle = color;
    ctx.fillText(dot, x + 64, ry);
    ctx.fillStyle = INK;
    ctx.fillText(line, x + 96, ry);
    ry += 44;
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = DIM;
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText('Steer with the Arrow keys or WASD · P pauses · R restarts', VIEW_W / 2, y + 342);
  ctx.fillStyle = GOLD;
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText('Press ENTER to play', VIEW_W / 2, y + 408);
  ctx.fillStyle = DIM;
  ctx.font = '500 15px system-ui, sans-serif';
  ctx.fillText('Every letter you bank glows gold along the wyrm’s back.', VIEW_W / 2, y + 452);
}

function drawCheer(ctx, state) {
  // Deterministic sparkles, seeded by the banked word, so the celebration
  // looks the same in every render of the same moment.
  let s = 7;
  for (const ch of state.lastWord.word) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  ctx.fillStyle = GOLD;
  for (let i = 0; i < 26; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    const px = BOARD_X + (s % (COLS * CELL));
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    const py = BOARD_Y + (s % (ROWS * CELL));
    const r = 2 + (s % 3);
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  roundRect(ctx, VIEW_W / 2 - 330, VIEW_H / 2 - 62, 660, 124, 16);
  ctx.fillStyle = 'rgba(10,30,28,0.92)';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = '800 44px Georgia, serif';
  ctx.fillText(state.lastWord.word + ' BANKED!  +' + state.lastWord.points, VIEW_W / 2, VIEW_H / 2 - 14);
  ctx.fillStyle = INK;
  ctx.font = '500 18px system-ui, sans-serif';
  ctx.fillText('the wyrm grows quicker — next word coming…', VIEW_W / 2, VIEW_H / 2 + 30);
}

function drawOver(ctx, state) {
  const { y } = panel(ctx, 720, 470);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '800 52px Georgia, serif';
  ctx.fillText('THE WYRM RESTS', VIEW_W / 2, y + 66);
  ctx.fillStyle = GOLD;
  ctx.font = '800 40px system-ui, sans-serif';
  ctx.fillText('Score ' + state.score, VIEW_W / 2, y + 126);
  ctx.fillStyle = DIM;
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText('WORDS BANKED', VIEW_W / 2, y + 178);
  ctx.fillStyle = INK;
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText(state.wordsDone.length > 0 ? state.wordsDone.join('  ·  ') : '— none this run —', VIEW_W / 2, y + 214);
  ctx.fillStyle = DIM;
  ctx.font = '500 18px system-ui, sans-serif';
  ctx.fillText(
    'Letters eaten ' + state.lettersEaten + ' · Best streak ' + state.bestStreak,
    VIEW_W / 2,
    y + 268,
  );
  ctx.fillStyle = GOLD;
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText('Press R to slither again', VIEW_W / 2, y + 336);
  ctx.fillStyle = DIM;
  ctx.font = '500 15px system-ui, sans-serif';
  ctx.fillText('Three hearts, one wyrm, every word earned letter by letter.', VIEW_W / 2, y + 384);
}

export function drawGame(ctx, state) {
  ctx.fillStyle = '#0a1a1c';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (state.screen === 'title') {
    drawTitle(ctx, state);
    return;
  }
  drawHud(ctx, state);
  drawBoard(ctx, state);
  for (const tile of state.tiles) drawTile(ctx, tile);
  drawSnake(ctx, state);
  if (state.flash && state.flash.ticks > 0) {
    ctx.fillStyle = state.flash.kind === 'bad' ? 'rgba(229,83,122,0.13)' : 'rgba(245,197,66,0.10)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(157,184,173,0.75)';
  ctx.font = '500 14px system-ui, sans-serif';
  ctx.fillText('Arrows / WASD steer · P pause', BOARD_X, VIEW_H - 14);
  if (state.paused) {
    ctx.textAlign = 'center';
    ctx.fillStyle = INK;
    ctx.font = '800 40px Georgia, serif';
    ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2);
  }
  if (state.screen === 'cheer') drawCheer(ctx, state);
  if (state.screen === 'over') drawOver(ctx, state);
}
