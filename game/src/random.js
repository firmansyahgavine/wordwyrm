// Seeded randomness for WORDWYRM: one small mulberry32 generator, so a seed
// always deals the same words, tiles and sparkles — handy for fair rounds
// and for the maker's screenshots, which must show the game exactly.

export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngInt(rng, maxExclusive) {
  return Math.floor(rng() * maxExclusive);
}

export function rngPick(rng, list) {
  return list[rngInt(rng, list.length)];
}

export function rngShuffle(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = rngInt(rng, i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
