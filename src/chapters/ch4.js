/**
 * Chapter 4: Writing Linear Functions.
 * Default export: an object keyed by section id ("4.1", ...). Each section lists
 * question generators (gens) and word-problem generators (word).
 */
import { mk } from '../engine/choices.js';
import {
  F,
  MINUS,
  V,
  aStr,
  absE,
  coefX,
  frHTML,
  fracH,
  fx,
  linE,
  par,
  polySub,
  ptH,
  sn,
  stdH,
  yEq,
} from '../engine/format.js';
import { frac, isInt } from '../engine/math.js';
import { R, nz, pick, shuffle } from '../engine/random.js';
import { Gfn, Gpt, Gseg, Gtxt, lbl, niceCeil } from '../render/graph.js';

/* ============ Chapter 4 helpers ============ */
const SL = [
  [1, 1],
  [2, 1],
  [3, 1],
  [4, 1],
  [-1, 1],
  [-2, 1],
  [-3, 1],
  [-4, 1],
  [1, 2],
  [-1, 2],
  [3, 2],
  [-3, 2],
  [1, 3],
  [-1, 3],
  [2, 3],
  [-2, 3],
];
const coefS = (n, d) => {
  const [p, q] = frac(n, d);
  const a = Math.abs(p);
  return (p < 0 ? MINUS : '') + (q === 1 ? (a === 1 ? '' : String(a)) : frHTML(a, q));
};
const subH = (v, c) => (c === 0 ? V(v) : `${V(v)} ${c > 0 ? '−' : '+'} ${Math.abs(c)}`);
const psH = (n, d, x1, y1) => {
  const c = coefS(n, d);
  const inner = x1 === 0 ? V('x') : c === '' ? subH('x', x1) : `(${subH('x', x1)})`;
  return `${subH('y', y1)} = ${c}${inner}`;
};
const PSF = `${V('y')} − ${V('y')}<sub>1</sub> = ${V('m')}(${V('x')} − ${V('x')}<sub>1</sub>)`;
const fxEq = (n, d, b, f = 'f') => `${fx(f)} = ${linE(n, d, b)}`;
const ltH = (v, c) => `${V(v)} &lt; ${sn(c)}`,
  leH = (v, c) => `${V(v)} ≤ ${sn(c)}`,
  gtH = (v, c) => `${V(v)} &gt; ${sn(c)}`,
  geH = (v, c) => `${V(v)} ≥ ${sn(c)}`;
const pwH = (lhs, rows) =>
  `<span class="pw"><span>${lhs} =</span><span class="pw-b" style="font-size:${(1.2 + rows.length * 0.62).toFixed(2)}em">{</span><span class="pw-r">${rows.map(([e, c]) => `<span>${e}, &nbsp;if ${c}</span>`).join('')}</span></span>`;
const ord = (n) => {
  const s = ['th', 'st', 'nd', 'rd'],
    v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};
function slopeTri(x1, y1, run, rise, o = {}) {
  const x2 = x1 + run;
  return [
    Gseg(x1, y1, x2, y1, 'tri'),
    Gseg(x2, y1, x2, y1 + rise, 'tri'),
    Gtxt(x1 + run / 2, y1, `run ${sn(run)}`, { cls: 'accent', dy: rise > 0 ? 17 : -9 }),
    Gtxt(x2, y1 + rise / 2, `rise ${sn(rise)}`, {
      cls: 'accent',
      dx: 8,
      dy: 4,
      anchor: 'start',
      ...o,
    }),
  ];
}
function fitStats(pts) {
  const n = pts.length;
  let mx = 0,
    my = 0;
  for (const [x, y] of pts) {
    mx += x;
    my += y;
  }
  mx /= n;
  my /= n;
  let sxx = 0,
    syy = 0,
    sxy = 0;
  for (const [x, y] of pts) {
    sxx += (x - mx) ** 2;
    syy += (y - my) ** 2;
    sxy += (x - mx) * (y - my);
  }
  const m = sxy / sxx;
  return { m, b: my - m * mx, r: syy ? sxy / Math.sqrt(sxx * syy) : 0 };
}
const gauss = () => {
  let u = 0;
  while (!u) u = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random());
};
function scatter(n, fn, sd, x0, x1, y0, y1) {
  const pts = [];
  const pad = (y1 - y0) * 0.03;
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5 + (Math.random() - 0.5) * 0.8)) / n;
    let y = fn(x) + gauss() * sd;
    y = Math.max(y0 + pad, Math.min(y1 - pad, y));
    pts.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
  }
  return pts;
}
const dots = (pts) => pts.map(([x, y]) => Gpt(x, y, null, 'dot'));
const mapPts = (pts, xr, yr, dx = 10, dy = 10) =>
  pts.map(([x, y]) => [xr[0] + (x / dx) * (xr[1] - xr[0]), yr[0] + (y / dy) * (yr[1] - yr[0])]);

/* ============ 4.1 Slope-Intercept Form ============ */
function s1_graph() {
  const [n, d] = pick(SL.filter((s) => Math.abs(s[0]) <= 3 && s[1] <= 2)),
    b = nz(-4, 4);
  const f = (x) => (n / d) * x + b;
  const m = mk(yEq(n, d, b), [yEq(n, d, -b), yEq(-n, d, b), yEq(d, n, b), yEq(b, 1, n)], () =>
    yEq(n, d, b + nz(-2, 2)),
  );
  return {
    skill: 'Slope-intercept form from a graph',
    prompt: `Which equation in <b>slope-intercept form</b> represents this line?`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn(f), Gpt(0, b, null, 'dot'), Gpt(d, b + n, null, 'dot')],
      reveal: [Gpt(0, b, ptH(0, b), 'pdot', { anchor: 'end', dx: -9 }), ...slopeTri(0, b, d, n)],
    },
    ...m,
    explain: `Find ${V('b')} first: the line crosses the y-axis at ${ptH(0, b)}, so ${V('b')} = ${sn(b)}. From there, move to the next marked point: right ${d} and ${n > 0 ? 'up' : 'down'} ${Math.abs(n)}. So ${V('m')} = ${fracH(n, d)}, and the equation is ${yEq(n, d, b)}.`,
  };
}
function s1_slopePt() {
  let n, d, x0, b, y0;
  do {
    [n, d] = pick(SL);
    x0 = d * nz(-4, 4);
    b = R(-8, 8);
    y0 = (n / d) * x0 + b;
  } while (Math.abs(y0) > 10 || y0 === 0 || y0 === b);
  const mx = (n / d) * x0;
  const m = mk(yEq(n, d, b), [yEq(n, d, y0 + mx), yEq(n, d, y0), yEq(n, d, -b), yEq(d, n, b)], () =>
    yEq(n, d, b + nz(-3, 3)),
  );
  return {
    skill: 'Slope and a point',
    prompt: `Write an equation in slope-intercept form of the line that passes through ${ptH(x0, y0)} and has a slope of ${fracH(n, d)}.`,
    vis: {
      type: 'card',
      title: 'Slope-intercept form',
      big: `${V('y')} = ${V('m')}${V('x')} + ${V('b')}`,
      body: 'You know m. Substitute the point for x and y, then solve for b.',
    },
    rvis: {
      type: 'graph',
      win: [-10, 10, -10, 10],
      items: [Gfn((x) => (n / d) * x + b), Gpt(x0, y0, ptH(x0, y0), 'dot')],
      reveal: [
        Gpt(0, b, ptH(0, b), 'pdot', {
          anchor: n / d > 0 ? 'end' : 'start',
          dx: n / d > 0 ? -9 : 9,
        }),
      ],
    },
    ...m,
    explain: `Substitute ${V('m')} = ${fracH(n, d)}, ${V('x')} = ${sn(x0)} and ${V('y')} = ${sn(y0)} into ${V('y')} = ${V('m')}${V('x')} + ${V('b')}: ${sn(y0)} = ${fracH(n, d)}(${sn(x0)}) + ${V('b')}, so ${sn(y0)} = ${sn(mx)} + ${V('b')} and ${V('b')} = ${sn(b)}. The equation is ${yEq(n, d, b)}.`,
  };
}
function s1_twoPts() {
  let n,
    d,
    b,
    x1,
    x2,
    y1,
    y2,
    g = 0;
  do {
    [n, d] = pick(SL);
    b = R(-9, 9);
    x1 = d * R(-4, 4);
    x2 = d * R(-4, 4);
    y1 = (n / d) * x1 + b;
    y2 = (n / d) * x2 + b;
    g++;
  } while (
    g < 300 &&
    (x1 === x2 ||
      Math.abs(y1) > 11 ||
      Math.abs(y2) > 11 ||
      Math.abs(x2 - x1) > 9 ||
      Math.abs(x1) > 9 ||
      Math.abs(x2) > 9)
  );
  const dy = y2 - y1,
    dx = x2 - x1,
    mx = (n / d) * x1;
  const m = mk(yEq(n, d, b), [yEq(n, d, y1 + mx), yEq(n, d, y1), yEq(d, n, b), yEq(-n, d, b)], () =>
    yEq(n, d, b + nz(-3, 3)),
  );
  return {
    skill: 'Two points',
    prompt: `Write an equation in slope-intercept form of the line that passes through ${ptH(x1, y1)} and ${ptH(x2, y2)}.`,
    vis: {
      type: 'card',
      title: 'Step 1: slope',
      big: `${V('m')} = ${frHTML(`${V('y')}<sub>2</sub> − ${V('y')}<sub>1</sub>`, `${V('x')}<sub>2</sub> − ${V('x')}<sub>1</sub>`)}`,
      body: 'Step 2: substitute one point into y = mx + b to find b.',
    },
    rvis: {
      type: 'graph',
      win: [-10, 10, -12, 12],
      items: [
        Gfn((x) => (n / d) * x + b),
        Gpt(x1, y1, ptH(x1, y1), 'dot'),
        Gpt(x2, y2, ptH(x2, y2), 'dot'),
      ],
      reveal: [
        Gpt(0, b, ptH(0, b), 'pdot', {
          anchor: n / d > 0 ? 'end' : 'start',
          dx: n / d > 0 ? -9 : 9,
        }),
      ],
    },
    ...m,
    explain: `Slope: ${V('m')} = ${frHTML(`${sn(y2)} − ${par(y1)}`, `${sn(x2)} − ${par(x1)}`)} = ${frHTML(sn(dy), sn(dx))} = ${fracH(n, d)}. Substitute ${ptH(x1, y1)}: ${sn(y1)} = ${fracH(n, d)}(${sn(x1)}) + ${V('b')}, so ${sn(y1)} = ${sn(mx)} + ${V('b')} and ${V('b')} = ${sn(b)}. The equation is ${yEq(n, d, b)}.`,
  };
}
const W41 = [
  {
    s: (M, x, y) =>
      `A pool is being filled with water at a rate of ${M} gallons per minute. After ${x} minutes, the pool holds ${y} gallons.`,
    dec: false,
    M: () => pick([5, 6, 8, 10, 12]),
    B: () => 10 * R(4, 25),
    u: 'minute',
    fmt: (v) => `${v} gallons`,
    xT: 'time (min)',
    yT: 'water (gal)',
    def: 'the amount of water <i>y</i> (in gallons) in the pool after <i>x</i> minutes',
    start: 'the amount of water in the pool when filling started',
    pq: (x) => `How much water will the pool hold after ${x} minutes?`,
  },
  {
    s: (M, x, y) =>
      `You buy a $${M} lunch every school day with a gift card. After ${x} days, the card has $${y} left.`,
    dec: true,
    M: () => pick([5, 6, 8]),
    B: () => pick([90, 100, 120, 150]),
    u: 'day',
    fmt: (v) => `$${v}`,
    xT: 'school days',
    yT: 'balance ($)',
    def: 'the balance <i>y</i> (in dollars) on the card after <i>x</i> days',
    start: 'the starting balance on the gift card',
    pq: (x) => `How much will be left on the card after ${x} days?`,
  },
  {
    s: (M, x, y) =>
      `A sunflower grows ${M} centimeters each week. After ${x} weeks, it is ${y} centimeters tall.`,
    dec: false,
    M: () => pick([3, 4, 5, 6]),
    B: () => R(5, 20),
    u: 'week',
    fmt: (v) => `${v} cm`,
    xT: 'weeks',
    yT: 'height (cm)',
    def: 'the height <i>y</i> (in centimeters) of the sunflower after <i>x</i> weeks',
    start: 'the height of the sunflower when it was first measured',
    pq: (x) => `How tall will the sunflower be after ${x} weeks?`,
  },
  {
    s: (M, x, y) =>
      `A hiker walks down a trail, dropping ${M} feet in elevation each minute. After ${x} minutes, she is at an elevation of ${y} feet.`,
    dec: true,
    M: () => pick([10, 15, 20, 25]),
    B: () => 100 * R(20, 40),
    u: 'minute',
    fmt: (v) => `${v} ft`,
    xT: 'time (min)',
    yT: 'elevation (ft)',
    def: 'the hiker’s elevation <i>y</i> (in feet) after <i>x</i> minutes',
    start: 'the elevation where the hiker started',
    pq: (x) => `What will her elevation be after ${x} minutes?`,
  },
  {
    s: (M, x, y) =>
      `A new video channel gains ${M} subscribers each day. After ${x} days, it has ${y} subscribers.`,
    dec: false,
    M: () => pick([12, 15, 20, 25]),
    B: () => R(30, 120),
    u: 'day',
    fmt: (v) => `${v} subscribers`,
    xT: 'days',
    yT: 'subscribers',
    def: 'the number of subscribers <i>y</i> after <i>x</i> days',
    start: 'the number of subscribers the channel had at the start',
    pq: (x) => `How many subscribers will the channel have after ${x} days?`,
  },
];
function s1_word() {
  const c = pick(W41),
    M = c.M(),
    B = c.B(),
    s = c.dec ? -M : M;
  const xmax = c.dec ? Math.min(20, Math.floor(B / M)) : c.u === 'minute' ? 20 : 12;
  const x1 = R(2, Math.floor(xmax / 2)),
    y1 = B + s * x1;
  const ask = pick(['eq', 'start', 'predict']);
  const intro = c.s(M, x1, y1),
    eq = yEq(s, 1, B);
  const work = `The rate is the slope, so ${V('m')} = ${sn(s)}${c.dec ? ' (negative because the amount goes down)' : ''}. Use the point ${ptH(x1, y1)} to find ${V('b')}: ${y1} = ${sn(s)}(${x1}) + ${V('b')}, so ${V('b')} = ${y1} ${s > 0 ? '−' : '+'} ${M * x1} = ${B}.`;
  const reveal = [
    Gpt(0, B, `(0, ${B})`, 'pdot', { anchor: 'start', dx: 10, dy: c.dec ? 18 : -10 }),
  ];
  let m, prompt, explain;
  if (ask === 'eq') {
    prompt = `${intro} Write an equation that represents ${c.def}.`;
    m = mk(eq, [yEq(s, 1, y1), yEq(-s, 1, B), yEq(s, 1, y1 + s * x1), yEq(B, 1, s)], () =>
      yEq(s, 1, B + M * nz(-2, 2)),
    );
    explain = `${work} The equation is ${eq}.`;
  } else if (ask === 'start') {
    prompt = `${intro} What was ${c.start}?`;
    m = mk(c.fmt(B), [c.fmt(y1), c.fmt(y1 + s * x1), c.fmt(M * x1)], () =>
      c.fmt(B + M * nz(-2, 2)),
    );
    explain = `The starting amount is the value of ${V('y')} when ${V('x')} = 0, which is the y-intercept. ${work} So the start was ${c.fmt(B)}.`;
  } else {
    const x3 = Math.min(xmax, x1 + R(2, 5)),
      val = B + s * x3;
    prompt = `${intro} ${c.pq(x3)}`;
    m = mk(c.fmt(val), [c.fmt(y1 + s * x3), c.fmt(M * x3), c.fmt(B + s * (x3 - x1))], () =>
      c.fmt(val + M * nz(-2, 2)),
    );
    reveal.push(
      Gpt(x3, val, `(${x3}, ${val})`, 'pdot', { anchor: 'end', dx: -8, dy: c.dec ? -10 : -10 }),
    );
    explain = `${work} So ${eq}. Substitute ${V('x')} = ${x3}: ${V('y')} = ${sn(s)}(${x3}) + ${B} = ${val}.`;
  }
  const yTop = niceCeil(Math.max(B, B + s * xmax) * 1.12);
  return {
    skill: 'Writing linear models',
    prompt,
    vis: {
      type: 'graph',
      win: [0, xmax, 0, yTop],
      xTitle: c.xT,
      yTitle: c.yT,
      items: [
        Gfn((x) => B + s * x, 'curve', 0, xmax),
        Gpt(x1, y1, `(${x1}, ${y1})`, 'dot', { anchor: 'start', dx: 9, dy: c.dec ? -10 : 18 }),
      ],
      reveal,
    },
    ...m,
    explain,
  };
}

