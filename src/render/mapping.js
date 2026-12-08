/**
 * Mapping diagrams (input oval → output oval) as SVG strings.
 */
import { sn } from '../engine/format.js';
import { nextId } from './ids.js';

export function mappingSVG(pairs, badX) {
  const ins = [...new Set(pairs.map((p) => p[0]))].sort((a, b) => a - b);
  const outs = [...new Set(pairs.map((p) => p[1]))].sort((a, b) => a - b);
  const n = Math.max(ins.length, outs.length),
    H = n * 46 + 50,
    W = 340,
    top = 30;
  const yi = (i) => top + ((i + 0.5) * (H - top - 10)) / ins.length,
    yo = (i) => top + ((i + 0.5) * (H - top - 10)) / outs.length;
  const id = nextId('ah');
  let s = `<svg viewBox="0 0 ${W} ${H}" class="graph" style="max-width:360px" role="img" aria-label="Mapping diagram"><defs>
  <marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah" d="M0 0L10 5L0 10z"/></marker>
  <marker id="${id}b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="ah bad" d="M0 0L10 5L0 10z"/></marker></defs>`;
  s += `<text class="map-head" x="70" y="16" text-anchor="middle">Input x</text><text class="map-head" x="270" y="16" text-anchor="middle">Output y</text>`;
  s += `<ellipse class="map-oval" cx="70" cy="${(top + H - 10) / 2}" rx="46" ry="${(H - top - 10) / 2}"/><ellipse class="map-oval" cx="270" cy="${(top + H - 10) / 2}" rx="46" ry="${(H - top - 10) / 2}"/>`;
  for (const [x, y] of pairs) {
    const bad = x === badX;
    s += `<line class="map-arrow${bad ? ' bad' : ''}" x1="92" y1="${yi(ins.indexOf(x))}" x2="244" y2="${yo(outs.indexOf(y))}" marker-end="url(#${id}${bad ? 'b' : ''})"/>`;
  }
  ins.forEach(
    (x, i) =>
      (s += `<text class="map-txt" x="70" y="${yi(i) + 5}" text-anchor="middle">${sn(x)}</text>`),
  );
  outs.forEach(
    (y, i) =>
      (s += `<text class="map-txt" x="270" y="${yo(i) + 5}" text-anchor="middle">${sn(y)}</text>`),
  );
  return s + '</svg>';
}
