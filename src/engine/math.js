/**
 * Pure number helpers (no randomness, no HTML).
 */
export const gcd = (a, b) => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    [a, b] = [b, a % b];
  }
  return a || 1;
};
export const lcm = (a, b) => (a * b) / gcd(a, b);
export const frac = (n, d) => {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  return [n / g, d / g];
};
export const isInt = (n) => Math.abs(n - Math.round(n)) < 1e-9;
export const evalP = (cs, x) => cs.reduce((acc, c) => acc * x + c, 0);