/* ============ 4.2 Point-Slope Form ============ */
function s2_ps() {
  let n, d, x1, y1;
  do {
    [n, d] = pick(SL);
    x1 = nz(-7, 7);
    y1 = nz(-9, 9);
  } while (Math.abs(x1) === Math.abs(y1));
  const m = mk(
    psH(n, d, x1, y1),
    [psH(n, d, -x1, -y1), psH(n, d, y1, x1), psH(-n, d, x1, y1), psH(n, d, x1, -y1)],
    () => psH(n, d, x1 + nz(-2, 2), y1),
  );
  return {
    skill: 'Point-slope form',
    prompt: `Write in <b>point-slope form</b> an equation of the line that passes through ${ptH(x1, y1)} with slope ${fracH(n, d)}.`,
    vis: {
      type: 'card',
      title: 'Point-slope form',
      big: PSF,
      body: '(x₁, y₁) is a point on the line and m is the slope.',
    },
    rvis: {
      type: 'graph',
      win: [-10, 10, -10, 10],
      items: [Gfn((x) => y1 + (n / d) * (x - x1)), Gpt(x1, y1, ptH(x1, y1), 'dot')],
      reveal: slopeTri(x1, y1, d, n),
    },
    ...m,
    explain: `Substitute ${V('m')} = ${fracH(n, d)}, ${V('x')}<sub>1</sub> = ${sn(x1)} and ${V('y')}<sub>1</sub> = ${sn(y1)}: ${V('y')} − ${par(y1)} = ${fracH(n, d)}(${V('x')} − ${par(x1)}). This simplifies to ${psH(n, d, x1, y1)}.${x1 < 0 || y1 < 0 ? ' Subtracting a negative number is the same as adding.' : ' The signs inside are opposite to the signs of the point.'}`,
  };
}
function s2_twoPts() {
  let n, d, x1, y1, k, x2, y2;
  do {
    [n, d] = pick(SL);
    x1 = R(-6, 6);
    y1 = R(-8, 8);
    k = pick([1, 2, -1, -2]);
    x2 = x1 + d * k;
    y2 = y1 + n * k;
  } while (Math.abs(x2) > 9 || Math.abs(y2) > 9 || (x1 === 0 && y1 === 0) || x1 === 0 || y1 === 0);
  const m = mk(
    psH(n, d, x1, y1),
    [psH(d, n, x1, y1), psH(-n, d, x1, y1), psH(n, d, -x1, -y1), psH(n, d, x2, y1)],
    () => psH(n, d, x1, y1 + nz(-2, 2)),
  );
  return {
    skill: 'Point-slope form from two points',
    prompt: `Which equation in point-slope form represents the line through ${ptH(x1, y1)} and ${ptH(x2, y2)}?`,
    vis: {
      type: 'card',
      title: 'Two steps',
      big: PSF,
      body: '1. Find the slope. 2. Substitute the slope and one of the points.',
    },
    rvis: {
      type: 'graph',
      win: [-10, 10, -10, 10],
      items: [
        Gfn((x) => y1 + (n / d) * (x - x1)),
        Gpt(x1, y1, ptH(x1, y1), 'dot'),
        Gpt(x2, y2, ptH(x2, y2), 'dot'),
      ],
      reveal: [],
    },
    ...m,
    explain: `Slope: ${V('m')} = ${frHTML(`${sn(y2)} − ${par(y1)}`, `${sn(x2)} − ${par(x1)}`)} = ${frHTML(sn(y2 - y1), sn(x2 - x1))} = ${fracH(n, d)}. Using ${ptH(x1, y1)} gives ${psH(n, d, x1, y1)}. Using the other point gives ${psH(n, d, x2, y2)}, which describes the same line.`,
  };
}
function s2_graph() {
  let n, d, x1, y1;
  do {
    [n, d] = pick(SL.filter((s) => Math.abs(s[0]) <= 3 && s[1] <= 2));
    x1 = nz(-4, 4);
    y1 = nz(-4, 4);
  } while (Math.abs(x1 + d) > 6 || Math.abs(y1 + n) > 6 || Math.abs(x1) === Math.abs(y1));
  const f = (x) => y1 + (n / d) * (x - x1);
  const m = mk(
    psH(n, d, x1, y1),
    [psH(n, d, -x1, -y1), psH(-n, d, x1, y1), psH(d, n, x1, y1), psH(n, d, y1, x1)],
    () => psH(n, d, x1, y1 + nz(-2, 2)),
  );
  return {
    skill: 'Point-slope form from a graph',
    prompt: `Which equation in point-slope form represents this line?`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [
        Gfn(f),
        Gpt(x1, y1, ptH(x1, y1), 'pdot', {
          anchor: n / d > 0 ? 'end' : 'start',
          dx: n / d > 0 ? -9 : 9,
        }),
        Gpt(x1 + d, y1 + n, null, 'dot'),
      ],
      reveal: slopeTri(x1, y1, d, n),
    },
    ...m,
    explain: `Start at the labeled point ${ptH(x1, y1)}. Moving to the next point is right ${d} and ${n > 0 ? 'up' : 'down'} ${Math.abs(n)}, so ${V('m')} = ${fracH(n, d)}. Substitute into ${PSF}: ${psH(n, d, x1, y1)}.`,
  };
}
function s2_toSI() {
  let n, d, x1, y1, b;
  do {
    [n, d] = pick(SL);
    x1 = d * nz(-4, 4);
    y1 = nz(-8, 8);
    b = y1 - (n / d) * x1;
  } while (Math.abs(b) > 15 || b === 0);
  const mx = (n / d) * x1;
  const m = mk(
    yEq(n, d, b),
    [yEq(n, d, y1 + mx), yEq(n, d, -mx - y1), yEq(n, d, y1 - x1), yEq(-n, d, b)],
    () => yEq(n, d, b + nz(-3, 3)),
  );
  return {
    skill: 'Point-slope to slope-intercept',
    prompt: `Write ${psH(n, d, x1, y1)} in <b>slope-intercept form</b>.`,
    vis: {
      type: 'card',
      title: 'Goal',
      big: `${V('y')} = ${V('m')}${V('x')} + ${V('b')}`,
      body: 'Distribute, then get y by itself.',
    },
    rvis: {
      type: 'graph',
      win: [-10, 10, -16, 16],
      items: [Gfn((x) => (n / d) * x + b), Gpt(x1, y1, ptH(x1, y1), 'dot')],
      reveal: [
        Gpt(0, b, ptH(0, b), 'pdot', {
          anchor: n / d > 0 ? 'end' : 'start',
          dx: n / d > 0 ? -9 : 9,
        }),
      ],
    },
    ...m,
    explain: `Distribute ${fracH(n, d)} to both terms: ${subH('y', y1)} = ${linE(n, d, -mx)}. Then ${y1 > 0 ? 'add' : 'subtract'} ${Math.abs(y1)} ${y1 > 0 ? 'to' : 'from'} both sides: ${yEq(n, d, b)}.`,
  };
}
function s2_fvals() {
  let n, d, a, c, b, p, q;
  do {
    [n, d] = pick(SL);
    a = d * R(-4, 4);
    c = a + d * pick([1, 2, 3]);
    b = R(-8, 8);
    p = (n / d) * a + b;
    q = (n / d) * c + b;
  } while (Math.abs(p) > 15 || Math.abs(q) > 15 || a === 0);
  const m = mk(
    fxEq(n, d, b),
    [fxEq(d, n, b), fxEq(n, d, p), fxEq(-n, d, b), fxEq(n, d, p + (n / d) * a)],
    () => fxEq(n, d, b + nz(-3, 3)),
  );
  return {
    skill: 'Linear function from two values',
    prompt: `Write a linear function ${V('f')} with ${F('f', sn(a))} = ${sn(p)} and ${F('f', sn(c))} = ${sn(q)}.`,
    vis: {
      type: 'table',
      head: [V('x'), fx()],
      xs: [a, c],
      ys: [p, q],
      hl: [0, 1],
      note: 'Each function value is a point (x, f(x)) on the line.',
      revNote: `Points ${ptH(a, p)} and ${ptH(c, q)}. Slope = ${frHTML(sn(q - p), sn(c - a))} = ${fracH(n, d)}.`,
    },
    ...m,
    explain: `${F('f', sn(a))} = ${sn(p)} means the point ${ptH(a, p)} is on the line, and likewise ${ptH(c, q)}. Slope = ${frHTML(`${sn(q)} − ${par(p)}`, `${sn(c)} − ${par(a)}`)} = ${fracH(n, d)}. Point-slope form: ${psH(n, d, a, p)}. Solve for ${V('y')}: ${V('y')} = ${linE(n, d, b)}, so ${fxEq(n, d, b)}.`,
  };
}
const W42 = [
  {
    s: (a, p, c, q) =>
      `A bowling alley charges a shoe rental fee plus a price for each game. Bowling ${a} games costs $${p}, and bowling ${c} games costs $${q}.`,
    M: () => pick([4, 5, 6]),
    B: () => pick([3, 4, 5]),
    dec: false,
    xs: () => [R(1, 3), R(4, 7)],
    xd: 'the number of games <i>x</i>',
    yd: 'the total cost <i>y</i> (in dollars)',
    xT: 'games',
    yT: 'cost ($)',
    fmt: (v) => `$${v}`,
    rate: (M) => `Each game costs $${M}.`,
    start: (B) => `Shoe rental costs $${B}.`,
    pq: (x) => `How much does it cost to bowl ${x} games?`,
  },
  {
    s: (a, p, c, q) =>
      `An oven heats up at a constant rate. After ${a} minutes, it is ${p}°F. After ${c} minutes, it is ${q}°F.`,
    M: () => pick([25, 30, 35, 40]),
    B: () => pick([68, 70, 72, 75]),
    dec: false,
    xs: () => [R(1, 3), R(5, 8)],
    xd: 'the time <i>x</i> (in minutes)',
    yd: 'the temperature <i>y</i> (in °F)',
    xT: 'time (min)',
    yT: 'temperature (°F)',
    fmt: (v) => `${v}°F`,
    rate: (M) => `The temperature rises ${M}°F each minute.`,
    start: (B) => `The oven was ${B}°F when it was turned on.`,
    pq: (x) => `What will the temperature be after ${x} minutes?`,
  },
  {
    s: (a, p, c, q) =>
      `A candle burns at a constant rate. After ${a} hours, it is ${p} centimeters tall. After ${c} hours, it is ${q} centimeters tall.`,
    M: () => pick([1, 2, 3]),
    B: () => R(22, 30),
    dec: true,
    xs: () => [R(1, 3), R(4, 6)],
    xd: 'the time <i>x</i> (in hours)',
    yd: 'the height <i>y</i> (in centimeters)',
    xT: 'time (h)',
    yT: 'height (cm)',
    fmt: (v) => `${v} cm`,
    rate: (M) => `The candle gets ${M} cm shorter each hour.`,
    start: (B) => `The candle was ${B} cm tall before it was lit.`,
    pq: (x) => `How tall will the candle be after ${x} hours?`,
  },
  {
    s: (a, p, c, q) =>
      `Concert tickets are selling at a steady rate. On day ${a} of sales, ${p} tickets are left. On day ${c}, ${q} tickets are left.`,
    M: () => pick([20, 25, 30, 40]),
    B: () => 100 * R(8, 12),
    dec: true,
    xs: () => [R(2, 5), R(8, 12)],
    xd: 'the day of sales <i>x</i>',
    yd: 'the number of tickets left <i>y</i>',
    xT: 'day',
    yT: 'tickets left',
    fmt: (v) => `${v} tickets`,
    rate: (M) => `${M} tickets are sold each day.`,
    start: (B) => `There were ${B} tickets for sale at the start.`,
    pq: (x) => `How many tickets will be left on day ${x}?`,
  },
  {
    s: (a, p, c, q) =>
      `An electrician charges a service fee plus an hourly rate. A ${a}-hour job costs $${p}, and a ${c}-hour job costs $${q}.`,
    M: () => 5 * R(12, 18),
    B: () => 5 * R(8, 16),
    dec: false,
    xs: () => [R(1, 3), R(4, 7)],
    xd: 'the number of hours <i>x</i>',
    yd: 'the total cost <i>y</i> (in dollars)',
    xT: 'hours',
    yT: 'cost ($)',
    fmt: (v) => `$${v}`,
    rate: (M) => `The electrician charges $${M} per hour.`,
    start: (B) => `The service fee is $${B}.`,
    pq: (x) => `How much does a ${x}-hour job cost?`,
  },
];
function s2_word() {
  const c = pick(W42),
    M = c.M(),
    B = c.B(),
    s = c.dec ? -M : M;
  const [a, cc] = c.xs();
  const p = B + s * a,
    q = B + s * cc;
  const ask = pick(['eq', 'rate', 'start', 'predict']);
  const intro = c.s(a, p, cc, q);
  const work = `Slope: ${V('m')} = ${frHTML(`${q} − ${p}`, `${cc} − ${a}`)} = ${frHTML(sn(q - p), cc - a)} = ${sn(s)}. Point-slope form with ${ptH(a, p)}: ${psH(s, 1, a, p)}, which simplifies to ${yEq(s, 1, B)}.`;
  const xmax = niceCeil(cc + 3),
    yTop = niceCeil(Math.max(B, B + s * xmax, q) * 1.12);
  const reveal = [
    Gfn((x) => B + s * x, 'curve', 0, xmax),
    Gpt(0, B, `(0, ${B})`, 'pdot', { anchor: 'start', dx: 10, dy: c.dec ? 18 : -10 }),
  ];
  let m, prompt, explain;
  if (ask === 'eq') {
    prompt = `${intro} Write an equation that represents ${c.yd} for ${c.xd}.`;
    m = mk(yEq(s, 1, B), [yEq(s, 1, p), yEq(-s, 1, B), yEq(B, 1, s), yEq(s, 1, p + s * a)], () =>
      yEq(s, 1, B + nz(1, 5)),
    );
    explain = work;
  } else if (ask === 'rate') {
    prompt = `${intro} What does the <b>slope</b> of the line through these points represent?`;
    m = mk(c.rate(M), [c.start(B), c.rate(Math.abs(q - p)), c.rate(B)], () => c.rate(M + nz(1, 4)));
    explain = `${work} The slope is the rate of change: ${c.rate(M)} ${c.start(B)} is what the y-intercept tells you.`;
  } else if (ask === 'start') {
    prompt = `${intro} What does the <b>y-intercept</b> represent?`;
    m = mk(c.start(B), [c.rate(M), c.start(p), c.start(M)], () => c.start(B + nz(1, 5)));
    explain = `${work} The y-intercept is the value when ${V('x')} = 0: ${c.start(B)}`;
  } else {
    const x3 = cc + R(1, 3),
      val = B + s * x3;
    prompt = `${intro} ${c.pq(x3)}`;
    m = mk(c.fmt(val), [c.fmt(q + s), c.fmt(M * x3), c.fmt(p + s * x3)], () =>
      c.fmt(val + M * nz(-2, 2)),
    );
    reveal.push(Gpt(x3, val, `(${x3}, ${val})`, 'pdot', { anchor: 'end', dx: -8, dy: -10 }));
    explain = `${work} Substitute ${V('x')} = ${x3}: ${V('y')} = ${sn(s)}(${x3}) + ${B} = ${val}.`;
  }
  return {
    skill: 'Writing models from two points',
    prompt,
    vis: {
      type: 'graph',
      win: [0, xmax, 0, yTop],
      xTitle: c.xT,
      yTitle: c.yT,
      items: [
        Gpt(a, p, `(${a}, ${p})`, 'dot', { anchor: 'end', dx: -8, dy: -10 }),
        Gpt(cc, q, `(${cc}, ${q})`, 'dot', { anchor: 'start', dx: 9, dy: -10 }),
      ],
      reveal,
    },
    ...m,
    explain,
  };
}

