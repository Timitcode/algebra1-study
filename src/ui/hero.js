/**
 * The animated graph on the start screen.
 */
import { Gfn, Gpt, graphSVG } from '../render/graph.js';
import { $ } from './dom.js';

let heroRAF = null;
const heroPts = [
  [1, 1.2],
  [1.8, 2.5],
  [2.6, 1.9],
  [3.2, 3.4],
  [4.1, 3.0],
  [4.8, 4.4],
  [5.5, 3.8],
  [6.3, 5.3],
  [7.1, 4.7],
  [7.8, 6.1],
  [8.6, 5.8],
  [9.2, 6.9],
];
const heroSpec = {
  win: [0, 10, 0, 8],
  items: [...heroPts.map(([x, y]) => Gpt(x, y, null, 'dot')), Gfn((x) => 0.6 * x + 1, 'curve2')],
  reveal: [],
};
function heroInit() {
  $('#heroGraph').innerHTML = graphSVG(
    {
      ...heroSpec,
      alt: 'Scatter plot with a line of fit y = 0.6x + 1 and a point moving along the line',
    },
    false,
  );
  const svg = $('#heroGraph svg');
  const ns = 'http://www.w3.org/2000/svg';
  const mkEl = (tag, attrs) => {
    const el = document.createElementNS(ns, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    svg.appendChild(el);
    return el;
  };
  heroInit.v = mkEl('line', { class: 'guide' });
  heroInit.h = mkEl('line', { class: 'guide' });
  heroInit.d = mkEl('circle', { class: 'pdot', r: 7 });
}
function heroDraw(x) {
  const W = 360,
    H = 360,
    [x0, x1, y0, y1] = heroSpec.win,
    X = (v) => ((v - x0) / (x1 - x0)) * W,
    Y = (v) => H - ((v - y0) / (y1 - y0)) * H;
  const y = 0.6 * x + 1,
    px = X(x),
    py = Y(y),
    ax = X(0),
    ay = Y(0);
  const set = (el, a) => {
    for (const k in a) el.setAttribute(k, a[k]);
  };
  set(heroInit.v, { x1: px, y1: ay, x2: px, y2: py });
  set(heroInit.h, { x1: px, y1: py, x2: ax, y2: py });
  set(heroInit.d, { cx: px, cy: py });
  $('#heroRead').textContent = `x = ${x.toFixed(1)}, y = ${y.toFixed(2)}`;
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function startHero() {
  stopHero();
  if (reduced) {
    heroDraw(4);
    return;
  }
  const t0 = performance.now();
  const loop = (t) => {
    heroDraw(5 + 4 * Math.sin((t - t0) / 2200));
    heroRAF = requestAnimationFrame(loop);
  };
  heroRAF = requestAnimationFrame(loop);
}
export function stopHero() {
  if (heroRAF) cancelAnimationFrame(heroRAF);
  heroRAF = null;
}

export function initHero() {
  heroInit();
  heroDraw(4);
  startHero();
}
