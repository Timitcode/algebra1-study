/**
 * Coordinate-plane graphs as SVG strings.
 * A graph is described by a plain object (a "spec") with a window and a list of items;
 * the G* helpers create those items.
 */
import { sn } from '../engine/format.js';
import { nextId } from './ids.js';

export const Gfn = (f, cls = 'curve', from, to) => ({ k: 'fn', f, cls, from, to });
export const Gpar = (fx_, fy, t0, t1, cls = 'curve') => ({ k: 'par', fx: fx_, fy, t0, t1, cls });
export const Gseg = (x1, y1, x2, y2, cls = 'curve') => ({ k: 'seg', x1, y1, x2, y2, cls });
export const Gpt = (x, y, label, cls = 'pdot', o = {}) => ({ k: 'pt', x, y, label, cls, ...o });
export const Gtxt = (x, y, text, o = {}) => ({ k: 'txt', x, y, text, ...o });
export const Ghalf = (m, b, above, cls = 'shade', xr = [-10, 10]) => ({
  k: 'poly',
  cls,
  pts: [
    [xr[0], m * xr[0] + b],
    [xr[1], m * xr[1] + b],
    [xr[1], above ? 1e4 : -1e4],
    [xr[0], above ? 1e4 : -1e4],
  ],
});
export function niceStep(r) {
  const p = Math.pow(10, Math.floor(Math.log10(r)));
  const m = r / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}