/* ============ 4.3 Parallel & Perpendicular ============ */
function lineH(n, d, b, std) {
  if (!std) return yEq(n, d, b);
  let A = -n,
    B = d,
    C = d * b;
  if (B < 0) {
    A = -A;
    B = -B;
    C = -C;
  }
  if (A < 0) {
    A = -A;
    B = -B;
    C = -C;
  }
  return stdH(A, B, C);
}
function s3_identify() {
  const [n, d] = pick(SL.filter((s) => !(Math.abs(s[0]) === 1 && s[1] === 1)));
  const ask = pick(['parallel', 'perpendicular']);
  const sl =
    ask === 'parallel'
      ? [
          [n, d],
          [n, d],
          pick([
            [-n, d],
            [d, n],
          ]),
        ]
      : [
          [n, d],
          [-d, n],
          pick([
            [d, n],
            [-n, d],
          ]),
        ];
  let bs;
  do {
    bs = [R(-6, 6), R(-6, 6), R(-6, 6)];
  } while (new Set(bs).size < 3);
  const order = shuffle([0, 1, 2]);
  const stdIdx = R(0, 2);
  const lines = order.map((k, i) => {
    const [p, q] = frac(sl[k][0], sl[k][1]);
    return { n: p, d: q, b: bs[i], k, std: i === stdIdx || Math.random() < 0.25 };
  });
  const txt = lines.map((L) => lineH(L.n, L.d, L.b, L.std));
  const pos = [order.indexOf(0), order.indexOf(1)].sort((a, b) => a - b);
  const pairTxt = (p) => `Lines ${p[0] + 1} and ${p[1] + 1}`;
  const m = mk(
    pairTxt(pos),
    [
      [0, 1],
      [0, 2],
      [1, 2],
    ]
      .map(pairTxt)
      .concat(['None of them']),
    () => 'None of them',
  );
  const slopes = lines.map((L, i) => `Line ${i + 1}: ${V('m')} = ${fracH(L.n, L.d)}`).join('; ');
  const cols = lines.map((L, i) => (pos.includes(i) ? 'curve2' : 'curve'));
  const fns = lines.map((L) => (x) => (L.n / L.d) * x + L.b);
  return {
    skill: 'Identify parallel & perpendicular lines',
    prompt: `Which two lines are <b>${ask}</b>?`,
    vis: {
      type: 'card',
      title: 'The lines',
      big: `<span style="font-size:20px;line-height:1.9">${txt.map((t, i) => `Line ${i + 1}: ${t}`).join('<br>')}</span>`,
      body: 'Compare the slopes. For Ax + By = C, the slope is −A/B.',
    },
    rvis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [
        ...fns.map((f, i) => Gfn(f, cols[i])),
        ...fns.map((f, i) => lbl(f, String(i + 1), cols[i] === 'curve2' ? 'accent' : '')),
      ],
      reveal: [],
    },
    ...m,
    explain: `Find each slope. ${slopes}. ${ask === 'parallel' ? `Lines ${pos[0] + 1} and ${pos[1] + 1} have the <b>same slope</b> (and different y-intercepts), so they are parallel.` : `Lines ${pos[0] + 1} and ${pos[1] + 1} have slopes that are <b>negative reciprocals</b>: ${fracH(lines[pos[0]].n, lines[pos[0]].d)} × ${fracH(lines[pos[1]].n, lines[pos[1]].d)} = −1, so they are perpendicular.`} A slope that is only flipped, or only has its sign changed, does not count.`,
  };
}
function thruLine(kind) {
  let n,
    d,
    b,
    x0,
    y0,
    tn,
    td,
    b2,
    g = 0;
  do {
    [n, d] = pick(SL);
    b = nz(-6, 6);
    if (kind === 'parallel') {
      tn = n;
      td = d;
      x0 = d * R(-3, 3);
    } else {
      [tn, td] = frac(-d, n);
      x0 = td * R(-3, 3);
    }
    y0 = R(-7, 7);
    b2 = y0 - (tn / td) * x0;
    g++;
  } while (
    g < 400 &&
    (b2 === b || Math.abs(b2) > 12 || !isInt(b2) || x0 === 0 || Math.abs(x0) > 9)
  );
  const sgnErr = y0 + (tn / td) * x0;
  const ds =
    kind === 'parallel'
      ? [yEq(n, d, sgnErr), yEq(n, d, b), yEq(-d, n, b2), yEq(n, d, y0)]
      : [yEq(n, d, b2), yEq(d, n, b2), yEq(-n, d, b2), yEq(tn, td, sgnErr)];
  const m = mk(yEq(tn, td, b2), ds, () => yEq(tn, td, b2 + nz(-3, 3)));
  const explain =
    (kind === 'parallel'
      ? `Parallel lines have the <b>same slope</b>, so ${V('m')} = ${fracH(n, d)}.`
      : `Perpendicular lines have slopes that are <b>negative reciprocals</b>. Flip ${fracH(n, d)} and change its sign to get ${V('m')} = ${fracH(tn, td)}.`) +
    ` Substitute ${ptH(x0, y0)} into ${V('y')} = ${V('m')}${V('x')} + ${V('b')}: ${sn(y0)} = ${fracH(tn, td)}(${sn(x0)}) + ${V('b')}, so ${sn(y0)} = ${sn((tn / td) * x0)} + ${V('b')} and ${V('b')} = ${sn(b2)}. The equation is ${yEq(tn, td, b2)}.`;
  return {
    n,
    d,
    b,
    x0,
    y0,
    tn,
    td,
    b2,
    m,
    explain,
    vis: {
      type: 'graph',
      win: [-10, 10, -10, 10],
      items: [Gfn((x) => (n / d) * x + b), Gpt(x0, y0, ptH(x0, y0))],
      reveal: [Gfn((x) => (tn / td) * x + b2, 'curve2')],
    },
  };
}
function s3_parThru() {
  const t = thruLine('parallel');
  return {
    skill: 'Parallel line through a point',
    prompt: `Write an equation of the line that passes through ${ptH(t.x0, t.y0)} and is <b>parallel</b> to ${yEq(t.n, t.d, t.b)}.`,
    vis: t.vis,
    ...t.m,
    explain: t.explain,
  };
}
function s3_perpThru() {
  const t = thruLine('perpendicular');
  return {
    skill: 'Perpendicular line through a point',
    prompt: `Write an equation of the line that passes through ${ptH(t.x0, t.y0)} and is <b>perpendicular</b> to ${yEq(t.n, t.d, t.b)}.`,
    vis: t.vis,
    ...t.m,
    explain: t.explain,
  };
}
function s3_challenge() {
  const s = pick([2, 3, 4, 5, 6, 7, 8, 9]),
    k = s * s,
    q = nz(-6, 6),
    t = nz(-6, 6);
  const ans = (p, r) => `${V('p')} = ${p}, &nbsp;${V('r')} = ${r}`;
  const inv = (x) => frHTML(1, x);
  const m = mk(
    ans(String(s), MINUS + inv(s)),
    [
      ans(String(k), MINUS + inv(k)),
      ans(String(s), inv(s)),
      ans(MINUS + s, inv(s)),
      ans(inv(s), MINUS + s),
    ],
    () => ans(String(s + 1), MINUS + inv(s + 1)),
  );
  const c = (v) => `${v > 0 ? '+' : '−'} ${Math.abs(v)}`;
  return {
    skill: 'Perpendicular slopes (challenge)',
    prompt: `The graphs of ${V('y')} = ${V('p')}${V('x')} ${c(q)} and ${V('y')} = ${V('r')}${V('x')} ${c(t)} are <b>perpendicular</b>, ${V('p')} = −${k}${V('r')}, and ${V('p')} &gt; 0. Find ${V('p')} and ${V('r')}.`,
    vis: {
      type: 'card',
      title: 'Perpendicular slopes',
      big: `${V('m')}<sub>1</sub> · ${V('m')}<sub>2</sub> = −1`,
      body: 'Use this fact together with the other two facts you are given.',
    },
    rvis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn((x) => s * x + q), Gfn((x) => -x / s + t, 'curve2')],
      reveal: [],
    },
    ...m,
    explain: `Perpendicular slopes multiply to −1, so ${V('p')}${V('r')} = −1. Substitute ${V('p')} = −${k}${V('r')}: −${k}${V('r')}<sup>2</sup> = −1, so ${V('r')}<sup>2</sup> = ${frHTML(1, k)} and ${V('r')} = ±${frHTML(1, s)}. Since ${V('p')} &gt; 0 and ${V('p')} = −${k}${V('r')}, ${V('r')} must be negative: ${V('r')} = −${frHTML(1, s)}, so ${V('p')} = −${k}(−${frHTML(1, s)}) = ${s}. Check: ${s} × (−${frHTML(1, s)}) = −1.`,
  };
}
const MAPS = [
  { road: 'Main Street', place: 'the library', build: 'bike path' },
  { road: 'Oak Avenue', place: 'the school', build: 'sidewalk' },
  { road: 'the railroad track', place: 'the town hall', build: 'road' },
  { road: 'River Trail', place: 'the picnic area', build: 'walking path' },
  { road: 'Highway 9', place: 'the gas station', build: 'access road' },
];
function s3_word_map() {
  const c = pick(MAPS),
    kind = pick(['parallel', 'perpendicular']);
  const t = thruLine(kind);
  return {
    skill: 'Parallel & perpendicular in context',
    prompt: `On a city map, ${c.road} follows the line ${yEq(t.n, t.d, t.b)}. A planner wants a new ${c.build} that goes through ${c.place} at ${ptH(t.x0, t.y0)} and is <b>${kind}</b> to ${c.road}${kind === 'perpendicular' ? ' (meeting it at a right angle)' : ''}. Which equation describes the ${c.build}?`,
    vis: t.vis,
    ...t.m,
    explain: t.explain,
  };
}

