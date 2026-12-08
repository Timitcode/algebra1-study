/**
 * Number lines (for inequalities) as SVG strings.
 */
import { sn } from '../engine/format.js';

export function nlineSVG(o) {
  const small = !!o.small,
    W = small ? 320 : 400,
    H = small ? 52 : 68,
    pad = 18,
    y = small ? 20 : 26;
  const lo = o.lo,
    hi = o.hi,
    X = (v) => pad + ((v - lo) / (hi - lo)) * (W - 2 * pad);
  const span = hi - lo,
    anchor = o.anchor ?? 0;
  const chars = Math.max(...[lo, hi].map((v) => sn(Math.round(v)).length));
  const px = (W - 2 * pad) / span;
  let step = [1, 2, 5, 10, 20, 50, 100].find((s) => s * px >= chars * 7.5 + 6) || 100;
  let s = `<svg viewBox="0 0 ${W} ${H}" class="nl${small ? ' small' : ''}" role="img" aria-label="${o.alt || 'Number line'}">`;
  s += `<line class="nl-axis" x1="6" y1="${y}" x2="${W - 6}" y2="${y}"/><path class="nl-ah" d="M2 ${y}l9 -5v10zM${W - 2} ${y}l-9 -5v10z"/>`;
  const tStep = span <= 40 ? 1 : step;
  for (let v = Math.ceil(lo / tStep) * tStep; v <= hi + 1e-9; v += tStep) {
    const lab = Math.round((v - anchor) / step) * step + anchor === v;
    s += `<line class="nl-tick" x1="${X(v).toFixed(1)}" y1="${y - (lab ? 6 : 4)}" x2="${X(v).toFixed(1)}" y2="${y + (lab ? 6 : 4)}"/>`;
    if (lab)
      s += `<text class="nl-num" x="${X(v).toFixed(1)}" y="${y + 20}" text-anchor="middle">${sn(v)}</text>`;
  }
  for (const p of o.parts || []) {
    const a = p.a === -Infinity ? 8 : X(p.a),
      b = p.b === Infinity ? W - 8 : X(p.b);
    if (p.a !== p.b)
      s += `<line class="nl-sol" x1="${a.toFixed(1)}" y1="${y}" x2="${b.toFixed(1)}" y2="${y}"/>`;
    if (p.a === -Infinity) s += `<path class="nl-solah" d="M1 ${y}l12 -7v14z"/>`;
    if (p.b === Infinity) s += `<path class="nl-solah" d="M${W - 1} ${y}l-12 -7v14z"/>`;
    const dot = (x, open) =>
      `<circle class="${open ? 'nl-open' : 'nl-dot'}" cx="${x.toFixed(1)}" cy="${y}" r="6"/>`;
    if (isFinite(p.a)) s += dot(a, p.ao);
    if (isFinite(p.b) && p.b !== p.a) s += dot(b, p.bo);
  }
  return s + '</svg>';
}
