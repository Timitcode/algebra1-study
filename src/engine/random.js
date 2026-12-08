/**
 * Random numbers and choices from lists.
 */
import { gcd } from './math.js';

export const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const nz = (a, b) => {
  let v;
  do v = R(a, b);
  while (v === 0);
  return v;
};
export const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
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