/* ============ 4.4 Scatter Plots & Lines of Fit ============ */
const CORR = { pos: 'Positive correlation', neg: 'Negative correlation', none: 'No correlation' };
function corrPts(t, n = 13) {
  let pts,
    st,
    g = 0;
  do {
    const sl = t === 'none' ? 0 : (t === 'pos' ? 1 : -1) * (0.6 + Math.random() * 0.3);
    pts = scatter(n, (x) => 5 + sl * (x - 5), t === 'none' ? 2.3 : 0.9, 0.4, 9.6, 0, 10);
    st = fitStats(pts);
    g++;
  } while (
    g < 500 &&
    (t === 'pos' ? st.r < 0.75 : t === 'neg' ? st.r > -0.75 : Math.abs(st.r) > 0.15)
  );
  return { pts, st };
}
function s4_corr() {
  const t = pick(['pos', 'neg', 'none']);
  const { pts, st } = corrPts(t);
  const m = mk(CORR[t], [CORR.pos, CORR.neg, CORR.none], () => CORR.none);
  const ex = {
    pos: 'As x increases, y tends to increase. The points rise from left to right, so there is a positive correlation.',
    neg: 'As x increases, y tends to decrease. The points fall from left to right, so there is a negative correlation.',
    none: 'The points are scattered with no clear upward or downward trend, so there is no correlation.',
  }[t];
  return {
    skill: 'Correlation',
    prompt: `Describe the relationship between the data in the scatter plot.`,
    vis: {
      type: 'graph',
      win: [0, 10, 0, 10],
      items: dots(pts),
      reveal: t === 'none' ? [] : [Gfn((x) => st.m * x + st.b, 'guide')],
    },
    ...m,
    explain: ex,
  };
}
function s4_fitEq() {
  const neg = Math.random() < 0.5;
  const [n, d] = pick([
    [1, 2],
    [2, 3],
    [3, 4],
    [1, 1],
    [3, 5],
    [2, 5],
  ]);
  const sl = neg ? -n : n;
  const b = neg ? Math.ceil((10 * n) / d) + R(0, 1) : R(0, 2);
  const f = (x) => b + (sl / d) * x;
  const x2 = d * Math.max(1, Math.floor(6 / d)),
    y2 = f(x2);
  const yTop = niceCeil(Math.max(f(0), f(10)) + 2);
  const pts = scatter(12, f, 0.8, 0.4, 9.6, 0, yTop);
  const m = mk(
    yEq(sl, d, b),
    [yEq(d, sl, b), yEq(-sl, d, b), yEq(sl, d, b + (neg ? -2 : 2)), yEq(sl, d, y2)],
    () => yEq(sl, d, b + nz(-3, 3)),
  );
  return {
    skill: 'Writing a line of fit',
    prompt: `A line of fit is drawn for the data. Which equation represents the line of fit?`,
    vis: {
      type: 'graph',
      win: [0, 10, 0, yTop],
      gx: 1,
      items: [
        ...dots(pts),
        Gfn(f, 'curve2'),
        Gpt(0, b, ptH(0, b), 'pdot', { anchor: 'start', dx: 10, dy: neg ? 16 : -10 }),
        Gpt(x2, y2, ptH(x2, y2), 'pdot', { anchor: 'start', dx: 9, dy: neg ? 16 : -10 }),
      ],
      reveal: slopeTri(0, b, x2, (sl / d) * x2),
    },
    ...m,
    explain: `Use two points <b>on the line</b> (not data points): ${ptH(0, b)} and ${ptH(x2, y2)}. Slope = ${frHTML(sn(y2 - b), x2)} = ${fracH(sl, d)}. The line crosses the y-axis at ${b}, so the line of fit is ${yEq(sl, d, b)}.`,
  };
}
const CORRW = [
  {
    t: 'pos',
    x: 'study time (hours)',
    y: 'test score',
    xr: [0, 10],
    yr: [50, 100],
    who: 'students',
  },
  {
    t: 'pos',
    x: 'outside temperature (°F)',
    y: 'lemonade sales (cups)',
    xr: [60, 100],
    yr: [0, 80],
    who: 'days at a lemonade stand',
  },
  { t: 'pos', x: 'height (in.)', y: 'arm span (in.)', xr: [55, 75], yr: [55, 75], who: 'students' },
  {
    t: 'neg',
    x: 'outside temperature (°F)',
    y: 'hot cocoa sales (cups)',
    xr: [20, 70],
    yr: [0, 60],
    who: 'days at a café',
  },
  {
    t: 'neg',
    x: 'age of a car (years)',
    y: 'value (thousands of dollars)',
    xr: [0, 12],
    yr: [0, 30],
    who: 'used cars',
  },
  {
    t: 'neg',
    x: 'distance driven since filling up (mi)',
    y: 'amount of gas left (gal)',
    xr: [0, 300],
    yr: [0, 14],
    who: 'trips',
  },
  { t: 'none', x: 'shoe size', y: 'math test score', xr: [5, 13], yr: [50, 100], who: 'students' },
  {
    t: 'none',
    x: 'birth month (1 to 12)',
    y: 'height (in.)',
    xr: [0, 12],
    yr: [50, 70],
    who: 'students',
  },
];
function s4_word_corr() {
  const c = pick(CORRW);
  const { pts } = corrPts(c.t, 12);
  const P = mapPts(pts, c.xr, c.yr).map(([x, y]) => [
    Math.round(x * 10) / 10,
    Math.round(y * 10) / 10,
  ]);
  const xn = c.x.replace(/ \(.*\)/, ''),
    yn = c.y.replace(/ \(.*\)/, '');
  const T = {
    pos: `Positive correlation. As the ${xn} increases, the ${yn} tends to increase.`,
    neg: `Negative correlation. As the ${xn} increases, the ${yn} tends to decrease.`,
    none: `No correlation. There is no clear relationship between the ${xn} and the ${yn}.`,
    bad: `Positive correlation. As the ${xn} increases, the ${yn} tends to decrease.`,
  };
  const m = mk(T[c.t], [T.pos, T.neg, T.none, T.bad], () => T.bad);
  return {
    skill: 'Correlation in context',
    prompt: `The scatter plot shows the ${xn} and the ${yn} for several ${c.who}. Describe the relationship between the data.`,
    vis: {
      type: 'graph',
      win: [c.xr[0], c.xr[1], c.yr[0], c.yr[1]],
      xTitle: c.x,
      yTitle: c.y,
      items: dots(P),
      reveal: [],
    },
    ...m,
    explain:
      c.t === 'none'
        ? `The points are spread out with no upward or downward trend, so there is no correlation. Knowing the ${xn} does not help you predict the ${yn}.`
        : `Reading left to right, the points tend to go ${c.t === 'pos' ? 'up' : 'down'}. So there is a ${c.t === 'pos' ? 'positive' : 'negative'} correlation: as the ${xn} increases, the ${yn} tends to ${c.t === 'pos' ? 'increase' : 'decrease'}.`,
  };
}
const FITC = [
  {
    s: 'The scatter plot shows the temperature <i>y</i> (in °F) <i>x</i> hours after sunrise on a spring day.',
    m: () => pick([2, 3, 4]),
    b: () => pick([45, 50, 55]),
    xr: [0, 8],
    xT: 'hours after sunrise',
    yT: 'temperature (°F)',
    sl: (m) => `The temperature rises about ${m}°F each hour.`,
    it: (b) => `The temperature at sunrise was about ${b}°F.`,
    est: (x) => `Estimate the temperature ${x} hours after sunrise.`,
    fmt: (v) => `about ${v}°F`,
  },
  {
    s: 'The scatter plot shows the price <i>y</i> (in dollars) of a phone <i>x</i> months after it was released.',
    m: () => -pick([10, 15, 20]),
    b: () => pick([600, 700, 800]),
    xr: [0, 12],
    xT: 'months after release',
    yT: 'price ($)',
    sl: (m) => `The price drops about $${Math.abs(m)} each month.`,
    it: (b) => `The price was about $${b} when the phone was released.`,
    est: (x) => `Estimate the price ${x} months after release.`,
    fmt: (v) => `about $${v}`,
  },
  {
    s: 'The scatter plot shows the height <i>y</i> (in feet) of several trees and their ages <i>x</i> (in years).',
    m: () => pick([2, 3]),
    b: () => pick([1, 2, 3]),
    xr: [0, 10],
    xT: 'age (years)',
    yT: 'height (ft)',
    sl: (m) => `The trees grow about ${m} feet each year.`,
    it: (b) => `A newly planted tree is about ${b} feet tall.`,
    est: (x) => `Estimate the height of a tree that is ${x} years old.`,
    fmt: (v) => `about ${v} ft`,
  },
  {
    s: 'The scatter plot shows the number <i>y</i> of customers per day at a new store <i>x</i> weeks after it opened.',
    m: () => pick([8, 10, 12]),
    b: () => pick([40, 50, 60]),
    xr: [0, 10],
    xT: 'weeks since opening',
    yT: 'customers per day',
    sl: (m) => `The store gains about ${m} customers per day each week.`,
    it: (b) => `The store had about ${b} customers per day when it opened.`,
    est: (x) => `Estimate the number of customers per day ${x} weeks after opening.`,
    fmt: (v) => `about ${v} customers`,
  },
  {
    s: 'The scatter plot shows the amount of water <i>y</i> (in gallons) left in a bathtub <i>x</i> minutes after it starts draining.',
    m: () => -pick([3, 4, 5]),
    b: () => pick([40, 45, 50]),
    xr: [0, 8],
    xT: 'minutes draining',
    yT: 'water left (gal)',
    sl: (m) => `The tub loses about ${Math.abs(m)} gallons each minute.`,
    it: (b) => `The tub held about ${b} gallons when it started draining.`,
    est: (x) => `Estimate the water left after ${x} minutes.`,
    fmt: (v) => `about ${v} gallons`,
  },
];
function s4_word_fit() {
  const c = pick(FITC),
    M = c.m(),
    B = c.b(),
    f = (x) => M * x + B;
  const xm = c.xr[1];
  const yTop = niceCeil(Math.max(f(0), f(xm)) * 1.15);
  const pts = scatter(11, f, yTop * 0.035, c.xr[0] + 0.3, xm - 0.3, 0, yTop);
  const ask = pick(['slope', 'int', 'est']);
  const eq = yEq(M, 1, B);
  let m, q, explain;
  const reveal = [Gfn(f, 'curve2', 0, xm)];
  if (ask === 'slope') {
    q = `What does the <b>slope</b> of the line of fit represent?`;
    m = mk(c.sl(M), [c.it(B), c.it(Math.abs(M)), c.sl(B * Math.sign(M))], () =>
      c.sl(M + Math.sign(M) * R(1, 6)),
    );
    explain = `The slope, ${sn(M)}, is the rate of change: how much ${V('y')} changes for each 1-unit increase in ${V('x')}. ${c.sl(M)}`;
  } else if (ask === 'int') {
    q = `What does the <b>y-intercept</b> of the line of fit represent?`;
    m = mk(c.it(B), [c.sl(M), c.it(Math.abs(M)), c.sl(B * Math.sign(M))], () =>
      c.it(B + 5 * nz(-4, 4)),
    );
    explain = `The y-intercept, ${B}, is the value of ${V('y')} when ${V('x')} = 0. ${c.it(B)}`;
    reveal.push(Gpt(0, B, `(0, ${B})`, 'pdot', { anchor: 'start', dx: 10, dy: M < 0 ? 18 : -10 }));
  } else {
    const x3 = R(2, xm - 1),
      v = f(x3);
    q = c.est(x3);
    m = mk(c.fmt(v), [c.fmt(Math.abs(M) * x3), c.fmt(B + M * (x3 + 1)), c.fmt(B - M * x3)], () =>
      c.fmt(v + Math.abs(M) * nz(-3, 3)),
    );
    explain = `Substitute ${V('x')} = ${x3} into the line of fit: ${V('y')} = ${sn(M)}(${x3}) + ${B} = ${v}. So the estimate is ${c.fmt(v)}.`;
    reveal.push(Gpt(x3, v, `(${x3}, ${v})`, 'pdot', { anchor: 'start', dx: 9, dy: -12 }));
  }
  return {
    skill: 'Interpreting a line of fit',
    prompt: `${c.s} A line of fit for the data is ${eq}. ${q}`,
    vis: {
      type: 'graph',
      win: [0, xm, 0, yTop],
      xTitle: c.xT,
      yTitle: c.yT,
      items: dots(pts),
      reveal,
    },
    ...m,
    explain,
  };
}

