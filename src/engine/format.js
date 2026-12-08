/**
 * Turn numbers and expressions into display HTML.
 * Every function here returns a string; none of them touch the page.
 */
import { frac } from './math.js';

export const MINUS = '−';
export const sn = (n) => {
  n = Math.round(n * 1000) / 1000;
  return n < 0 ? MINUS + Math.abs(n) : String(n);
};
export const par = (n) => (n < 0 ? `(${sn(n)})` : sn(n));
export const frHTML = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
export const fracH = (n, d) => {
  if (d === 0) return 'undefined';
  const [p, q] = frac(n, d);
  if (q === 1) return sn(p);
  return (p < 0 ? MINUS : '') + frHTML(Math.abs(p), q);
};
export const V = (v) => `<i>${v}</i>`;
export const F = (f, arg) => `<i>${f}</i>(${arg})`;
export const fx = (f = 'f', v = 'x') => F(f, V(v));
export function coefX(n, d, v) {
  const [p, q] = frac(n, d);
  if (p === 0) return '';
  const a = Math.abs(p);
  const c = q === 1 ? (a === 1 ? '' : a) : frHTML(a, q);
  return (p < 0 ? MINUS : '') + c + V(v);
}
export function linE(n, d, b, v = 'x') {
  const t = coefX(n, d, v);
  if (!t) return sn(b);
  return t + (b === 0 ? '' : (b > 0 ? ' + ' : ' − ') + Math.abs(b));
}
export const yEq = (n, d, b) => `${V('y')} = ${linE(n, d, b)}`;
export function poly(cs, v = 'x') {
  const deg = cs.length - 1;
  let out = '';
  cs.forEach((c, i) => {
    const p = deg - i;
    if (c === 0) return;
    const a = Math.abs(c);
    const body = p === 0 ? String(a) : (a === 1 ? '' : a) + V(v) + (p > 1 ? `<sup>${p}</sup>` : '');
    out += out === '' ? (c < 0 ? MINUS : '') + body : (c < 0 ? ' − ' : ' + ') + body;
  });
  return out || '0';
}
export function polySub(cs, k) {
  const deg = cs.length - 1;
  let out = '';
  cs.forEach((c, i) => {
    const p = deg - i;
    if (c === 0) return;
    const a = Math.abs(c);
    const body =
      p === 0 ? String(a) : (a === 1 ? '' : a) + `(${sn(k)})` + (p > 1 ? `<sup>${p}</sup>` : '');
    out += out === '' ? (c < 0 ? MINUS : '') + body : (c < 0 ? ' − ' : ' + ') + body;
  });
  return out || '0';
}
export const ineq = (l, h, v, strict) => {
  const o = strict ? '&lt;' : '≤';
  return `${sn(l)} ${o} ${V(v)} ${o} ${sn(h)}`;
};
export const ptH = (x, y) => `(${sn(x)}, ${sn(y)})`;
export const setH = (a) =>
  `{${[...new Set(a)]
    .sort((p, q) => p - q)
    .map(sn)
    .join(', ')}}`;
export const unitsW = (n) => `${Math.abs(n)} unit${Math.abs(n) === 1 ? '' : 's'}`;
export const stdTerm = (A, v) => (A === 1 ? '' : A === -1 ? MINUS : sn(A)) + V(v);
export const stdH = (A, B, C) =>
  `${stdTerm(A, 'x')} ${B < 0 ? '−' : '+'} ${Math.abs(B) === 1 ? '' : Math.abs(B)}${V('y')} = ${sn(C)}`;
export const aStr = (a) =>
  a === 1
    ? ''
    : a === -1
      ? MINUS
      : a === 0.5
        ? frHTML(1, 2)
        : a === -0.5
          ? MINUS + frHTML(1, 2)
          : sn(a);
export const absIn = (h) => `|${V('x')}${h === 0 ? '' : (h > 0 ? ' − ' : ' + ') + Math.abs(h)}|`;
export const absE = (a, h, k) =>
  `${aStr(a)}${absIn(h)}${k === 0 ? '' : (k > 0 ? ' + ' : ' − ') + Math.abs(k)}`;
export const gAbs = (a, h, k) => `${fx('g')} = ${absE(a, h, k)}`;
