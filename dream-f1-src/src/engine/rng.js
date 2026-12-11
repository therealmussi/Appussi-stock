// Helper RNG condivisi (puri, nessun DOM).
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const rnd = (lo, hi) => lo + Math.random() * (hi - lo);
export const jitter = (amt) => (Math.random() * 2 - 1) * amt;
export const chance = (p) => Math.random() < p;
export const rndInt = (lo, hi) => Math.floor(lo + Math.random() * (hi - lo + 1));
export const round1 = (v) => Math.round(v * 10) / 10;
export const pickFrom = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