/* ============ 4.5 Analyzing Lines of Fit ============ */
function s5_residual() {
  const m = pick([1, 2, -1, -2, 0.5, -0.5, 3]);
  let b, x0, yh, r, y0;
  do {
    b = R(-3, 8);
    x0 = R(1, 9);
    yh = m * x0 + b;
    r = nz(-5, 5);
    y0 = yh + r;
  } while (!isInt(yh) || Math.abs(yh) > 12 || Math.abs(y0) > 14);
  const lineS = m === 0.5 ? yEq(1, 2, b) : m === -0.5 ? yEq(-1, 2, b) : yEq(m, 1, b);
  const f = (x) => m * x + b;
  const lo = Math.floor(Math.min(f(0), f(10), y0) - 2),
    hi = Math.ceil(Math.max(f(0), f(10), y0) + 2);
  const mm = mk(sn(r), [sn(-r), sn(yh), sn(y0)], () => sn(r + nz(-3, 3)));
  return {
    skill: 'Residuals',
    prompt: `The line of fit for a data set is ${lineS}. One data point is ${ptH(x0, y0)}. What is the <b>residual</b> for this point?`,
    vis: {
      type: 'graph',
      win: [0, 10, lo, hi],
      items: [
        Gfn(f),
        Gpt(x0, y0, ptH(x0, y0), 'pdot', {
          anchor: x0 > 6 ? 'end' : 'start',
          dx: x0 > 6 ? -9 : 9,
          dy: r > 0 ? -10 : 18,
        }),
      ],
      reveal: [
        Gseg(x0, yh, x0, y0, 'tri'),
        Gpt(x0, yh, null, 'dot'),
        Gtxt(x0, (yh + y0) / 2, `residual ${sn(r)}`, {
          cls: 'accent',
          dx: x0 > 6 ? -8 : 8,
          anchor: x0 > 6 ? 'end' : 'start',
        }),
      ],
    },
    ...mm,
    explain: `Residual = observed ${V('y')} − predicted ${V('y')}. The line predicts ${V('y')} = ${sn(m)}(${x0}) ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${sn(yh)} when ${V('x')} = ${x0}. So the residual is ${sn(y0)} − ${par(yh)} = ${sn(r)}. It is ${r > 0 ? 'positive because the point is above the line' : 'negative because the point is below the line'}.`,
  };
}
function s5_resPlot() {
  const good = Math.random() < 0.5;
  let pts,
    trend = null;
  if (good) {
    do {
      pts = [...Array(10)].map((_, i) => [i + 1, Math.round((Math.random() * 4 - 2) * 10) / 10]);
    } while (pts.filter((p) => p[1] > 0.2).length < 4 || pts.filter((p) => p[1] < -0.2).length < 4);
  } else {
    const k = pick(['U', 'arch', 'tilt']);
    trend =
      k === 'U'
        ? (x) => 0.3 * (x - 5.5) ** 2 - 2.2
        : k === 'arch'
          ? (x) => -0.3 * (x - 5.5) ** 2 + 2.2
          : (x) => 0.55 * (x - 5.5);
    pts = [...Array(10)].map((_, i) => [
      i + 1,
      Math.round((trend(i + 1) + (Math.random() - 0.5) * 0.6) * 10) / 10,
    ]);
  }
  const A = 'Yes. The residuals are spread out randomly above and below the x-axis.',
    B = 'No. The residuals form a pattern, so a line is not a good model.',
    C = 'Yes. The residuals form a pattern.',
    D = 'No. Some residuals are positive and some are negative.';
  const m = mk(good ? A : B, [A, B, C, D], () => C);
  return {
    skill: 'Residual plots',
    prompt: `The residual plot below is for a line of fit. Does the line model the data well?`,
    vis: {
      type: 'graph',
      win: [0, 11, -4, 4],
      gx: 1,
      xTitle: 'x',
      yTitle: 'residual',
      items: dots(pts),
      reveal: trend ? [Gfn(trend, 'guide', 0.5, 10.5)] : [Gseg(0, 0, 11, 0, 'band')],
    },
    ...m,
    explain: good
      ? `When a line is a good fit, the residual points are scattered randomly above and below the x-axis with no pattern, like these. Having both positive and negative residuals is normal.`
      : `These residuals follow a clear pattern (shown by the dashed curve). A pattern in the residuals means the data are not really linear, so the line is not a good model.`,
  };
}
function s5_r() {
  const T = [-0.9, -0.5, 0, 0.5, 0.9];
  let target = pick(T),
    pts,
    st,
    g = 0;
  do {
    const a = Math.abs(target),
      sd = a > 0.8 ? 0.7 + Math.random() * 0.6 : a > 0.3 ? 3 + Math.random() * 1.3 : 3;
    pts = scatter(
      14,
      (x) => 5 + (target === 0 ? 0 : Math.sign(target) * 0.8) * (x - 5),
      sd,
      0.4,
      9.6,
      0,
      10,
    );
    st = fitStats(pts);
    g++;
  } while (g < 600 && Math.abs(st.r - target) > 0.08);
  target = T.reduce((a, v) => (Math.abs(v - st.r) < Math.abs(a - st.r) ? v : a), T[0]);
  const m = mk(
    sn(target),
    shuffle(T.filter((v) => v !== target))
      .slice(0, 3)
      .map(sn),
    () => sn(0),
  );
  const desc = {
    0.9: 'The points lie close to a line that goes up, so there is a strong positive correlation and r is close to 1.',
    0.5: 'The points go up overall but are spread out, so there is a weak positive correlation and r is about 0.5.',
    0: 'The points show no upward or downward trend, so r is close to 0.',
    '-0.5':
      'The points go down overall but are spread out, so there is a weak negative correlation and r is about −0.5.',
    '-0.9':
      'The points lie close to a line that goes down, so there is a strong negative correlation and r is close to −1.',
  }[String(target)];
  return {
    skill: 'Correlation coefficient',
    prompt: `Which value is closest to the <b>correlation coefficient</b> ${V('r')} for the data?`,
    vis: {
      type: 'graph',
      win: [0, 10, 0, 10],
      items: dots(pts),
      reveal: target === 0 ? [] : [Gfn((x) => st.m * x + st.b, 'guide')],
    },
    ...m,
    explain: `${desc} The sign of ${V('r')} gives the direction, and the closer |${V('r')}| is to 1, the closer the points are to a line.`,
  };
}
const IE = [
  {
    d: 'the height <i>y</i> (in centimeters) of a plant <i>x</i> days after it sprouted',
    lo: 2,
    hi: 20,
    v: 'x',
  },
  {
    d: 'the number of visitors <i>y</i> to a museum on days when the temperature was <i>x</i> °F',
    lo: 45,
    hi: 90,
    v: 'x',
  },
  { d: 'the cost <i>y</i> of a taxi ride of <i>x</i> miles', lo: 1, hi: 12, v: 'x' },
  { d: 'the price <i>y</i> of a used bike that is <i>x</i> years old', lo: 1, hi: 8, v: 'x' },
];
function s5_interExtra() {
  const c = pick(IE),
    inside = Math.random() < 0.5;
  const x = inside
    ? R(c.lo + 1, c.hi - 1)
    : pick([R(c.hi + 3, c.hi + 15), Math.max(0, c.lo - R(1, Math.max(1, c.lo)))]);
  const isIn = x >= c.lo && x <= c.hi;
  const A = 'Interpolation, because the x-value is inside the range of the data.',
    B = 'Extrapolation, because the x-value is outside the range of the data.',
    C = 'Interpolation, because the x-value is outside the range of the data.',
    D = 'Extrapolation, because the x-value is inside the range of the data.';
  const m = mk(isIn ? A : B, [A, B, C, D], () => C);
  return {
    skill: 'Interpolation & extrapolation',
    prompt: `A line of best fit models ${c.d}. The data have ${V('x')}-values from ${c.lo} to ${c.hi}. You use the line to predict ${V('y')} when ${V('x')} = ${x}. Which describes this prediction?`,
    vis: {
      type: 'card',
      title: 'Range of the data',
      big: `${c.lo} ≤ ${V('x')} ≤ ${c.hi}`,
      body: 'Is the new x-value inside or outside this range?',
    },
    ...m,
    explain: `${V('x')} = ${x} is ${isIn ? 'inside' : 'outside'} the range ${c.lo} to ${c.hi}, so this is <b>${isIn ? 'interpolation' : 'extrapolation'}</b>. ${isIn ? 'Interpolation predicts between known data values and is usually reliable.' : 'Extrapolation predicts beyond the data, so it is less reliable because the trend might not continue.'}`,
  };
}
const CAUSE = [
  {
    a: 'the number of hours students practice piano each week',
    b: 'their scores at a recital',
    t: 'positive',
    cause: true,
  },
  {
    a: 'daily ice cream sales at a beach',
    b: 'the number of people treated for sunburn that day',
    t: 'positive',
    cause: false,
    third: 'hot, sunny weather',
  },
  {
    a: 'the number of firefighters at a fire',
    b: 'the amount of damage the fire causes',
    t: 'positive',
    cause: false,
    third: 'the size of the fire',
  },
  {
    a: 'the number of miles a car is driven',
    b: 'the amount of gas left in its tank',
    t: 'negative',
    cause: true,
  },
  {
    a: 'shoe size',
    b: 'reading level, for students in grades 1 through 8',
    t: 'positive',
    cause: false,
    third: 'age',
  },
  {
    a: 'the number of hours a phone screen is on',
    b: 'the phone’s battery charge',
    t: 'negative',
    cause: true,
  },
  {
    a: 'the number of umbrellas sold in a city each day',
    b: 'the number of car accidents that day',
    t: 'positive',
    cause: false,
    third: 'rainy weather',
  },
  {
    a: 'the amount of fertilizer given to tomato plants',
    b: 'the number of tomatoes each plant grows',
    t: 'positive',
    cause: true,
  },
];
function s5_word_cause() {
  const c = pick(CAUSE);
  const A = 'Yes. A change in one variable directly causes a change in the other.',
    B = `No. Both are likely affected by a third factor${c.cause ? '' : `, such as ${c.third}`}.`,
    C = 'Yes. A strong correlation always means there is causation.',
    D = 'No. A correlation can never show causation.';
  const m = mk(c.cause ? A : B, [A, B, C, D], () => C);
  return {
    skill: 'Correlation & causation',
    prompt: `A study finds a strong ${c.t} correlation between ${c.a} and ${c.b}. Is there likely a <b>causal relationship</b>?`,
    vis: {
      type: 'card',
      title: 'Remember',
      big: 'correlation ≠ causation',
      body: 'Ask: would changing the first variable, by itself, change the second one?',
    },
    ...m,
    explain: c.cause
      ? `It makes sense that changing ${c.a} would directly change ${c.b}, so this correlation likely does come from causation. Still, correlation alone never proves it.`
      : `Changing ${c.a} would not, by itself, change ${c.b}. Both are probably caused by a third factor, ${c.third}. A strong correlation does not mean one variable causes the other.`,
  };
}
const BF = [
  {
    s: 'The table shows the number of hours <i>x</i> that several students practiced typing each week and their typing speeds <i>y</i>, in words per minute.',
    m: () => pick([3, 4, 5]),
    b: () => pick([25, 30, 35]),
    xr: [0, 10],
    sd: 3,
    xT: 'hours practiced',
    yT: 'words per minute',
    sl: (m) =>
      `Typing speed increases by about ${m} words per minute for each extra hour of practice.`,
    it: (b) => `A student who does not practice types about ${b} words per minute.`,
    est: (x) => `Approximate the typing speed of a student who practices ${x} hours per week.`,
    fmt: (v) => `about ${v} words per minute`,
  },
  {
    s: 'The table shows the price <i>x</i> (in dollars) of a T-shirt at a fundraiser and the number <i>y</i> of shirts sold that day.',
    m: () => -pick([3, 4, 5]),
    b: () => pick([90, 100, 110]),
    xr: [5, 15],
    sd: 3,
    xT: 'price ($)',
    yT: 'shirts sold',
    sl: (m) => `About ${Math.abs(m)} fewer shirts are sold for each $1 increase in price.`,
    it: (b) => `About ${b} shirts would be sold if they were free.`,
    est: (x) => `Approximate the number of shirts sold at a price of $${x}.`,
    fmt: (v) => `about ${v} shirts`,
  },
  {
    s: 'The table shows the number of days <i>x</i> since several bean plants sprouted and their heights <i>y</i>, in centimeters.',
    m: () => pick([2, 3]),
    b: () => pick([1, 2, 3]),
    xr: [1, 12],
    sd: 1.5,
    xT: 'days since sprouting',
    yT: 'height (cm)',
    sl: (m) => `The plants grow about ${m} cm each day.`,
    it: (b) => `A plant is about ${b} cm tall when it sprouts.`,
    est: (x) => `Approximate the height of a plant ${x} days after it sprouts.`,
    fmt: (v) => `about ${v} cm`,
  },
  {
    s: 'The table shows the outside temperature <i>x</i> (in °F) and the number <i>y</i> of hot drinks a café sold on several days.',
    m: () => -pick([2, 3]),
    b: () => pick([230, 250]),
    xr: [30, 70],
    sd: 6,
    xT: 'temperature (°F)',
    yT: 'hot drinks sold',
    sl: (m) =>
      `The café sells about ${Math.abs(m)} fewer hot drinks for each 1°F increase in temperature.`,
    it: (b) => `The model predicts about ${b} hot drinks sold when it is 0°F.`,
    est: (x) => `Approximate the number of hot drinks sold on a ${x}°F day.`,
    fmt: (v) => `about ${v} drinks`,
  },
];
function s5_word_bestFit() {
  const c = pick(BF),
    M = c.m(),
    B = c.b();
  let xs,
    ys,
    st,
    mR,
    bR,
    g = 0;
  do {
    xs = [...Array(8)].map(() => R(c.xr[0], c.xr[1])).sort((a, b) => a - b);
    ys = xs.map((x) => Math.round(M * x + B + gauss() * c.sd));
    st = fitStats(xs.map((x, i) => [x, ys[i]]));
    mR = Math.round(st.m);
    bR = Math.round(st.b);
    g++;
  } while (
    g < 200 &&
    (mR === 0 ||
      new Set(xs).size < 5 ||
      Math.abs(st.m - Math.round(st.m)) > 0.42 ||
      Math.abs(st.b - Math.round(st.b)) > 0.42)
  );
  const ask = pick(['eq', 'slope', 'est']);
  const eq = yEq(mR, 1, bR);
  let m, q, explain;
  const yTop = niceCeil(Math.max(...ys) * 1.15),
    f = (x) => mR * x + bR;
  const reveal = [Gfn(f, 'curve2')];
  if (ask === 'eq') {
    q = `Use a graphing calculator to find an equation of the line of best fit. Round the slope and y-intercept to the nearest integer.`;
    const off = Math.max(5, Math.round(Math.abs(bR) * 0.2));
    m = mk(
      eq,
      [yEq(-mR, 1, bR), yEq(mR, 1, bR + off), yEq(mR + Math.sign(mR) * 2, 1, bR - off)],
      () => yEq(mR, 1, bR - off),
    );
    explain = `Enter the ${V('x')}-values in L1 and the ${V('y')}-values in L2, then run linear regression (LinReg). It gives ${V('y')} ≈ ${sn(Math.round(st.m * 100) / 100)}${V('x')} ${st.b < 0 ? '−' : '+'} ${Math.abs(Math.round(st.b * 100) / 100)}, which rounds to ${eq}. Quick check: the data ${mR > 0 ? 'rise' : 'fall'} from left to right, so the slope must be ${mR > 0 ? 'positive' : 'negative'}.`;
  } else if (ask === 'slope') {
    q = `The line of best fit is ${eq}. What does the <b>slope</b> represent?`;
    m = mk(c.sl(mR), [c.it(bR), c.it(Math.abs(mR)), c.sl(Math.sign(mR) * Math.abs(bR))], () =>
      c.sl(mR + Math.sign(mR) * R(1, 5)),
    );
    explain = `The slope, ${sn(mR)}, tells how much ${V('y')} changes when ${V('x')} increases by 1. ${c.sl(mR)} The y-intercept, ${bR}, is a different idea: ${c.it(bR)}`;
  } else {
    const x3 = R(c.xr[0] + 1, c.xr[1] - 1),
      v = f(x3);
    q = `The line of best fit is ${eq}. ${c.est(x3)}`;
    m = mk(c.fmt(v), [c.fmt(mR * x3), c.fmt(bR - mR * x3), c.fmt(v + mR)], () =>
      c.fmt(v + nz(-9, 9)),
    );
    explain = `Substitute ${V('x')} = ${x3}: ${V('y')} = ${sn(mR)}(${x3}) + ${bR} = ${v}. So the answer is ${c.fmt(v)}.`;
    reveal.push(Gpt(x3, v, `(${x3}, ${v})`, 'pdot', { anchor: 'start', dx: 9, dy: -12 }));
  }
  return {
    skill: 'Line of best fit',
    prompt: `${c.s} ${q}`,
    vis: {
      type: 'table',
      head: [V('x'), V('y')],
      xs,
      ys,
      hl: [],
      note: 'Each column is one data point (x, y).',
    },
    rvis: {
      type: 'graph',
      win: [c.xr[0] <= 5 ? 0 : c.xr[0] - 5, c.xr[1], 0, yTop],
      xTitle: c.xT,
      yTitle: c.yT,
      items: dots(xs.map((x, i) => [x, ys[i]])),
      reveal,
    },
    ...m,
    explain,
  };
}