export function niceCeil(v) {
  const s = niceStep(v / 5);
  return Math.ceil(v / s) * s;
}
export function graphSVG(spec, revealed) {
  const W = 360,
    H = 360;
  const [x0, x1, y0, y1] = spec.win;
  const titled = !!spec.xTitle;
  const pl = titled ? 56 : 30,
    pb = titled ? 46 : 24,
    pt = 14,
    pr = 18;
  const X = (x) => ((x - x0) / (x1 - x0)) * W,
    Y = (y) => H - ((y - y0) / (y1 - y0)) * H;
  const gx = spec.gx || niceStep((x1 - x0) / 20),
    gy = spec.gy || niceStep((y1 - y0) / 20);
  const lx = spec.lx || ((x1 - x0) / gx > 14 ? gx * 2 : gx),
    ly = spec.ly || ((y1 - y0) / gy > 14 ? gy * 2 : gy);
  const id = nextId('clip');
  const r3 = (v) => Math.round(v * 1000) / 1000;
  let s = `<svg viewBox="${-pl} ${-pt} ${W + pl + pr} ${H + pt + pb}" class="graph" role="img" aria-label="${spec.alt || 'Coordinate graph'}"><defs><clipPath id="${id}"><rect x="0" y="0" width="${W}" height="${H}"/></clipPath></defs>`;
  s += `<rect class="g-bg" x="0" y="0" width="${W}" height="${H}"/>`;
  let grid = '';
  for (let x = Math.ceil(x0 / gx) * gx; x <= x1 + 1e-9; x += gx) {
    grid += `M${X(x).toFixed(1)} 0V${H}`;
  }
  for (let y = Math.ceil(y0 / gy) * gy; y <= y1 + 1e-9; y += gy) {
    grid += `M0 ${Y(y).toFixed(1)}H${W}`;
  }
  s += `<path class="g-grid" d="${grid}"/>`;
  const ax = Math.min(Math.max(X(0), 0), W),
    ay = Math.min(Math.max(Y(0), 0), H);
  s += `<path class="g-axis" d="M0 ${ay}H${W}M${ax} 0V${H}"/>`;
  const xEdge = ay >= H - 1,
    yEdge = ax <= 1;
  if (!spec.mini)
    for (let x = Math.ceil(x0 / lx) * lx; x <= x1 + 1e-9; x += lx) {
      x = r3(x);
      if (x === 0 && !(xEdge && yEdge)) continue;
      if (x === 0 && xEdge && yEdge) {
        s += `<text class="g-tick edge" x="-6" y="${H + 16}" text-anchor="end">0</text>`;
        continue;
      }
      s += `<text class="g-tick${xEdge ? ' edge' : ''}" x="${X(x).toFixed(1)}" y="${(ay + 15).toFixed(1)}" text-anchor="middle">${sn(x)}</text>`;
    }
  if (!spec.mini)
    for (let y = Math.ceil(y0 / ly) * ly; y <= y1 + 1e-9; y += ly) {
      y = r3(y);
      if (y === 0) continue;
      s += `<text class="g-tick${yEdge ? ' edge' : ''}" x="${(ax - 6).toFixed(1)}" y="${(Y(y) + 4).toFixed(1)}" text-anchor="end">${sn(y)}</text>`;
    }
  if (titled) {
    s += `<text class="g-title" x="${W / 2}" y="${H + 38}" text-anchor="middle">${spec.xTitle}</text>`;
    s += `<text class="g-title" transform="translate(${-44} ${H / 2}) rotate(-90)" text-anchor="middle">${spec.yTitle}</text>`;
  } else {
    s += `<text class="g-axlab" x="${W - 6}" y="${ay - 8}" text-anchor="end">x</text><text class="g-axlab" x="${ax + 8}" y="14">y</text>`;
  }
  const items = [
    ...spec.items.map((it) => ({ it, rv: false })),
    ...(revealed ? (spec.reveal || []).map((it) => ({ it, rv: true })) : []),
  ];
  const layer = (it) =>
    it.k === 'poly'
      ? -1
      : it.cls === 'band' || it.cls === 'hl'
        ? 0
        : it.k === 'pt'
          ? 3
          : it.k === 'txt'
            ? 4
            : it.cls === 'guide' || it.cls === 'tri'
              ? 2
              : 1;
  items.sort((a, b) => layer(a.it) - layer(b.it));
  const CL = (v) => Math.max(-3000, Math.min(3000, v));
  for (const { it, rv } of items) {
    let e = '';
    if (it.k === 'fn' || it.k === 'par') {
      let d = '',
        pen = false;
      const N = 320;
      const a = it.k === 'fn' ? Math.max(it.from ?? x0, x0) : it.t0,
        b = it.k === 'fn' ? Math.min(it.to ?? x1, x1) : it.t1;
      for (let i = 0; i <= N; i++) {
        const t = a + ((b - a) * i) / N;
        const xv = it.k === 'fn' ? t : it.fx(t),
          yv = it.k === 'fn' ? it.f(t) : it.fy(t);
        if (!isFinite(yv) || Math.abs(yv) > 1e4) {
          pen = false;
          continue;
        }
        d += (pen ? 'L' : 'M') + X(xv).toFixed(1) + ' ' + CL(Y(yv)).toFixed(1);
        pen = true;
      }
      e = `<path class="${it.cls}" d="${d}" clip-path="url(#${id})"/>`;
    } else if (it.k === 'poly') {
      e = `<path class="${it.cls}" d="${it.pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + CL(Y(p[1])).toFixed(1)).join('')}Z" clip-path="url(#${id})"/>`;
    } else if (it.k === 'seg') {
      e = `<line class="${it.cls}" x1="${X(it.x1).toFixed(1)}" y1="${Y(it.y1).toFixed(1)}" x2="${X(it.x2).toFixed(1)}" y2="${Y(it.y2).toFixed(1)}" clip-path="url(#${id})"/>`;
    } else if (it.k === 'pt') {
      const px = X(it.x),
        py = Y(it.y);
      e = `<circle class="${it.cls}${it.open ? ' open' : ''}" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5.5"/>`;
      if (it.label) {
        const anc = it.anchor || (px > W - 96 ? 'end' : 'start');
        const dx = it.dx ?? (anc === 'end' ? -9 : 9);
        const dy = it.dy ?? (py < 26 ? 20 : -10);
        e += `<text class="g-label accent" x="${(px + dx).toFixed(1)}" y="${(py + dy).toFixed(1)}" text-anchor="${anc}">${it.label}</text>`;
      }
    } else if (it.k === 'txt') {
      e = `<text class="g-label ${it.cls || ''}" x="${(X(it.x) + (it.dx || 0)).toFixed(1)}" y="${(Y(it.y) + (it.dy || 0)).toFixed(1)}" text-anchor="${it.anchor || 'middle'}">${it.text}</text>`;
    }
    s += rv ? `<g class="rv">${e}</g>` : e;
  }
  return s + '</svg>';
}
export function lbl(fn, text, cls) {
  for (const x of [5, 4, 3, 2, 1, 0, -1, -2, -3, -4, -5]) {
    const y = fn(x);
    if (isFinite(y) && Math.abs(y) <= 5.5)
      return Gtxt(x, y, text, { cls, dx: 10, dy: -8, anchor: 'start' });
  }
  return Gtxt(5, 5, text, { cls });
}
