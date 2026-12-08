/**
 * Random numbers and choices from lists.
 *
 * Every random number in the app comes from rand(). In the browser it is
 * rand(). Tests call seed(n) first, which swaps in a small seeded
 * generator, so the same seed always produces the same questions. When a test
 * fails it prints the seed, and you can reproduce that exact question.
 */
import { gcd } from './math.js';

let rng = Math.random;

/** A random number in [0, 1). */
export const rand = () => rng();

/**
 * Make rand() repeatable. Uses mulberry32, a tiny, well-known 32-bit generator:
 * good enough for picking quiz numbers, not for anything security-related.
 */
export function seed(n) {
  let a = n >>> 0;
  rng = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Go back to rand(). */
export function unseed() {
  rng = Math.random;
}

export const R = (a, b) => Math.floor(rand() * (b - a + 1)) + a;
export const pick = (a) => a[Math.floor(rand() * a.length)];
export const nz = (a, b) => {
  let v;
  do v = R(a, b);
  while (v === 0);
  return v;
};
export const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export function stdFromInts() {
  let p, q;
  do {
    p = nz(-6, 6);
    q = nz(-6, 6);
  } while (p === q);
  let A = q,
    B = p,
    C = p * q;
  const g = gcd(gcd(A, B), C);
  A /= g;
  B /= g;
  C /= g;
  if (A < 0) {
    A = -A;
    B = -B;
    C = -C;
  }
  return { A, B, C, p, q };
}