/* ============ 4.6 Arithmetic Sequences ============ */
const seqH = (a1, d, k = 4) => [...Array(k)].map((_, i) => sn(a1 + i * d)).join(', ') + ', …';
const anL = `${V('a')}<sub>${V('n')}</sub>`;
const anH = (c, d) => `${anL} = ${linE(d, 1, c, 'n')}`;
const anWork = (a1, d) =>
  `${anL} = ${V('a')}<sub>1</sub> + (${V('n')} − 1)${V('d')} = ${sn(a1)} + ${par(d)}(${V('n')} − 1) = ${sn(a1)} ${d < 0 ? '−' : '+'} ${coefX(Math.abs(d), 1, 'n') || V('n')} ${d < 0 ? '+' : '−'} ${Math.abs(d)} = ${linE(d, 1, a1 - d, 'n')}`;
const AN_CARD = {
  type: 'card',
  title: 'nth term of an arithmetic sequence',
  big: `${anL} = ${V('a')}<sub>1</sub> + (${V('n')} − 1)${V('d')}`,
  body: 'a₁ is the first term and d is the common difference.',
};
function s6_next() {
  const a1 = R(-12, 20),
    d = nz(-9, 9);
  const a4 = a1 + 3 * d;
  const nx = (dd) => [1, 2, 3].map((i) => sn(a4 + i * dd)).join(', ');
  const m = mk(
    nx(d),
    [nx(-d), nx(d + (d > 0 ? 1 : -1)), [2, 3, 4].map((i) => sn(a4 + i * d)).join(', ')],
    () => nx(d + nz(-3, 3)),
  );
  return {
    skill: 'Next terms',
    prompt: `Write the next three terms of the arithmetic sequence ${seqH(a1, d)}.`,
    vis: {
      type: 'table',
      head: [V('n'), anL],
      xs: [1, 2, 3, 4],
      ys: [0, 1, 2, 3].map((i) => a1 + i * d),
      hl: [],
      note: 'Find the amount added each time.',
      revNote: `Common difference: ${V('d')} = ${sn(d)}`,
    },
    ...m,
    explain: `Each term is ${d > 0 ? '' : '−'}${Math.abs(d)} ${d > 0 ? 'more' : 'less'} than the one before: ${sn(a1 + d)} − ${par(a1)} = ${sn(d)}, so ${V('d')} = ${sn(d)}. Keep ${d > 0 ? 'adding' : 'subtracting'} ${Math.abs(d)}: ${nx(d)}.`,
  };
}
function s6_nth() {
  let a1, d;
  do {
    a1 = R(-10, 15);
    d = nz(-8, 8);
  } while (a1 === -1 && d === 2);
  const ask = pick(['eq', 'eq', 'value']);
  let m, prompt, explain;
  if (ask === 'eq') {
    prompt = `Write an equation for the ${V('n')}th term of the arithmetic sequence ${seqH(a1, d)}.`;
    m = mk(anH(a1 - d, d), [anH(a1, d), `${anL} = ${linE(a1, 1, d, 'n')}`, anH(a1 + d, d)], () =>
      anH(a1 - d + nz(-3, 3), d),
    );
    explain = `The first term is ${V('a')}<sub>1</sub> = ${sn(a1)} and the common difference is ${V('d')} = ${sn(d)}. ${anWork(a1, d)}. Check: when ${V('n')} = 1, you get ${sn(a1)}.`;
  } else {
    const k = R(20, 60),
      val = a1 + (k - 1) * d;
    prompt = `Find ${V('a')}<sub>${k}</sub> for the arithmetic sequence ${seqH(a1, d)}.`;
    m = mk(sn(val), [sn(a1 + k * d), sn((k - 1) * d), sn(k * d)], () => sn(val + d * nz(-2, 2)));
    explain = `${V('a')}<sub>1</sub> = ${sn(a1)} and ${V('d')} = ${sn(d)}. ${V('a')}<sub>${k}</sub> = ${sn(a1)} + (${k} − 1)(${sn(d)}) = ${sn(a1)} + ${par((k - 1) * d)} = ${sn(val)}. Remember it is ${V('n')} − 1, not ${V('n')}: the first term already counts once.`;
  }
  return {
    skill: 'nth term',
    prompt,
    vis: AN_CARD,
    rvis: {
      type: 'table',
      head: [V('n'), anL],
      xs: [1, 2, 3, 4, 5],
      ys: [0, 1, 2, 3, 4].map((i) => a1 + i * d),
      hl: [],
      note: `${V('d')} = ${sn(d)}`,
    },
    ...m,
    explain,
  };
}
function s6_isArith() {
  const ask = pick(['is', 'not']);
  const ari = () => {
    const a = R(-10, 15),
      d = nz(-7, 7);
    return [0, 1, 2, 3].map((i) => a + i * d);
  };
  const gen = [
    () => {
      const a = pick([1, 2, 3, -2]),
        r = pick([2, 3, -2]);
      return [0, 1, 2, 3].map((i) => a * r ** i);
    },
    () => {
      const c = R(-3, 4);
      return [1, 2, 3, 4].map((i) => i * i + c);
    },
    () => {
      const a = R(-5, 10),
        p = R(2, 5),
        q = R(6, 9);
      return [a, a + p, a + p + q, a + 2 * p + q];
    },
  ];
  const fmt = (a) => a.map(sn).join(', ') + ', …';
  const diffs = (a) =>
    a
      .slice(1)
      .map((v, i) => sn(v - a[i]))
      .join(', ');
  const non = shuffle(gen.slice()).map((g) => g()),
    ars = [ari(), ari(), ari()];
  const right = ask === 'is' ? ars[0] : non[0],
    wrong = ask === 'is' ? non : ars;
  const m = mk(fmt(right), wrong.map(fmt), () => fmt(ask === 'is' ? gen[0]() : ari()));
  return {
    skill: 'Is it arithmetic?',
    prompt:
      ask === 'is'
        ? `Which sequence is <b>arithmetic</b>?`
        : `Which sequence is <b>not</b> arithmetic?`,
    vis: {
      type: 'card',
      title: 'Arithmetic sequence',
      big: 'same difference every time',
      body: 'Subtract each term from the next one. If the differences are all equal, the sequence is arithmetic.',
    },
    ...m,
    explain:
      ask === 'is'
        ? `In ${fmt(right)} the differences are ${diffs(right)}. They are all the same, so it is arithmetic. In each of the others, the differences change.`
        : `In ${fmt(right)} the differences are ${diffs(right)}. They are not all the same, so it is not arithmetic. Each of the other sequences has a constant difference.`,
  };
}
function s6_graph() {
  let a1, d;
  do {
    a1 = R(-6, 8);
    d = nz(-4, 4);
  } while (Math.abs(a1 + 4 * d) > 12);
  const vals = [1, 2, 3, 4, 5].map((n) => a1 + (n - 1) * d);
  const lo = Math.floor(Math.min(0, ...vals) - 1),
    hi = Math.ceil(Math.max(0, ...vals) + 1);
  const m = mk(
    anH(a1 - d, d),
    [anH(a1, d), `${anL} = ${linE(a1, 1, d, 'n')}`, anH(a1 - d, -d)],
    () => anH(a1 - d + nz(-3, 3), d),
  );
  return {
    skill: 'Sequences from a graph',
    prompt: `The graph shows the first five terms of an arithmetic sequence. Which equation gives the ${V('n')}th term?`,
    vis: {
      type: 'graph',
      win: [0, 6, lo, hi],
      gx: 1,
      xTitle: 'n (term number)',
      yTitle: 'aₙ (term value)',
      items: vals.map((v, i) => Gpt(i + 1, v, null, 'dot')),
      reveal: vals.map((v, i) => Gtxt(i + 1, v, sn(v), { cls: 'accent', dy: d > 0 ? -12 : 18 })),
    },
    ...m,
    explain: `Read the points: ${vals
      .slice(0, 4)
      .map((v, i) => ptH(i + 1, v))
      .join(
        ', ',
      )}, … So ${V('a')}<sub>1</sub> = ${sn(a1)} and each term ${d > 0 ? 'goes up' : 'goes down'} by ${Math.abs(d)}, so ${V('d')} = ${sn(d)}. ${anWork(a1, d)}. The points lie on a line because the sequence is a linear function of ${V('n')}.`,
  };
}
function s6_findN() {
  const a1 = R(-10, 20),
    d = nz(-9, 9),
    n = R(15, 45),
    X = a1 + (n - 1) * d;
  const alt = X / d;
  const m = mk(
    `the ${ord(n)} term`,
    [
      `the ${ord(n - 1)} term`,
      `the ${ord(n + 1)} term`,
      isInt(alt) && alt > 0 && alt !== n ? `the ${ord(alt)} term` : `the ${ord(n + 2)} term`,
    ],
    () => `the ${ord(n + 3)} term`,
  );
  return {
    skill: 'Which term?',
    prompt: `Which term of the arithmetic sequence ${seqH(a1, d)} is ${sn(X)}?`,
    vis: AN_CARD,
    ...m,
    explain: `${anWork(a1, d)}. Set it equal to ${sn(X)}: ${linE(d, 1, a1 - d, 'n')} = ${sn(X)}, so ${coefX(d, 1, 'n')} = ${sn(X - a1 + d)} and ${V('n')} = ${n}. So ${sn(X)} is the ${ord(n)} term.`,
  };
}
const SEQW = [
  () => {
    const a1 = R(14, 24),
      d = pick([2, 3, 4]);
    return {
      a1,
      d,
      s: `An auditorium has ${a1} seats in the first row. Each row after that has ${d} more seats than the row in front of it.`,
      head: ['row', 'seats'],
      k: () => R(10, 25),
      q: (k) => `How many seats are in row ${k}?`,
      fmt: (v) => `${v} seats`,
      inv: (X) => `Which row has ${X} seats?`,
      invf: (n) => `row ${n}`,
      fn: 'the number of seats in row <i>n</i>',
    };
  },
  () => {
    const M = pick([25, 30, 35, 40]),
      B = pick([20, 40, 50, 60]);
    return {
      a1: B + M,
      d: M,
      s: `A climbing gym charges a $${B} sign-up fee plus $${M} for each month of membership.`,
      head: ['months', 'total cost ($)'],
      k: () => R(6, 12),
      q: (k) => `What is the total cost for ${k} months?`,
      fmt: (v) => `$${v}`,
      inv: (X) => `After how many months will the total cost be $${X}?`,
      invf: (n) => `${n} months`,
      fn: 'the total cost after <i>n</i> months',
    };
  },
  () => {
    const H = pick([9, 10, 11, 12]),
      k = pick([1, 2]);
    return {
      a1: H,
      d: k,
      s: `One plastic cup is ${H} centimeters tall. Each cup you add to the stack adds ${k} ${k === 1 ? 'centimeter' : 'centimeters'} to the height.`,
      head: ['cups', 'height (cm)'],
      k: () => R(10, 30),
      q: (n) => `How tall is a stack of ${n} cups?`,
      fmt: (v) => `${v} cm`,
      inv: (X) => `How many cups are in a stack that is ${X} centimeters tall?`,
      invf: (n) => `${n} cups`,
      fn: 'the height of a stack of <i>n</i> cups',
    };
  },
  () => {
    const B = pick([200, 240, 300]),
      M = pick([8, 10, 12]);
    return {
      a1: B - M,
      d: -M,
      s: `You have $${B} saved and spend $${M} each week on bus fare.`,
      head: ['weeks', 'money left ($)'],
      k: () => R(6, Math.min(15, Math.floor(B / M) - 2)),
      q: (k) => `How much money is left after ${k} weeks?`,
      fmt: (v) => `$${v}`,
      inv: (X) => `After how many weeks will you have $${X} left?`,
      invf: (n) => `${n} weeks`,
      fn: 'the money left after <i>n</i> weeks',
    };
  },
  () => {
    const M = pick([2, 3]),
      B = pick([10, 15, 20]);
    return {
      a1: B + M,
      d: M,
      s: `A bike-share program charges a $${B} membership fee plus $${M} for each ride.`,
      head: ['rides', 'total cost ($)'],
      k: () => R(8, 25),
      q: (k) => `What is the total cost for ${k} rides?`,
      fmt: (v) => `$${v}`,
      inv: (X) => `How many rides can you take for a total cost of $${X}?`,
      invf: (n) => `${n} rides`,
      fn: 'the total cost for <i>n</i> rides',
    };
  },
];
function s6_word() {
  const c = pick(SEQW)();
  const { a1, d } = c;
  const ask = pick(['func', 'value', 'inv']);
  const fN = fx('f', 'n');
  let m, prompt, explain;
  const fEq = `${fN} = ${linE(d, 1, a1 - d, 'n')}`;
  const work = `The first term is ${a1} and the common difference is ${sn(d)}. ${fN} = ${a1} + ${par(d)}(${V('n')} − 1) = ${linE(d, 1, a1 - d, 'n')}.`;
  if (ask === 'func') {
    prompt = `${c.s} Write a function ${fN} that represents ${c.fn}.`;
    m = mk(
      fEq,
      [
        `${fN} = ${linE(d, 1, a1, 'n')}`,
        `${fN} = ${linE(a1, 1, d, 'n')}`,
        `${fN} = ${linE(a1 - d, 1, d, 'n')}`,
      ],
      () => `${fN} = ${linE(d, 1, a1 - d + nz(1, 5), 'n')}`,
    );
    explain = work;
  } else if (ask === 'value') {
    const k = c.k(),
      v = a1 + (k - 1) * d;
    prompt = `${c.s} ${c.q(k)}`;
    m = mk(c.fmt(v), [c.fmt(a1 + k * d), c.fmt(k * d), c.fmt(a1 * k)], () =>
      c.fmt(v + d * nz(-2, 2)),
    );
    explain = `${work} So ${F('f', k)} = ${sn(d)}(${k}) ${a1 - d < 0 ? '−' : '+'} ${Math.abs(a1 - d)} = ${v}.`;
  } else {
    const n = c.k(),
      X = a1 + (n - 1) * d;
    prompt = `${c.s} ${c.inv(X)}`;
    m = mk(c.invf(n), [c.invf(n - 1), c.invf(n + 1), c.invf(Math.round(X / Math.abs(d)))], () =>
      c.invf(n + 2),
    );
    explain = `${work} Set ${linE(d, 1, a1 - d, 'n')} = ${X}. Then ${coefX(d, 1, 'n')} = ${X - (a1 - d)}, so ${V('n')} = ${n}.`;
  }
  return {
    skill: 'Arithmetic sequences in context',
    prompt,
    vis: {
      type: 'table',
      head: c.head,
      xs: [1, 2, 3, 4],
      ys: [0, 1, 2, 3].map((i) => a1 + i * d),
      hl: [],
      note: 'The table shows the first four terms.',
      revNote: `Each term changes by ${sn(d)}.`,
    },
    ...m,
    explain,
  };
}

