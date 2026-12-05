// WORDWYRM sound: tiny WebAudio synth notes, no audio files. A bright blip
// for a letter, a chord for a banked word, a low buzz for a lost heart.
// Browsers require a user gesture first, so the context wakes on start.

let ctx = null;

export function wakeAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (Ctor) ctx = new Ctor();
}

function tone(freq, at, dur, type, gain) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ctx.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(ctx.currentTime + at);
  osc.stop(ctx.currentTime + at + dur + 0.02);
}

export function playCue(cue) {
  if (!ctx || !cue) return;
  if (cue === 'eat') tone(660, 0, 0.09, 'triangle', 0.16);
  else if (cue === 'berry') {
    tone(520, 0, 0.08, 'sine', 0.15);
    tone(780, 0.06, 0.1, 'sine', 0.15);
  } else if (cue === 'word') {
    tone(523, 0, 0.12, 'triangle', 0.18);
    tone(659, 0.09, 0.12, 'triangle', 0.18);
    tone(784, 0.18, 0.16, 'triangle', 0.18);
  } else if (cue === 'hurt') tone(140, 0, 0.18, 'sawtooth', 0.12);
  else if (cue === 'over') {
    tone(392, 0, 0.16, 'triangle', 0.16);
    tone(330, 0.14, 0.16, 'triangle', 0.16);
    tone(262, 0.28, 0.3, 'triangle', 0.16);
  }
}