/* ============ 4.7 Piecewise Functions ============ */
function pwItems(f1, f2, c, leftClosed, x0 = -7, x1 = 7) {
  return [
    Gfn(f1, 'curve', x0, c),
    Gfn(f2, 'curve', c, x1),
    Gpt(c, leftClosed ? f2(c) : f1(c), null, 'dot', { open: true }),
    Gpt(c, leftClosed ? f1(c) : f2(c), null, 'dot'),
  ];
}
function s7_eval() {
  let m1, b1, m2, b2, c;
  do {
    m1 = R(-3, 3);
    b1 = R(-5, 5);
    m2 = R(-3, 3);
    b2 = R(-5, 5);
    c = R(-2, 2);
  } while (m1 * c + b1 === m2 * c + b2);
  const f1 = (x) => m1 * x + b1,
    f2 = (x) => m2 * x + b2,
    lc = Math.random() < 0.5;
  const rows = [
    [linE(m1, 1, b1), lc ? leH('x', c) : ltH('x', c)],
    [linE(m2, 1, b2), lc ? gtH('x', c) : geH('x', c)],
  ];
  const k = Math.random() < 0.4 ? c : pick([c - R(1, 4), c + R(1, 4)]);
  const useLeft = k < c || (k === c && lc);
  const val = useLeft ? f1(k) : f2(k),
    other = useLeft ? f2(k) : f1(k);
  const m = mk(sn(val), [sn(other), sn(-val), sn(f1(k) + f2(k))], () => sn(val + nz(-4, 4)));
  const cs = useLeft ? [m1, b1] : [m2, b2];
  return {
    skill: 'Evaluate a piecewise function',
    prompt: `Find ${F('f', sn(k))}.`,
    vis: {
      type: 'card',
      title: 'Piecewise function',
      big: pwH(fx(), rows),
      body: 'First decide which condition the input meets.',
    },
    rvis: {
      type: 'graph',
      win: [-7, 7, -12, 12],
      items: pwItems(f1, f2, c, lc),
      reveal: [Gpt(k, val, ptH(k, val))],
    },
    ...m,
    explain: `${V('x')} = ${sn(k)} meets the condition ${useLeft ? rows[0][1] : rows[1][1]}, so use the ${useLeft ? 'first' : 'second'} piece${k === c ? ' (the boundary value belongs to the piece with the “equal to” sign)' : ''}. ${F('f', sn(k))} = ${polySub(cs, k)} = ${sn(val)}.`,
  };
}
function s7_graph() {
  let m1, b1, m2, b2, c;
  do {
    m1 = pick([-2, -1, 0, 1, 2]);
    m2 = pick([-2, -1, 0, 1, 2]);
    c = R(-2, 2);
    b1 = R(-4, 4);
    b2 = R(-4, 4);
  } while (
    m1 === m2 ||
    m1 * c + b1 === m2 * c + b2 ||
    Math.abs(m1 * c + b1) > 6 ||
    Math.abs(m2 * c + b2) > 6 ||
    (m1 === 1 && b1 === -2 && m2 === -2 && b2 === 0 && c === 0)
  );
  const f1 = (x) => m1 * x + b1,
    f2 = (x) => m2 * x + b2,
    lc = Math.random() < 0.5;
  const L = linE(m1, 1, b1),
    Rr = linE(m2, 1, b2);
  const cond = (l) => (l ? [leH('x', c), gtH('x', c)] : [ltH('x', c), geH('x', c)]);
  const P = (a, b, l) =>
    pwH(V('y'), [
      [a, cond(l)[0]],
      [b, cond(l)[1]],
    ]);
  const L2 = b1 !== 0 ? linE(m1, 1, -b1) : linE(m1, 1, b1 + 2);
  const m = mk(P(L, Rr, lc), [P(L, Rr, !lc), P(Rr, L, lc), P(L2, Rr, lc)], () => P(Rr, L, !lc));
  const piece = (mm, bb, side) =>
    `The ${side} piece has slope ${sn(mm)} and ${(side === 'left' ? c > 0 : c < 0) ? 'crosses' : 'would cross (if you extended it)'} the y-axis at ${sn(bb)}, so its rule is ${linE(mm, 1, bb)}.`;
  return {
    skill: 'Write a piecewise function',
    prompt: `Write a piecewise function represented by the graph.`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: pwItems(f1, f2, c, lc),
      reveal: [Gseg(c, -7, c, 7, 'guide')],
    },
    ...m,
    explain: `${piece(m1, b1, 'left')} ${piece(m2, b2, 'right')} At ${V('x')} = ${sn(c)}, the ${lc ? 'left' : 'right'} piece has the closed dot, so ${V('x')} = ${sn(c)} belongs with the ${lc ? 'first piece (≤)' : 'second piece (≥)'}. The open dot means that endpoint is not included.`,
  };
}
function s7_step() {
  let w, a, v0, s, vals, cr;
  do {
    w = pick([1, 2]);
    a = R(-6, 7 - 4 * w);
    v0 = R(-6, 2);
    s = pick([1, 2, 3, -1, -2]);
    vals = [0, 1, 2, 3].map((i) => v0 + i * s);
    cr = Math.random() < 0.5;
  } while (vals.some((v) => Math.abs(v) > 6) || (a === -5 && w === 2 && v0 === -6 && s === 2));
  const xl = (i) => a + i * w,
    xr = (i) => a + (i + 1) * w;
  const items = [];
  for (let i = 0; i < 4; i++) {
    items.push(
      Gseg(xl(i), vals[i], xr(i), vals[i]),
      Gpt(cr ? xl(i) : xr(i), vals[i], null, 'dot', { open: true }),
      Gpt(cr ? xr(i) : xl(i), vals[i], null, 'dot'),
    );
  }
  const cnd = (i, r) =>
    r ? `${sn(xl(i))} &lt; ${V('x')} ≤ ${sn(xr(i))}` : `${sn(xl(i))} ≤ ${V('x')} &lt; ${sn(xr(i))}`;
  const ask = pick(['value', 'write']);
  let m, prompt, explain;
  if (ask === 'value') {
    const j = R(1, 3),
      bnd = Math.random() < 0.65,
      k = bnd ? xl(j) : xl(j) + w / 2;
    const val = bnd ? (cr ? vals[j - 1] : vals[j]) : vals[j],
      oth = bnd ? (cr ? vals[j] : vals[j - 1]) : vals[j - 1];
    prompt = `The graph shows a step function ${V('f')}. What is ${F('f', sn(k))}?`;
    m = mk(sn(val), [sn(oth), sn(k), sn(vals[(j + 1) % 4])], () => sn(val + nz(-3, 3)));
    explain = bnd
      ? `At ${V('x')} = ${sn(k)} two steps meet. The closed (filled) dot is on the step at ${V('y')} = ${sn(val)}, and the open dot is not included. So ${F('f', sn(k))} = ${sn(val)}.`
      : `At ${V('x')} = ${sn(k)} the graph is on the step at height ${sn(val)}, so ${F('f', sn(k))} = ${sn(val)}.`;
  } else {
    prompt = `Write the step function represented by the graph.`;
    const W = (vs, r) =>
      pwH(
        V('y'),
        vs.map((v, i) => [sn(v), cnd(i, r)]),
      );
    m = mk(
      W(vals, cr),
      [W(vals, !cr), W(vals.slice().reverse(), cr), W(vals.slice().reverse(), !cr)],
      () =>
        W(
          vals.map((v) => v + 1),
          cr,
        ),
    );
    explain = `Each step is a horizontal segment, so each piece is a constant. Reading left to right, the heights are ${vals.map(sn).join(', ')}. Each step has an open dot on the ${cr ? 'left' : 'right'} and a closed dot on the ${cr ? 'right' : 'left'}, so each interval looks like ${cnd(0, cr)}.`;
  }
  return {
    skill: 'Step functions',
    prompt,
    vis: { type: 'graph', win: [-7, 7, -7, 7], items, reveal: [] },
    ...m,
    explain,
  };
}
function s7_floor() {
  const kind = pick(['floor', 'ceil']);
  const x =
    Math.random() < 0.2
      ? R(-5, 5)
      : Math.round((R(-5, 5) + pick([0.2, 0.3, 0.5, 0.6, 0.7, 0.8])) * 10) / 10;
  const c = Math.random() < 0.4 ? nz(-3, 3) : 0;
  const br = kind === 'floor' ? ['⌊', '⌋'] : ['⌈', '⌉'];
  const name = kind === 'floor' ? 'greatest integer function' : 'least integer function',
    def =
      kind === 'floor'
        ? 'the greatest integer less than or equal to x'
        : 'the least integer greater than or equal to x';
  const val = Math[kind](x) + c,
    alt = Math[kind === 'floor' ? 'ceil' : 'floor'](x) + c;
  const m = mk(sn(val), [sn(alt), sn(Math.trunc(x) + c), sn(Math.round(x) + c)], () =>
    sn(val + nz(-2, 2)),
  );
  const expr = `${br[0]}${V('x')}${br[1]}${c === 0 ? '' : (c > 0 ? ' + ' : ' − ') + Math.abs(c)}`;
  const items = [];
  for (let n = -7; n <= 7; n++) {
    const y = n + c;
    if (kind === 'floor') {
      items.push(
        Gseg(n, y, n + 1, y),
        Gpt(n + 1, y, null, 'dot', { open: true }),
        Gpt(n, y, null, 'dot'),
      );
    } else {
      items.push(
        Gseg(n - 1, y, n, y),
        Gpt(n - 1, y, null, 'dot', { open: true }),
        Gpt(n, y, null, 'dot'),
      );
    }
  }
  return {
    skill: kind === 'floor' ? 'Greatest integer function' : 'Least integer function',
    prompt: `The ${name} ${br[0]}${V('x')}${br[1]} gives ${def}. Let ${fx()} = ${expr}. What is ${F('f', sn(x))}?`,
    vis: {
      type: 'card',
      title: name,
      big: `${br[0]}${V('x')}${br[1]}`,
      body:
        kind === 'floor'
          ? 'Round down to the integer at or below x (toward the left on a number line).'
          : 'Round up to the integer at or above x (toward the right on a number line).',
    },
    rvis: {
      type: 'graph',
      win: [-6, 6, -8, 8],
      items,
      reveal: [Gpt(x, val, ptH(x, val), 'pdot', { dy: -12 })],
    },
    ...m,
    explain: `${isInt(x) ? `${sn(x)} is already an integer, so ${br[0]}${sn(x)}${br[1]} = ${sn(x)}.` : `The integers on either side of ${sn(x)} are ${Math.floor(x)} and ${Math.ceil(x)}. ${kind === 'floor' ? `The greatest one that is less than or equal to ${sn(x)} is ${sn(Math.floor(x))}.` : `The least one that is greater than or equal to ${sn(x)} is ${sn(Math.ceil(x))}.`}${x < 0 ? ` Careful with negatives: ${sn(Math.floor(x))} is less than ${sn(Math.ceil(x))}.` : ''}`}${c ? ` Then ${c > 0 ? 'add' : 'subtract'} ${Math.abs(c)}: ${sn(val)}.` : ''}`,
  };
}
function s7_absPw() {
  const a = pick([1, 1, 2, -1, 3]),
    h = nz(-5, 5),
    k = R(-5, 5);
  const L = linE(-a, 1, a * h + k),
    Rr = linE(a, 1, k - a * h);
  const P = (l, r, hh) =>
    pwH(fx(), [
      [l, ltH('x', hh)],
      [r, geH('x', hh)],
    ]);
  const m = mk(
    P(L, Rr, h),
    [P(Rr, L, h), P(linE(-a, 1, k - a * h), linE(a, 1, a * h + k), h), P(L, Rr, -h)],
    () => P(Rr, L, -h),
  );
  const f1 = (x) => -a * x + a * h + k,
    f2 = (x) => a * x + k - a * h;
  return {
    skill: 'Absolute value as piecewise',
    prompt: `Which piecewise function is the same as ${fx()} = ${absE(a, h, k)}?`,
    vis: {
      type: 'card',
      title: 'Hint',
      big: `|${V('u')}| = ${pwH('', [
        [`−${V('u')}`, `${V('u')} &lt; 0`],
        [V('u'), `${V('u')} ≥ 0`],
      ]).replace('<span> =</span>', '')}`,
      body: 'Split where the expression inside the bars equals 0.',
    },
    rvis: {
      type: 'graph',
      win: [-8, 8, -10, 10],
      items: [Gfn(f1, 'curve', -8, h), Gfn(f2, 'curve2', h, 8)],
      reveal: [Gpt(h, k, `vertex ${ptH(h, k)}`, 'pdot', { dy: a > 0 ? 20 : -12 })],
    },
    ...m,
    explain: `The inside, ${subH('x', h)}, equals 0 at ${V('x')} = ${sn(h)}. For ${ltH('x', h)} it is negative, so |${subH('x', h)}| = −(${subH('x', h)}) and ${fx()} = ${aStr(a)}(−${V('x')} ${h > 0 ? '+' : '−'} ${Math.abs(h)})${k ? ` ${k > 0 ? '+' : '−'} ${Math.abs(k)}` : ''} = ${L}. For ${geH('x', h)} it is not negative, so ${fx()} = ${aStr(a)}(${subH('x', h)})${k ? ` ${k > 0 ? '+' : '−'} ${Math.abs(k)}` : ''} = ${Rr}.`,
  };
}
const WAITC = [
  { v: 'A shuttle', p: 'shuttle stop', w: 'shuttle' },
  { v: 'A train', p: 'train station', w: 'train' },
  { v: 'A ferry', p: 'ferry dock', w: 'ferry' },
  { v: 'A city bus', p: 'bus stop', w: 'bus' },
];
function s7_word_wait() {
  const c = pick(WAITC);
  let k, H, T, r;
  do {
    k = pick([6, 8, 9, 11, 12, 14, 15]);
    H = R(5, 8);
    T = R(35, 170);
    r = T % k;
  } while (r === 0);
  const wait = k - r,
    q = Math.floor(T / k);
  const tm = (min) => {
    const t = H * 60 + min,
      h = Math.floor(t / 60),
      mm = t % 60;
    return `${h > 12 ? h - 12 : h}:${String(mm).padStart(2, '0')} ${h >= 12 ? 'P.M.' : 'A.M.'}`;
  };
  const mn = (v) => `${v} minute${v === 1 ? '' : 's'}`;
  const m = mk(mn(wait), [mn(r), mn(k), mn(q)], () => mn(R(1, k + 3)));
  return {
    skill: 'Step functions in context',
    prompt: `${c.v} arrives at a ${c.p} every ${k} minutes, starting at ${tm(0)} You get to the ${c.p} at ${tm(T)} How long must you wait for the next ${c.w}?`,
    vis: {
      type: 'card',
      title: `Every ${k} minutes`,
      big: `${tm(0)}, ${tm(k)}, ${tm(2 * k)}, …`,
      body: 'How many minutes after the first one do you arrive?',
    },
    rvis: {
      type: 'card',
      title: 'Around your arrival',
      big: `${tm(q * k)} · <b>you: ${tm(T)}</b> · ${tm((q + 1) * k)}`,
      body: `You wait from ${tm(T)} to ${tm((q + 1) * k)}`,
    },
    ...m,
    explain: `From ${tm(0)} to ${tm(T)} is ${T} minutes. ${T} ÷ ${k} = ${q} remainder ${r}, so the last ${c.w} came ${r} minute${r === 1 ? '' : 's'} before you arrived, at ${tm(q * k)} The next one comes at ${tm((q + 1) * k)}, so you wait ${k} − ${r} = ${mn(wait)}.`,
  };
}
const FEE = [
  {
    s: (p, q) =>
      `A parking garage charges $${p} for the first hour or less, plus $${q} for each additional hour or part of an hour.`,
    q: (t) => `How much does it cost to park for ${t} hours?`,
    xT: 'hours parked',
    yT: 'cost ($)',
    P: () => pick([4, 5, 6, 8]),
    Q: () => pick([2, 3, 4]),
    u: 'hour',
  },
  {
    s: (p, q) =>
      `A shipping company charges $${p} for a package that weighs 1 pound or less, plus $${q} for each additional pound or part of a pound.`,
    q: (t) => `How much does it cost to ship a package that weighs ${t} pounds?`,
    xT: 'weight (lb)',
    yT: 'cost ($)',
    P: () => pick([5, 6, 7, 9]),
    Q: () => pick([1, 2, 3]),
    u: 'pound',
  },
  {
    s: (p, q) =>
      `A tutoring center charges $${p} for the first hour or less, plus $${q} for each additional hour or part of an hour.`,
    q: (t) => `How much does a ${t}-hour session cost?`,
    xT: 'hours',
    yT: 'cost ($)',
    P: () => pick([20, 25, 30]),
    Q: () => pick([10, 15]),
    u: 'hour',
  },
];
function s7_word_fee() {
  const c = pick(FEE),
    p = c.P(),
    q = c.Q(),
    t = R(1, 4) + pick([0.25, 0.5, 0.75]);
  const extra = Math.ceil(t - 1),
    cost = p + q * extra;
  const m = mk(
    `$${cost}`,
    [`$${p + q * Math.floor(t - 1)}`, `$${q * Math.ceil(t)}`, `$${p + q * Math.ceil(t)}`],
    () => `$${cost + q * 2}`,
  );
  const items = [];
  for (let n = 1; n <= 6; n++) {
    const y = p + q * (n - 1);
    items.push(
      Gseg(n - 1, y, n, y),
      Gpt(n - 1, y, null, 'dot', { open: true }),
      Gpt(n, y, null, 'dot'),
    );
  }
  return {
    skill: 'Step functions in context',
    prompt: `${c.s(p, q)} ${c.q(t)}`,
    vis: {
      type: 'card',
      title: 'Think about it',
      big: `first ${c.u}: $${p} &nbsp;·&nbsp; each extra ${c.u}: $${q}`,
      body: `Part of ${c.u === 'hour' ? 'an' : 'a'} ${c.u} counts as a whole ${c.u}.`,
    },
    rvis: {
      type: 'graph',
      win: [0, 6, 0, niceCeil(p + 6 * q)],
      gx: 0.5,
      lx: 1,
      xTitle: c.xT,
      yTitle: c.yT,
      items,
      reveal: [Gpt(t, cost, `(${t}, ${cost})`, 'pdot', { anchor: 'end', dx: -8, dy: -10 })],
    },
    ...m,
    explain: `The first ${c.u} costs $${p}. That leaves ${sn(t - 1)} more ${c.u}s, and a part of ${c.u === 'hour' ? 'an' : 'a'} ${c.u} is charged as a whole one, so that is ${extra} additional ${c.u}${extra === 1 ? '' : 's'}. Cost = ${p} + ${q}(${extra}) = $${cost}. This is a step function: the cost jumps at each whole number.`,
  };
}

/* ============ sections ============ */
const SEC = {
  4.1: {
    name: 'Writing Equations in Slope-Intercept Form',
    skills: 'From a graph, a slope and a point, or two points; linear models',
    color: 'var(--s1)',
    gens: [s1_graph, s1_slopePt, s1_twoPts],
    word: [s1_word],
  },
  4.2: {
    name: 'Writing Equations in Point-Slope Form',
    skills: 'Point-slope form from a point, two points or a graph; rewriting; f(a) and f(c)',
    color: 'var(--s2)',
    gens: [s2_ps, s2_twoPts, s2_graph, s2_toSI, s2_fvals],
    word: [s2_word],
  },
  4.3: {
    name: 'Parallel & Perpendicular Lines',
    skills: 'Identify by slopes, write equations through a point, perpendicular slope puzzles',
    color: 'var(--s3)',
    gens: [s3_identify, s3_parThru, s3_perpThru, s3_challenge],
    word: [s3_word_map],
  },
  4.4: {
    name: 'Scatter Plots & Lines of Fit',
    skills: 'Positive, negative and no correlation; writing and interpreting a line of fit',
    color: 'var(--s4)',
    gens: [s4_corr, s4_fitEq],
    word: [s4_word_corr, s4_word_fit],
  },
  4.5: {
    name: 'Analyzing Lines of Fit',
    skills: 'Residuals, correlation coefficient, line of best fit, interpolation, causation',
    color: 'var(--s5)',
    gens: [s5_residual, s5_resPlot, s5_r, s5_interExtra],
    word: [s5_word_cause, s5_word_bestFit],
  },
  4.6: {
    name: 'Arithmetic Sequences',
    skills: 'Common difference, next terms, nth term equations, sequences as functions',
    color: 'var(--s6)',
    gens: [s6_next, s6_nth, s6_isArith, s6_graph, s6_findN],
    word: [s6_word],
  },
  4.7: {
    name: 'Piecewise Functions',
    skills:
      'Evaluate and write piecewise functions, step functions, greatest and least integer functions',
    color: 'var(--s7)',
    gens: [s7_eval, s7_graph, s7_step, s7_floor, s7_absPw],
    word: [s7_word_wait, s7_word_fee],
  },
};

export default SEC;
