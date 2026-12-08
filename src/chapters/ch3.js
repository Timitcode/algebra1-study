/**
 * Chapter 3: Graphing Linear Functions.
 * Default export: an object keyed by section id ("3.1", ...). Each section lists
 * question generators (gens) and word-problem generators (word).
 */
import { mk } from '../engine/choices.js';
import {
  F,
  V,
  absE,
  absIn,
  coefX,
  frHTML,
  fracH,
  fx,
  gAbs,
  ineq,
  linE,
  par,
  poly,
  polySub,
  ptH,
  setH,
  sn,
  stdH,
  stdTerm,
  unitsW,
  yEq,
} from '../engine/format.js';
import { evalP, gcd, isInt, lcm } from '../engine/math.js';
import { R, nz, pick, shuffle, stdFromInts } from '../engine/random.js';
import { Gfn, Gpar, Gpt, Gseg, Gtxt, lbl, niceCeil } from '../render/graph.js';

/* ============ CHARACTERISTICS ============ */
function c_domainRange() {
  let xs,
    ys,
    g = 0;
  const bad = () => {
    if (xs.length < 3 || xs.at(-1) < 1) return true;
    const lo = Math.min(...ys),
      hi = Math.max(...ys),
      inner = ys.slice(1, -1);
    return (
      hi - lo < 3 ||
      !(inner.includes(lo) || inner.includes(hi)) ||
      ys.some((y, i) => i && y === ys[i - 1])
    );
  };
  do {
    xs = [R(-6, -3)];
    while (xs.length < 5) {
      const nx = xs.at(-1) + R(1, 3);
      if (nx > 6) break;
      xs.push(nx);
    }
    ys = xs.map(() => R(-5, 5));
    g++;
  } while (g < 300 && bad());
  const a = xs[0],
    b = xs.at(-1),
    lo = Math.min(...ys),
    hi = Math.max(...ys);
  const items = [];
  for (let i = 1; i < xs.length; i++) items.push(Gseg(xs[i - 1], ys[i - 1], xs[i], ys[i]));
  items.push(Gpt(a, ys[0], null, 'dot'), Gpt(b, ys.at(-1), null, 'dot'));
  const ask = pick(['domain', 'range']);
  let m, reveal, explain;
  if (ask === 'domain') {
    m = mk(ineq(a, b, 'x'), [ineq(lo, hi, 'x'), ineq(lo, hi, 'y'), ineq(a, b, 'x', true)], () =>
      ineq(a + nz(-2, 2), b, 'x'),
    );
    reveal = [
      Gseg(a, 0, b, 0, 'band'),
      Gseg(a, ys[0], a, 0, 'guide'),
      Gseg(b, ys.at(-1), b, 0, 'guide'),
    ];
    explain = `The domain is every <b>x-value</b> the graph uses. Reading left to right, the graph starts at ${V('x')} = ${sn(a)} and stops at ${V('x')} = ${sn(b)}. Both endpoints are filled in, so they are included: ${ineq(a, b, 'x')}.`;
  } else {
    const e1 = Math.min(ys[0], ys.at(-1)),
      e2 = Math.max(ys[0], ys.at(-1));
    m = mk(
      ineq(lo, hi, 'y'),
      [
        e1 !== e2 ? ineq(e1, e2, 'y') : null,
        ineq(a, b, 'y'),
        ineq(lo, hi, 'x'),
        ineq(lo, hi, 'y', true),
      ],
      () => ineq(lo, hi + nz(-2, 2), 'y'),
    );
    const iLo = ys.indexOf(lo),
      iHi = ys.indexOf(hi);
    reveal = [
      Gseg(0, lo, 0, hi, 'band'),
      Gseg(xs[iLo], lo, 0, lo, 'guide'),
      Gseg(xs[iHi], hi, 0, hi, 'guide'),
    ];
    explain = `The range is every <b>y-value</b> the graph reaches. The lowest point is at ${V('y')} = ${sn(lo)} and the highest is at ${V('y')} = ${sn(hi)}. Look at the whole graph, not just the endpoints: ${ineq(lo, hi, 'y')}.`;
  }
  return {
    skill: 'Domain & range',
    prompt: `What is the <b>${ask}</b> of the function graphed here?`,
    vis: { type: 'graph', win: [-7, 7, -7, 7], items, reveal },
    ...m,
    explain,
  };
}
function c_intercepts() {
  let r1, r2, a, yint;
  do {
    r1 = R(-5, 4);
    r2 = R(r1 + 1, Math.min(6, r1 + 6));
    a = pick([1, -1]);
    yint = a * r1 * r2;
  } while (Math.abs(yint) > 9);
  const f = (x) => a * (x - r1) * (x - r2);
  const h = (r1 + r2) / 2,
    vy = f(h);
  const items = [Gfn(f)];
  const ask = pick(['x', 'y']);
  let m, reveal, explain, prompt;
  const two = (p, q) => `${p} and ${q}`;
  if (ask === 'x') {
    prompt = `Where does this function cross the <b>x-axis</b>? (Its x-intercepts.)`;
    const s1 = Math.min(-r1, -r2),
      s2 = Math.max(-r1, -r2);
    m = mk(
      two(ptH(r1, 0), ptH(r2, 0)),
      [two(ptH(0, r1), ptH(0, r2)), two(ptH(s1, 0), ptH(s2, 0)), ptH(0, yint)],
      () => two(ptH(r1 + nz(-2, 2), 0), ptH(r2, 0)),
    );
    reveal = [
      Gpt(r1, 0, ptH(r1, 0), 'pdot', { anchor: 'end', dx: -6, dy: a > 0 ? -10 : 20 }),
      Gpt(r2, 0, ptH(r2, 0), 'pdot', { anchor: 'start', dx: 6, dy: a > 0 ? -10 : 20 }),
    ];
    explain = `An x-intercept is where the graph crosses the x-axis, so ${V('y')} = 0 there. This parabola crosses at ${V('x')} = ${sn(r1)} and ${V('x')} = ${sn(r2)}, giving the points ${ptH(r1, 0)} and ${ptH(r2, 0)}.`;
  } else {
    prompt = `What is the <b>y-intercept</b> of this function?`;
    m = mk(
      ptH(0, yint),
      [ptH(yint, 0), isInt(vy) && vy !== yint ? ptH(0, vy) : null, ptH(r1, 0), ptH(0, -yint)],
      () => ptH(0, yint + nz(-3, 3)),
    );
    reveal = [Gpt(0, yint, ptH(0, yint))];
    explain = `The y-intercept is where the graph crosses the y-axis, where ${V('x')} = 0. Here it crosses at ${V('y')} = ${sn(yint)}, so the point is ${ptH(0, yint)}. Don't mix it up with the x-intercepts or the vertex.`;
  }
  return {
    skill: 'Intercepts',
    prompt,
    vis: { type: 'graph', win: [-7, 7, -10, 10], items, reveal },
    ...m,
    explain,
  };
}
function vertexParabola() {
  let a, h, k;
  do {
    a = pick([1, -1, 2, -2, 0.5, -0.5]);
    h = R(-4, 4);
    k = R(-5, 5);
  } while (k === h || (h === 0 && k === 0));
  return { a, h, k, f: (x) => a * (x - h) ** 2 + k };
}
function c_maxmin() {
  const { a, h, k, f } = vertexParabola();
  const up = a > 0;
  const T = up ? 'Minimum' : 'Maximum',
    O = up ? 'Maximum' : 'Minimum';
  const m = mk(
    `${T} value of ${sn(k)}`,
    [`${O} value of ${sn(k)}`, `${T} value of ${sn(h)}`, `${O} value of ${sn(h)}`],
    () => `${T} value of ${sn(k + nz(-2, 2))}`,
  );
  return {
    skill: 'Maximum & minimum',
    prompt: `Which statement about this function is true?`,
    vis: {
      type: 'graph',
      win: [-7, 7, -8, 8],
      items: [Gfn(f)],
      reveal: [
        Gseg(0, k, h, k, 'guide'),
        Gpt(h, k, `vertex ${ptH(h, k)}`, 'pdot', { dy: up ? 22 : -12 }),
      ],
    },
    ...m,
    explain: `The parabola opens ${up ? 'up' : 'down'}, so its vertex ${ptH(h, k)} is the ${up ? 'lowest' : 'highest'} point. The ${T.toLowerCase()} value is the <b>y-coordinate</b> of the vertex: ${sn(k)}. The x-coordinate (${sn(h)}) only tells you where it happens.`,
  };
}
function c_incdec() {
  const { a, h, k, f } = vertexParabola();
  const ask = pick(['increasing', 'decreasing']);
  const rightSide = (ask === 'increasing') === a > 0;
  const gt = (v) => `${V('x')} &gt; ${sn(v)}`,
    lt = (v) => `${V('x')} &lt; ${sn(v)}`;
  const m = mk(rightSide ? gt(h) : lt(h), [rightSide ? lt(h) : gt(h), gt(k), lt(k)], () =>
    gt(h + nz(-2, 2)),
  );
  return {
    skill: 'Increasing & decreasing',
    prompt: `On which interval is this function <b>${ask}</b>?`,
    vis: {
      type: 'graph',
      win: [-7, 7, -8, 8],
      items: [Gfn(f)],
      reveal: [
        rightSide ? Gfn(f, 'hl', h, 7) : Gfn(f, 'hl', -7, h),
        Gseg(h, -8, h, 8, 'guide'),
        Gpt(h, k, `vertex ${ptH(h, k)}`, 'pdot', { dy: a > 0 ? 22 : -12 }),
      ],
    },
    ...m,
    explain: `Read the graph from left to right, like reading a sentence. It goes ${a > 0 ? 'down' : 'up'} until the vertex at ${V('x')} = ${sn(h)}, then goes ${a > 0 ? 'up' : 'down'}. So it is ${ask} for ${rightSide ? gt(h) : lt(h)}. Intervals are written with <b>x-values</b>, so the vertex's y-value (${sn(k)}) is not used.`,
  };
}
function c_vlt() {
  const shapes = [
    () => {
      const m = pick([1, 2, -1, -2, 0.5]),
        b = R(-3, 3),
        f = (x) => m * x + b;
      return { fn: true, f, items: [Gfn(f)] };
    },
    () => {
      const h = R(-2, 2),
        k = R(-4, 0),
        f = (x) => 0.5 * (x - h) ** 2 + k;
      return { fn: true, f, items: [Gfn(f)] };
    },
    () => {
      const f = (x) => x ** 3 / 6 - x;
      return { fn: true, f, items: [Gfn(f)] };
    },
    () => {
      const h = R(-2, 2),
        k = R(-3, 1),
        f = (x) => Math.abs(x - h) + k;
      return { fn: true, f, items: [Gfn(f)] };
    },
    () => {
      const c = R(-5, -1);
      return {
        fn: false,
        items: [
          Gpar(
            (t) => (t * t) / 2 + c,
            (t) => t,
            -4.6,
            4.6,
          ),
        ],
        test: c + 2,
        hits: [
          [c + 2, 2],
          [c + 2, -2],
        ],
      };
    },
    () => {
      const h = R(-1, 1),
        k = R(-1, 1),
        r = R(3, 4);
      return {
        fn: false,
        items: [
          Gpar(
            (t) => h + r * Math.cos(t),
            (t) => k + r * Math.sin(t),
            0,
            2 * Math.PI,
          ),
        ],
        test: h,
        hits: [
          [h, k + r],
          [h, k - r],
        ],
      };
    },
    () => {
      const f = (t) => t ** 3 / 4 - t;
      return {
        fn: false,
        items: [Gpar(f, (t) => t, -3.4, 3.4)],
        test: 0,
        hits: [
          [0, -2],
          [0, 0],
          [0, 2],
        ],
      };
    },
    () => {
      const c = pick([-3, -2, 2, 3]);
      return {
        fn: false,
        items: [Gseg(c, -8, c, 8)],
        test: c,
        hits: [
          [c, -3],
          [c, 1],
          [c, 4],
        ],
      };
    },
  ];
  const s = pick(shapes)();
  const A = 'Yes. Every vertical line crosses it at most once.',
    B = 'No. Some vertical line crosses it more than once.',
    C = 'Yes. Every horizontal line crosses it at most once.',
    D = 'No. Some horizontal line crosses it more than once.';
  const m = mk(s.fn ? A : B, [s.fn ? B : A, C, D], () => A);
  let reveal = [],
    explain;
  if (s.fn) {
    for (const x of [-4, 1, 4]) {
      const y = s.f(x);
      reveal.push(Gseg(x, -7, x, 7, 'guide'));
      if (Math.abs(y) <= 7) reveal.push(Gpt(x, y, null));
    }
    explain = `Slide a vertical line across the graph. It never touches the graph in more than one place, so each x-value has exactly one y-value. That makes it a function. The horizontal line test checks something different (whether a function is one-to-one).`;
  } else {
    reveal.push(Gseg(s.test, -7, s.test, 7, 'guide'));
    s.hits.forEach(([x, y]) => reveal.push(Gpt(x, y, null)));
    explain = `The vertical line ${V('x')} = ${sn(s.test)} touches the graph at ${s.hits.length === 2 ? 'two points' : 'more than one point'}, for example ${ptH(...s.hits[0])} and ${ptH(...s.hits[1])}. One input with two outputs breaks the rule, so this is <b>not</b> a function.`;
  }
  return {
    skill: 'Vertical line test',
    prompt: `Does this graph represent a <b>function</b>?`,
    vis: { type: 'graph', win: [-7, 7, -7, 7], items: s.items, reveal },
    ...m,
    explain,
  };
}
function c_relations() {
  const make = (isFn) => {
    const xs = shuffle([-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6]).slice(0, 4);
    const ys = xs.map(() => R(-5, 9));
    if (isFn && Math.random() < 0.5) ys[1] = ys[0];
    const pairs = xs.map((x, i) => [x, ys[i]]);
    let badX = null;
    if (!isFn) {
      const i = R(1, 3);
      pairs[i][0] = pairs[0][0];
      while (pairs[i][1] === pairs[0][1]) pairs[i][1] = R(-5, 9);
      badX = pairs[0][0];
    }
    return { pairs: shuffle(pairs), badX };
  };
  const str = (r) => `{${r.pairs.map(([x, y]) => ptH(x, y)).join(', ')}}`;
  const ask = pick(['is', 'not']);
  const right = make(ask === 'is'),
    wrong = [make(ask !== 'is'), make(ask !== 'is'), make(ask !== 'is')];
  const m = mk(str(right), wrong.map(str), () => str(make(ask !== 'is')));
  const showRel = ask === 'is' ? wrong[0] : right;
  const dupPairs = showRel.pairs.filter((p) => p[0] === showRel.badX);
  return {
    skill: 'Relations',
    prompt:
      ask === 'is'
        ? `Which relation is a <b>function</b>?`
        : `Which relation is <b>not</b> a function?`,
    vis: {
      type: 'card',
      title: 'Remember',
      big: `one input → one output`,
      body: 'A relation is a function when each x-value is paired with exactly one y-value. Check the x-values for repeats.',
    },
    rvis: {
      type: 'mapping',
      pairs: showRel.pairs,
      bad: showRel.badX,
      note: `In ${str(showRel)}, the input ${sn(showRel.badX)} has two outputs, so it is not a function.`,
    },
    ...m,
    explain: `Look for an x-value that repeats with different y-values. In ${str(showRel)}, ${V('x')} = ${sn(showRel.badX)} goes to both ${sn(dupPairs[0][1])} and ${sn(dupPairs[1][1])}. ${ask === 'is' ? 'Each of the other wrong choices has the same kind of repeat. ' : ''}Repeating a <b>y</b>-value is fine; repeating an <b>x</b>-value with a new output is not.`,
  };
}

/* ============ LINEAR ============ */
function slopeTri(x1, y1, run, rise, o = {}) {
  const x2 = x1 + run,
    y2 = y1 + rise;
  return [
    Gseg(x1, y1, x2, y1, 'tri'),
    Gseg(x2, y1, x2, y2, 'tri'),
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
function l_slopeGraph() {
  const run = R(1, 4),
    rise = nz(-5, 5),
    x1 = R(-5, 4 - run),
    y1 = rise > 0 ? R(-5, 5 - rise) : R(-5 - rise, 5);
  const f = (x) => y1 + (rise / run) * (x - x1);
  const m = mk(
    fracH(rise, run),
    [fracH(run, rise), fracH(-rise, run), run !== 1 ? sn(rise) : sn(rise + 1)],
    () => fracH(rise + nz(-2, 2), run),
  );
  return {
    skill: 'Slope from a graph',
    prompt: `What is the <b>slope</b> of this line?`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn(f), Gpt(x1, y1, null, 'dot'), Gpt(x1 + run, y1 + rise, null, 'dot')],
      reveal: slopeTri(x1, y1, run, rise),
    },
    ...m,
    explain: `Slope = rise ÷ run. From ${ptH(x1, y1)} to ${ptH(x1 + run, y1 + rise)}, move right ${run} and ${rise > 0 ? 'up' : 'down'} ${Math.abs(rise)}. So the slope is ${fracH(rise, run)}. ${rise < 0 ? 'The line falls from left to right, so the slope is negative.' : 'The line rises from left to right, so the slope is positive.'}`,
  };
}
const SLOPES = [
  [1, 1],
  [2, 1],
  [3, 1],
  [-1, 1],
  [-2, 1],
  [-3, 1],
  [1, 2],
  [-1, 2],
  [3, 2],
  [-3, 2],
  [1, 3],
  [-2, 3],
];
function l_yintGraph() {
  const [n, d] = pick(SLOPES),
    b = nz(-5, 5);
  const f = (x) => (n / d) * x + b;
  const m = mk(sn(b), [sn(-b), fracH(-b * d, n), fracH(n, d)], () => sn(b + nz(-3, 3)));
  return {
    skill: 'y-intercept',
    prompt: `What is the <b>y-intercept</b> of this line?`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn(f)],
      reveal: [
        Gpt(0, b, ptH(0, b), 'pdot', {
          anchor: n / d > 0 ? 'end' : 'start',
          dx: n / d > 0 ? -9 : 9,
        }),
      ],
    },
    ...m,
    explain: `The y-intercept is where the line crosses the y-axis, where ${V('x')} = 0. This line crosses at ${V('y')} = ${sn(b)}. The value ${fracH(-b * d, n)} is where it crosses the x-axis, and ${fracH(n, d)} is its slope.`,
  };
}
function l_eqGraph() {
  const [n, d] = pick(SLOPES.filter((s) => Math.abs(s[0]) <= 3 && s[1] <= 2)),
    b = nz(-4, 4);
  const f = (x) => (n / d) * x + b;
  const m = mk(
    yEq(n, d, b),
    [d === 1 ? yEq(b, 1, n) : null, yEq(-n, d, b), yEq(n, d, -b), yEq(d, n, b)],
    () => yEq(n, d, b + nz(-2, 2)),
  );
  return {
    skill: 'Equation from a graph',
    prompt: `Which equation matches this line?`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn(f)],
      reveal: [Gpt(0, b, ptH(0, b), 'pdot', { anchor: 'end', dx: -9 }), ...slopeTri(0, b, d, n)],
    },
    ...m,
    explain: `Use slope-intercept form, ${V('y')} = ${V('m')}${V('x')} + ${V('b')}. The line crosses the y-axis at ${sn(b)}, so ${V('b')} = ${sn(b)}. From there it goes right ${d} and ${n > 0 ? 'up' : 'down'} ${Math.abs(n)}, so ${V('m')} = ${fracH(n, d)}. Together: ${yEq(n, d, b)}.`,
  };
}
function l_slope2pts() {
  let x1, y1, x2, y2;
  do {
    x1 = R(-8, 8);
    x2 = R(-8, 8);
    y1 = R(-8, 8);
    y2 = R(-8, 8);
  } while (x1 === x2 || Math.abs(x2 - x1) > 9 || Math.abs(y2 - y1) > 12);
  const dy = y2 - y1,
    dx = x2 - x1;
  const m = mk(
    fracH(dy, dx),
    [
      dy !== 0 ? fracH(dx, dy) : null,
      fracH(-dy, dx),
      x1 + x2 !== 0 ? fracH(y1 + y2, x1 + x2) : null,
    ],
    () => fracH(dy + nz(-3, 3), dx),
  );
  const f = (x) => y1 + (dy / dx) * (x - x1);
  const lx = Math.min(x1, x2),
    ly = lx === x1 ? y1 : y2;
  return {
    skill: 'Slope from two points',
    prompt: `What is the <b>slope</b> of the line through ${ptH(x1, y1)} and ${ptH(x2, y2)}?`,
    vis: {
      type: 'card',
      title: 'Slope formula',
      big: `${V('m')} = ${frHTML(`${V('y')}<sub>2</sub> − ${V('y')}<sub>1</sub>`, `${V('x')}<sub>2</sub> − ${V('x')}<sub>1</sub>`)}`,
      body: 'Subtract the y-values, subtract the x-values in the same order, then divide.',
    },
    rvis: {
      type: 'graph',
      win: [-10, 10, -10, 10],
      items: [Gfn(f), Gpt(x1, y1, ptH(x1, y1), 'dot'), Gpt(x2, y2, ptH(x2, y2), 'dot')],
      reveal: slopeTri(lx, ly, Math.abs(dx), lx === x1 ? dy : -dy),
    },
    ...m,
    explain: `${V('m')} = ${frHTML(`${sn(y2)} − ${par(y1)}`, `${sn(x2)} − ${par(x1)}`)} = ${frHTML(sn(dy), sn(dx))} = ${fracH(dy, dx)}. Keep the same order on top and bottom, and watch the signs when subtracting negatives.`,
  };
}
function l_table() {
  const step = pick([1, 1, 2]),
    x0 = R(-3, 1),
    mm = nz(-4, 4),
    b = R(-6, 6);
  const xs = [0, 1, 2, 3, 4].map((i) => x0 + i * step),
    ys = xs.map((x) => mm * x + b);
  const m = mk(sn(mm), [step !== 1 ? sn(mm * step) : sn(b), sn(-mm), fracH(1, mm)], () =>
    sn(mm + nz(-3, 3)),
  );
  return {
    skill: 'Rate of change from a table',
    prompt: `The table shows a linear function. What is its <b>rate of change</b> (slope)?`,
    vis: {
      type: 'table',
      head: [V('x'), V('y')],
      xs,
      ys,
      hl: [0, 1],
      note: 'Compare how y changes with how x changes.',
      revNote: `From ${V('x')} = ${sn(xs[0])} to ${sn(xs[1])}, ${V('y')} changes by ${sn(mm * step)}. Rate = ${sn(mm * step)} ÷ ${step} = ${sn(mm)}.`,
    },
    ...m,
    explain: `Rate of change = (change in ${V('y')}) ÷ (change in ${V('x')}). Each step, ${V('x')} goes up by ${step} and ${V('y')} changes by ${sn(mm * step)}, so the rate is ${frHTML(sn(mm * step), step)} = ${sn(mm)}.${step !== 1 ? ' Remember to divide by the change in x, which is not 1 here.' : ''}`,
  };
}
const WORD = [
  {
    f: 'C',
    v: 'm',
    B: () => R(2, 6),
    M: () => R(1, 4),
    s: (B, M) => `A taxi ride costs $${B} to start, plus $${M} for each mile.`,
    q: (n) => `How much does a ${n}-mile ride cost?`,
    fmt: (v) => `$${v}`,
    xT: 'miles',
    yT: 'cost ($)',
    u: 'mile',
    n: () => R(3, 9),
    rm: (M) => `The cost goes up $${M} for each mile.`,
    sm: (B) => `The ride costs $${B} before you travel any distance.`,
  },
  {
    f: 'C',
    v: 'h',
    B: () => 5 * R(8, 16),
    M: () => 5 * R(5, 12),
    s: (B, M) => `A plumber charges a $${B} visit fee, plus $${M} per hour of work.`,
    q: (n) => `How much does a ${n}-hour job cost?`,
    fmt: (v) => `$${v}`,
    xT: 'hours',
    yT: 'cost ($)',
    u: 'hour',
    n: () => R(2, 6),
    rm: (M) => `The cost goes up $${M} for each hour of work.`,
    sm: (B) => `The visit costs $${B} before any work is done.`,
  },
  {
    f: 'C',
    v: 'n',
    B: () => 5 * R(4, 10),
    M: () => 5 * R(3, 8),
    s: (B, M) => `A gym charges a $${B} sign-up fee, plus $${M} per month.`,
    q: (n) => `What is the total cost for ${n} months?`,
    fmt: (v) => `$${v}`,
    xT: 'months',
    yT: 'total cost ($)',
    u: 'month',
    n: () => R(3, 12),
    rm: (M) => `The total cost goes up $${M} each month.`,
    sm: (B) => `It costs $${B} to sign up.`,
  },
  {
    f: 'h',
    v: 't',
    dec: true,
    B: () => R(18, 30),
    M: () => R(1, 3),
    s: (B, M) => `A candle is ${B} cm tall and burns down ${M} cm each hour.`,
    q: (n) => `How tall is the candle after ${n} hours?`,
    fmt: (v) => `${v} cm`,
    xT: 'hours',
    yT: 'height (cm)',
    u: 'hour',
    n: null,
    rm: (M) => `The candle gets ${M} cm shorter each hour.`,
    sm: (B) => `The candle starts out ${B} cm tall.`,
  },
  {
    f: 'W',
    v: 't',
    dec: true,
    B: () => 50 * R(4, 10),
    M: () => 5 * R(4, 10),
    s: (B, M) => `A water tank holds ${B} liters and drains ${M} liters per minute.`,
    q: (n) => `How much water is left after ${n} minutes?`,
    fmt: (v) => `${v} L`,
    xT: 'minutes',
    yT: 'water (L)',
    u: 'minute',
    n: null,
    rm: (M) => `The tank loses ${M} liters each minute.`,
    sm: (B) => `The tank starts with ${B} liters.`,
  },
];
function l_word() {
  const c = pick(WORD);
  let B, M;
  do {
    B = c.B();
    M = c.M();
  } while (B === M);
  const ask = pick(['model', 'eval', 'meaning']);
  const v = V(c.v),
    lhs = fx(c.f, c.v);
  const n = c.n ? c.n() : R(2, Math.min(8, Math.floor(B / M) - 1));
  const val = c.dec ? B - M * n : B + M * n;
  const xmax = c.dec ? niceCeil(B / M) : 10,
    ymax = niceCeil(c.dec ? B : B + M * 10);
  const f = (x) => (c.dec ? B - M * x : B + M * x);
  const reveal = [
    Gpt(0, B, `start ${c.fmt(B)}`, 'pdot', { anchor: 'start', dx: 10, dy: c.dec ? 18 : -10 }),
  ];
  const rule = c.dec ? `${B} − ${M}${v}` : `${M}${v} + ${B}`;
  let m, prompt, explain;
  if (ask === 'model') {
    prompt = `${c.s(B, M)} Which function models this situation?`;
    const E = (s) => `${lhs} = ${s}`;
    m = c.dec
      ? mk(
          E(`${B} − ${M}${v}`),
          [E(`${B} + ${M}${v}`), E(`${M}${v} − ${B}`), E(`${B}${v} − ${M}`)],
          () => E(`${B + nz(-3, 3)} − ${M}${v}`),
        )
      : mk(
          E(`${M}${v} + ${B}`),
          [E(`${B}${v} + ${M}`), E(`${M}${v} − ${B}`), E(`${M + B}${v}`)],
          () => E(`${M}${v} + ${B + nz(1, 4)}`),
        );
    explain = `The starting amount, ${c.fmt(B)}, is the value when ${v} = 0, so it is the <b>y-intercept</b>. The amount that changes each ${c.u}, ${c.fmt(M)}, is the <b>slope</b>${c.dec ? ', and it is negative because the amount goes down' : ''}. So ${lhs} = ${rule}.`;
  } else if (ask === 'eval') {
    prompt = `${c.s(B, M)} ${c.q(n)}`;
    m = c.dec
      ? mk(c.fmt(val), [c.fmt(B + M * n), c.fmt(M * n), c.fmt(B - M)], () =>
          c.fmt(val + M * nz(-2, 2)),
        )
      : mk(c.fmt(val), [c.fmt((B + M) * n), c.fmt(M * n), c.fmt(B * n + M)], () =>
          c.fmt(val + M * nz(-2, 2)),
        );
    reveal.push(
      Gseg(n, 0, n, val, 'guide'),
      Gseg(0, val, n, val, 'guide'),
      Gpt(n, val, `(${n}, ${val})`, 'pdot', { dy: c.dec ? -10 : 20, anchor: 'start' }),
    );
    explain = `Write the rule first: ${lhs} = ${rule}. Then substitute ${v} = ${n}: ${F(c.f, n)} = ${c.dec ? `${B} − ${M}(${n})` : `${M}(${n}) + ${B}`} = ${c.fmt(val)}.`;
  } else {
    const part = pick(['slope', 'y-intercept']);
    prompt = `${c.s(B, M)} The graph shows this situation. What does the <b>${part}</b> of the graph represent?`;
    const right = part === 'slope' ? c.rm(M) : c.sm(B),
      wrongs = part === 'slope' ? [c.sm(B), c.rm(B), c.sm(M)] : [c.rm(M), c.sm(M), c.rm(B)];
    m = mk(right, wrongs, () => (part === 'slope' ? c.rm(M + nz(1, 5)) : c.sm(B + nz(1, 5))));
    explain =
      part === 'slope'
        ? `The slope is the rate of change: how much the amount changes for each ${c.u}. ${c.rm(M)}${c.dec ? ' The slope is negative because the amount goes down.' : ''}`
        : `The y-intercept is the value when ${v} = 0, the starting amount. ${c.sm(B)}`;
  }
  return {
    skill: 'Linear word problem',
    prompt,
    vis: {
      type: 'graph',
      win: [0, xmax, 0, ymax],
      xTitle: c.xT,
      yTitle: c.yT,
      items: [Gfn(f, 'curve', 0, xmax)],
      reveal,
    },
    ...m,
    explain,
  };
}
function l_parallel() {
  const [n, d] = pick([
    [1, 1],
    [2, 1],
    [3, 1],
    [-1, 1],
    [-2, 1],
    [1, 2],
    [-1, 2],
    [2, 3],
    [-3, 2],
    [1, 3],
  ]);
  const b1 = R(-3, 3);
  let b2;
  do {
    b2 = R(-4, 4);
  } while (b2 === b1);
  const kind = pick(['parallel', 'perpendicular']);
  const [tn, td] = kind === 'parallel' ? [n, d] : [-d, n];
  const cand =
    kind === 'parallel'
      ? [yEq(-n, d, b2), yEq(d, n, b2), yEq(-d, n, b2)]
      : [yEq(n, d, b2), yEq(d, n, b2), yEq(-n, d, b2)];
  const m = mk(yEq(tn, td, b2), cand, () => yEq(tn + nz(-2, 2), td, b2));
  return {
    skill: kind === 'parallel' ? 'Parallel lines' : 'Perpendicular lines',
    prompt: `Which line is <b>${kind}</b> to ${yEq(n, d, b1)}?`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn((x) => (n / d) * x + b1)],
      reveal: [Gfn((x) => (tn / td) * x + b2, 'curve2')],
    },
    ...m,
    explain:
      kind === 'parallel'
        ? `Parallel lines never meet, so they have the <b>same slope</b>. The given slope is ${fracH(n, d)}, so look for a slope of ${fracH(n, d)} with a different y-intercept: ${yEq(tn, td, b2)}.`
        : `Perpendicular lines meet at a right angle. Their slopes are <b>negative reciprocals</b>: flip the fraction and change the sign. The given slope is ${fracH(n, d)}, so the perpendicular slope is ${fracH(tn, td)}. Check: ${fracH(n, d)} × ${fracH(tn, td)} = −1.`,
  };
}

/* ============ NOTATION ============ */
function n_eval() {
  let cs, k;
  if (Math.random() < 0.5) {
    cs = [nz(-5, 5), R(-9, 9)];
    k = nz(-5, 5);
  } else {
    cs = [pick([1, 1, 2, -1]), R(-5, 5), R(-6, 6)];
    k = pick([R(-4, -1), R(1, 4)]);
  }
  const quad = cs.length === 3,
    val = evalP(cs, k);
  const wrong1 = k !== 0 ? sn(evalP(cs, -k)) : null;
  const wrong2 = quad
    ? k < 0
      ? sn(-cs[0] * k * k + cs[1] * k + cs[2])
      : sn(2 * cs[0] * k + cs[1] * k + cs[2])
    : sn(cs[0] * k - cs[1]);
  const m = mk(sn(val), [wrong1, wrong2, sn(val + pick([-2, 2]))], () => sn(val + nz(-6, 6)));
  const def = `${fx()} = ${poly(cs)}`;
  return {
    skill: 'Evaluate f(a)',
    prompt: `If ${def}, what is ${F('f', sn(k))}?`,
    vis: {
      type: 'machine',
      inp: sn(k),
      out: '?',
      revOut: sn(val),
      rule: def,
      inLabel: `input ${V('x')}`,
      outLabel: `output ${fx()}`,
    },
    ...m,
    explain: `${F('f', sn(k))} means "put ${sn(k)} in for every ${V('x')}." ${F('f', sn(k))} = ${polySub(cs, k)} = ${sn(val)}.${quad && k < 0 ? ` Careful: (${sn(k)})<sup>2</sup> = ${k * k}, which is positive.` : ''}`,
  };
}
function n_readGraph() {
  let f,
    items,
    a,
    v,
    win = [-7, 7, -7, 7];
  if (Math.random() < 0.5) {
    const xs = [
      -6,
      ...shuffle([-4, -3, -2, -1, 0, 1, 2, 3, 4])
        .slice(0, 3)
        .sort((p, q) => p - q),
      6,
    ];
    let ys;
    do {
      ys = xs.map(() => R(-5, 5));
    } while (ys.some((y, i) => i && y === ys[i - 1]));
    f = (x) => {
      for (let i = 1; i < xs.length; i++)
        if (x <= xs[i])
          return ys[i - 1] + ((ys[i] - ys[i - 1]) * (x - xs[i - 1])) / (xs[i] - xs[i - 1]);
      return ys.at(-1);
    };
    items = [];
    for (let i = 1; i < xs.length; i++) items.push(Gseg(xs[i - 1], ys[i - 1], xs[i], ys[i]));
    items.push(Gpt(-6, ys[0], null, 'dot'), Gpt(6, ys.at(-1), null, 'dot'));
    do {
      a = pick(xs.slice(1, -1));
    } while (false);
    v = f(a);
  } else {
    const s = pick([1, -1]),
      h = R(-2, 2),
      k = s > 0 ? R(-5, 0) : R(0, 5);
    f = (x) => s * (x - h) ** 2 + k;
    items = [Gfn(f)];
    a = h + nz(-2, 2);
    v = f(a);
  }
  const near = [a + 1, a - 1].map((x) => f(x)).filter((y) => isInt(y) && y !== v);
  const m = mk(sn(v), [sn(a), sn(-v), near.length ? sn(near[0]) : null], () => sn(v + nz(-3, 3)));
  return {
    skill: 'Read f(a) from a graph',
    prompt: `The graph shows ${V('y')} = ${fx()}. What is ${F('f', sn(a))}?`,
    vis: {
      type: 'graph',
      win,
      items,
      reveal: [Gseg(a, 0, a, v, 'guide'), Gseg(a, v, 0, v, 'guide'), Gpt(a, v, ptH(a, v))],
    },
    ...m,
    explain: `${F('f', sn(a))} is the <b>output</b> when the input is ${sn(a)}. Start at ${V('x')} = ${sn(a)} on the x-axis, go ${v >= 0 ? 'up' : 'down'} to the graph, then read across to the y-axis: ${sn(v)}.`,
  };
}
function n_solveGraph() {
  const [n, d] = pick([
    [1, 1],
    [2, 1],
    [-1, 1],
    [-2, 1],
    [1, 2],
    [-1, 2],
  ]);
  let x0, k;
  do {
    x0 = R(-4, 4);
    k = R(-5, 5);
  } while (k === x0 || k === 0);
  const f = (x) => k + (n / d) * (x - x0);
  const fk = f(k);
  const m = mk(sn(x0), [isInt(fk) && Math.abs(fk) <= 20 ? sn(fk) : null, sn(k), sn(-x0)], () =>
    sn(x0 + nz(-3, 3)),
  );
  return {
    skill: 'Solve f(x) = k from a graph',
    prompt: `The graph shows ${V('y')} = ${fx()}. For what value of ${V('x')} is ${fx()} = ${sn(k)}?`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn(f)],
      reveal: [Gseg(-7, k, 7, k, 'guide'), Gseg(x0, k, x0, 0, 'guide'), Gpt(x0, k, ptH(x0, k))],
    },
    ...m,
    explain: `${fx()} = ${sn(k)} gives you the <b>output</b> and asks for the input. Find ${V('y')} = ${sn(k)} on the y-axis, move across to the graph, then read down to the x-axis: ${V('x')} = ${sn(x0)}.${isInt(fk) ? ` (That is different from ${F('f', sn(k))}, which equals ${sn(fk)}.)` : ''}`,
  };
}
function n_solveAlg() {
  const mm = nz(-6, 6),
    b = nz(-9, 9),
    x0 = R(-6, 6),
    K = mm * x0 + b;
  const alt = (K + b) / mm;
  const m = mk(sn(x0), [sn(mm * K + b), isInt(alt) && alt !== x0 ? sn(alt) : sn(-x0), sn(K)], () =>
    sn(x0 + nz(-3, 3)),
  );
  const def = `${fx()} = ${poly([mm, b])}`;
  return {
    skill: 'Solve f(x) = k',
    prompt: `If ${def} and ${fx()} = ${sn(K)}, what is ${V('x')}?`,
    vis: {
      type: 'machine',
      inp: '?',
      out: sn(K),
      revIn: sn(x0),
      rule: def,
      inLabel: `input ${V('x')}`,
      outLabel: `output ${fx()}`,
      note: 'Work backwards: you know the output and need the input.',
    },
    ...m,
    explain: `Set the rule equal to the output: ${poly([mm, b])} = ${sn(K)}. ${b > 0 ? 'Subtract' : 'Add'} ${Math.abs(b)} on both sides: ${poly([mm, 0])} = ${sn(K - b)}. Divide by ${sn(mm)}: ${V('x')} = ${sn(x0)}. Check: ${F('f', sn(x0))} = ${polySub([mm, b], x0)} = ${sn(K)}.`,
  };
}
function n_table() {
  let xs, ys;
  do {
    xs = shuffle([-3, -2, -1, 0, 1, 2, 3, 4, 5])
      .slice(0, 5)
      .sort((p, q) => p - q);
    ys = xs.map(() => R(-6, 9));
  } while (new Set(ys).size < 5);
  const fT = (x) => {
    const i = xs.indexOf(x);
    return i < 0 ? null : ys[i];
  };
  const ask = pick(['value', 'inverse', 'sum']);
  const head = [V('x'), fx()];
  let m, prompt, explain, hl;
  if (ask === 'value') {
    const i = R(0, 4),
      a = xs[i];
    const j = ys.indexOf(a);
    m = mk(
      sn(ys[i]),
      [j >= 0 && j !== i ? sn(xs[j]) : null, sn(a), sn(ys[(i + 1) % 5]), sn(ys[(i + 4) % 5])],
      () => sn(ys[i] + nz(-3, 3)),
    );
    prompt = `Use the table. What is ${F('f', sn(a))}?`;
    hl = [i];
    explain = `${F('f', sn(a))} is the output in the column where ${V('x')} = ${sn(a)}. Read down from ${sn(a)}: ${F('f', sn(a))} = ${sn(ys[i])}.`;
  } else if (ask === 'inverse') {
    const i = R(0, 4),
      val = ys[i];
    const fv = fT(val);
    m = mk(
      sn(xs[i]),
      [fv != null ? sn(fv) : null, sn(val), sn(xs[(i + 1) % 5]), sn(xs[(i + 4) % 5])],
      () => sn(xs[i] + nz(-3, 3)),
    );
    prompt = `Use the table. If ${fx()} = ${sn(val)}, what is ${V('x')}?`;
    hl = [i];
    explain = `This time you know the <b>output</b>. Find ${sn(val)} in the ${fx()} row, then read up to the ${V('x')} row: ${V('x')} = ${sn(xs[i])}.`;
  } else {
    let i, j;
    do {
      i = R(0, 4);
      j = R(0, 4);
    } while (i === j);
    const a = xs[i],
      b = xs[j],
      sum = ys[i] + ys[j];
    const fs = fT(a + b);
    m = mk(
      sn(sum),
      [fs != null ? sn(fs) : null, sn(a + b), sn(ys[i] - ys[j]), sn(ys[i] * ys[j])],
      () => sn(sum + nz(-4, 4)),
    );
    prompt = `Use the table. What is ${F('f', sn(a))} + ${F('f', sn(b))}?`;
    hl = [i, j];
    explain = `Find each output separately, then add. ${F('f', sn(a))} = ${sn(ys[i])} and ${F('f', sn(b))} = ${sn(ys[j])}, so the sum is ${sn(ys[i])} + ${par(ys[j])} = ${sn(sum)}. This is not the same as ${F('f', `${sn(a)} + ${par(b)}`)}.`;
  }
  return {
    skill: 'Function values in a table',
    prompt,
    vis: { type: 'table', head, xs, ys, hl, note: 'Each x-value has exactly one output.' },
    ...m,
    explain,
  };
}
const INTERP = [
  {
    f: 'h',
    v: 't',
    d: 'is the height of a ball, in meters, <i>t</i> seconds after it is thrown.',
    in: 'time (s)',
    out: 'height (m)',
    B: () => R(5, 30),
    say: (a, b) => `After ${a} seconds, the ball is ${b} meters high.`,
    rate: (a, b) => `The ball rises ${b} meters every ${a} seconds.`,
  },
  {
    f: 'C',
    v: 'n',
    d: 'is the cost, in dollars, of buying <i>n</i> concert tickets.',
    in: 'tickets',
    out: 'cost ($)',
    B: () => R(30, 150),
    say: (a, b) => `Buying ${a} tickets costs $${b}.`,
    rate: (a, b) => `Each ticket costs $${b}.`,
  },
  {
    f: 'T',
    v: 'm',
    d: 'is the temperature of a cup of tea, in °C, <i>m</i> minutes after it is poured.',
    in: 'time (min)',
    out: 'temperature (°C)',
    B: () => R(40, 85),
    say: (a, b) => `After ${a} minutes, the tea is ${b} °C.`,
    rate: (a, b) => `The tea cools by ${b} °C every ${a} minutes.`,
  },
  {
    f: 'P',
    v: 'd',
    d: 'is the number of pages a student has read after <i>d</i> days.',
    in: 'days',
    out: 'pages read',
    B: () => R(20, 120),
    say: (a, b) => `After ${a} days, the student has read ${b} pages.`,
    rate: (a, b) => `The student reads ${b} pages each day.`,
  },
  {
    f: 'D',
    v: 'h',
    d: 'is the distance, in km, a train has traveled after <i>h</i> hours.',
    in: 'time (h)',
    out: 'distance (km)',
    B: () => R(60, 400),
    say: (a, b) => `After ${a} hours, the train has traveled ${b} km.`,
    rate: (a, b) => `The train travels ${b} km every hour.`,
  },
];
function n_interpret() {
  const c = pick(INTERP),
    a = R(2, 6),
    b = c.B();
  const m = mk(c.say(a, b), [c.say(b, a), c.rate(a, b), c.say(a, a * b)], () => c.say(a + 1, b));
  return {
    skill: 'Interpret f(a) = b',
    prompt: `${fx(c.f, c.v)} ${c.d} What does ${F(c.f, a)} = ${b} mean?`,
    vis: {
      type: 'machine',
      inp: String(a),
      out: String(b),
      rule: `<i>${c.f}</i>`,
      inLabel: `input: ${c.in}`,
      outLabel: `output: ${c.out}`,
    },
    ...m,
    explain: `In ${fx(c.f, c.v)}, the number inside the parentheses is the <b>input</b> (${c.in}) and the result is the <b>output</b> (${c.out}). So ${F(c.f, a)} = ${b} pairs the input ${a} with the output ${b}: ${c.say(a, b)} It does not mean multiply, and it does not describe a rate.`,
  };
}
function n_subst() {
  const mm = pick([2, 3, 4, 5, -2, -3, -4]),
    b = nz(-7, 7),
    def = `${fx()} = ${poly([mm, b])}`;
  let m, explain, arg, ans;
  if (Math.random() < 0.6) {
    const c = nz(-4, 4);
    arg = `${V('a')} ${c < 0 ? '−' : '+'} ${Math.abs(c)}`;
    ans = poly([mm, mm * c + b], 'a');
    m = mk(
      ans,
      [poly([mm, c + b], 'a'), poly([mm, mm * c], 'a'), poly([mm, b - mm * c], 'a')],
      () => poly([mm, mm * c + b + nz(-3, 3)], 'a'),
    );
    explain = `Replace ${V('x')} with (${arg}): ${F('f', arg)} = ${sn(mm)}(${arg}) ${b < 0 ? '−' : '+'} ${Math.abs(b)}. Distribute: ${poly([mm, mm * c], 'a')} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${poly([mm, mm * c + b], 'a')}. Multiply ${sn(mm)} by <b>both</b> terms in the parentheses.`;
  } else {
    const k = R(2, 4);
    arg = `${k}${V('a')}`;
    ans = poly([k * mm, b], 'a');
    m = mk(ans, [poly([k * mm, k * b], 'a'), poly([mm + k, b], 'a'), poly([mm, b + k], 'a')], () =>
      poly([k * mm, b + nz(-3, 3)], 'a'),
    );
    explain = `Replace ${V('x')} with ${arg}: ${F('f', arg)} = ${sn(mm)}(${arg}) ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${poly([k * mm, b], 'a')}. Only the input is multiplied by ${k}, so the constant ${sn(b)} stays the same. (${k}·${F('f', V('a'))} would be ${poly([k * mm, k * b], 'a')}.)`;
  }
  return {
    skill: 'Substitute an expression',
    prompt: `If ${def}, what is ${F('f', arg)}?`,
    vis: {
      type: 'machine',
      inp: arg,
      out: '?',
      revOut: ans,
      rule: def,
      inLabel: `input`,
      outLabel: `output`,
      note: 'The input can be an expression. Whatever goes in replaces every x.',
    },
    ...m,
    explain,
  };
}

/* ============ 3.1 Functions ============ */
function s1_pairsDR() {
  const xs = shuffle([-4, -3, -2, -1, 0, 1, 2, 3, 4, 5]).slice(0, R(4, 5));
  const ys = xs.map(() => R(-4, 8));
  if (Math.random() < 0.6) ys[1] = ys[0];
  const pairs = xs.map((x, i) => [x, ys[i]]);
  const ask = pick(['domain', 'range']);
  const mine = ask === 'domain' ? xs : ys,
    other = ask === 'domain' ? ys : xs;
  const drop = () => {
    const u = [...new Set(mine)].sort((p, q) => p - q);
    u.splice(R(0, u.length - 1), 1);
    return setH(u);
  };
  const m = mk(setH(mine), [setH(other), setH([...xs, ...ys]), drop()], () =>
    setH([...mine, R(-6, 9)]),
  );
  const rel = `{${pairs.map(([x, y]) => ptH(x, y)).join(', ')}}`;
  return {
    skill: 'Domain & range of a relation',
    prompt: `What is the <b>${ask}</b> of the relation ${rel}?`,
    vis: {
      type: 'mapping',
      pairs,
      bad: null,
      note: 'Inputs (x-values) are on the left. Outputs (y-values) are on the right.',
    },
    ...m,
    explain: `The ${ask} is the set of all ${ask === 'domain' ? '<b>inputs</b> (x-values)' : '<b>outputs</b> (y-values)'}. List each value once, even if it appears more than once: ${setH(mine)}.`,
  };
}
const VARS = [
  {
    s: 'You earn $12 for every hour you work at a part-time job.',
    ind: 'hours worked',
    dep: 'money earned',
  },
  {
    s: 'A candle gets shorter the longer it burns.',
    ind: 'time the candle burns',
    dep: 'height of the candle',
  },
  {
    s: 'Each song you download costs $1.29.',
    ind: 'number of songs downloaded',
    dep: 'total cost',
  },
  {
    s: 'The longer you run, the more calories you burn.',
    ind: 'time spent running',
    dep: 'calories burned',
  },
  {
    s: 'A pizza cools down after it comes out of the oven.',
    ind: 'time since it left the oven',
    dep: 'temperature of the pizza',
  },
  {
    s: 'The amount of food needed for a party depends on how many guests come.',
    ind: 'number of guests',
    dep: 'amount of food',
  },
  { s: 'A car uses gas as it is driven.', ind: 'distance driven', dep: 'gas used' },
];
function s1_word_vars() {
  const c = pick(VARS);
  const A = `Independent: ${c.ind}. Dependent: ${c.dep}.`,
    B = `Independent: ${c.dep}. Dependent: ${c.ind}.`;
  const m = mk(A, [B, 'Both variables are independent.', 'Both variables are dependent.'], () => B);
  return {
    skill: 'Independent & dependent variables',
    prompt: `${c.s} Identify the <b>independent</b> and <b>dependent</b> variables.`,
    vis: {
      type: 'card',
      title: 'Ask yourself',
      big: 'Which one depends on the other?',
      body: 'The independent variable is the input. The dependent variable is the output, and its value depends on the input.',
    },
    rvis: {
      type: 'card',
      title: 'input → output',
      big: `${c.ind} → ${c.dep}`,
      body: `The ${c.dep} depends on the ${c.ind}.`,
    },
    ...m,
    explain: `The ${c.dep} depends on the ${c.ind}. So the ${c.ind} is the independent variable (input), and the ${c.dep} is the dependent variable (output).`,
  };
}
function s1_word_domain() {
  const c = pick([
    { item: 'movie tickets', p: [6, 8, 9, 12] },
    { item: 'notebooks', p: [2, 3, 4, 5] },
    { item: 'arcade tokens', p: [2, 3, 5] },
    { item: 'bracelets', p: [4, 5, 6] },
  ]);
  const p = pick(c.p),
    k = R(3, 6),
    P = p * k + R(0, p - 1);
  const list = (n) => `{${[...Array(n + 1).keys()].join(', ')}}`;
  const one = `{${[...Array(k).keys()].map((i) => i + 1).join(', ')}}`;
  const rng = `{${[...Array(k + 1).keys()].map((i) => i * p).join(', ')}}`;
  const m = mk(list(k), [one, `0 ≤ ${V('n')} ≤ ${k}`, rng], () => list(k + 1));
  const pts = [...Array(k + 1).keys()].map((i) => Gpt(i, i * p, null, 'dot'));
  return {
    skill: 'Domain in context',
    prompt: `You have $${P} to spend on ${c.item} that cost $${p} each. The function ${V('C')} = ${p}${V('n')} gives the cost of ${V('n')} ${c.item}. What is the <b>domain</b>?`,
    vis: {
      type: 'card',
      title: 'Think about it',
      big: `$${P} budget · $${p} each`,
      body: 'Can you buy part of one? What is the most you can afford?',
    },
    rvis: {
      type: 'graph',
      win: [0, k + 1, 0, niceCeil(p * (k + 1))],
      gx: 1,
      xTitle: `number of ${c.item}`,
      yTitle: 'cost ($)',
      items: pts,
      reveal: [],
    },
    ...m,
    explain: `You can only buy whole ${c.item}, so ${V('n')} is a whole number. You can afford at most ${k}: ${k} × $${p} = $${k * p}, but ${k + 1} would cost $${(k + 1) * p}, which is more than $${P}. You can also buy 0. So the domain is ${list(k)}. The set ${rng} is the range (the possible costs).`,
  };
}

/* ============ 3.2 Characteristics ============ */
function s2_endBehavior() {
  const t = pick(['line', 'para', 'cubic']),
    s = pick([1, -1]);
  let f, L, Rt;
  if (t === 'line') {
    const m = s * pick([1, 2, 0.5]),
      b = R(-3, 3);
    f = (x) => m * x + b;
    Rt = s;
    L = -s;
  } else if (t === 'para') {
    const h = R(-2, 2),
      k = s > 0 ? R(-5, -1) : R(1, 5);
    f = (x) => s * 0.5 * (x - h) ** 2 + k;
    Rt = s;
    L = s;
  } else {
    f = (x) => s * (x ** 3 / 8 - x);
    Rt = s;
    L = -s;
  }
  const side = pick(['right', 'left']);
  const end = side === 'right' ? Rt : L;
  const lim = `${V('x')} → ${side === 'right' ? '+∞' : '−∞'}`;
  const o = (v) => `As ${lim}, ${fx()} → ${v}`;
  const m = mk(
    o(end > 0 ? '+∞' : '−∞'),
    [o(end > 0 ? '−∞' : '+∞'), o('0'), o(sn(Math.round(f(0))))],
    () => o(sn(R(1, 6))),
  );
  return {
    skill: 'End behavior',
    prompt: `Describe the <b>end behavior</b> of this function as ${V('x')} ${side === 'right' ? 'increases' : 'decreases'} without bound.`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn(f)],
      reveal: [side === 'right' ? Gfn(f, 'hl', 3, 7) : Gfn(f, 'hl', -7, -3)],
    },
    ...m,
    explain: `End behavior is what ${V('y')} does at the far ${side} of the graph. Follow the graph to the ${side}: it keeps going ${end > 0 ? 'up' : 'down'} forever, so ${fx()} → ${end > 0 ? '+∞' : '−∞'}.`,
  };
}
function s2_posneg() {
  const [n, d] = pick([
    [1, 1],
    [2, 1],
    [-1, 1],
    [-2, 1],
    [1, 2],
    [-1, 2],
  ]);
  let r;
  do {
    r = R(-4, 4);
  } while (r % d !== 0);
  const f = (x) => (n / d) * (x - r),
    b = (-n / d) * r;
  const ask = pick(['positive', 'negative']);
  const rightSide = (ask === 'positive') === n > 0;
  const gt = (v) => `${V('x')} &gt; ${sn(v)}`,
    lt = (v) => `${V('x')} &lt; ${sn(v)}`;
  const m = mk(rightSide ? gt(r) : lt(r), [rightSide ? lt(r) : gt(r), gt(b), lt(b)], () =>
    gt(r + nz(-2, 2)),
  );
  return {
    skill: 'Positive & negative intervals',
    prompt: `On which interval is this function <b>${ask}</b> (${fx()} ${ask === 'positive' ? '&gt;' : '&lt;'} 0)?`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn(f)],
      reveal: [rightSide ? Gfn(f, 'hl', r, 7) : Gfn(f, 'hl', -7, r), Gpt(r, 0, ptH(r, 0))],
    },
    ...m,
    explain: `A function is ${ask} where its graph is ${ask === 'positive' ? 'above' : 'below'} the x-axis. This line crosses the x-axis at ${V('x')} = ${sn(r)} and is ${ask === 'positive' ? 'above' : 'below'} it ${rightSide ? 'to the right' : 'to the left'}, so it is ${ask} for ${rightSide ? gt(r) : lt(r)}.`,
  };
}
const FLIGHT = [
  {
    s: 'A soccer ball is kicked straight up from the ground.',
    obj: 'ball',
    land: 'hit the ground',
    lands: 'hits the ground',
  },
  {
    s: 'A water rocket is launched straight up from the ground.',
    obj: 'rocket',
    land: 'land',
    lands: 'lands',
  },
  {
    s: 'A beach ball is tossed straight up from the sand.',
    obj: 'beach ball',
    land: 'land',
    lands: 'lands',
  },
];
function s2_word_flight() {
  const c = pick(FLIGHT),
    T = pick([3, 4, 5]),
    H = 4 * T * T,
    f = (t) => 16 * t * (T - t),
    half = T / 2;
  const ask = pick(['max', 'land', 'inc']);
  let m, prompt, reveal, explain;
  const tl = (a, b) => `${sn(a)} &lt; ${V('t')} &lt; ${sn(b)}`;
  const intro = `${c.s} The graph shows its height ${V('h')}, in feet, after ${V('t')} seconds.`;
  if (ask === 'max') {
    prompt = `${intro} What is the <b>maximum height</b>?`;
    m = mk(
      `${H} feet`,
      [`${half} feet`, `${T} feet`, `${H / 2} feet`],
      () => `${H + 16 * nz(-2, 2)} feet`,
    );
    reveal = [Gseg(0, H, half, H, 'guide'), Gpt(half, H, `(${half}, ${H})`, 'pdot', { dy: -10 })];
    explain = `The maximum is the highest point on the graph. It happens at ${V('t')} = ${half} seconds, and the height there is ${H} feet. The maximum value is the height, not the time.`;
  } else if (ask === 'land') {
    prompt = `${intro} When does the ${c.obj} ${c.land}?`;
    m = mk(
      `after ${T} seconds`,
      [`after ${half} seconds`, `after ${H} seconds`, `after ${2 * T} seconds`],
      () => `after ${T + 1} seconds`,
    );
    reveal = [Gpt(T, 0, `(${T}, 0)`, 'pdot', { anchor: 'end', dx: -8, dy: -10 })];
    explain = `The ${c.obj} ${c.lands} when its height is 0. The graph meets the t-axis again at ${V('t')} = ${T}, so that happens after ${T} seconds. That point is an intercept of the graph.`;
  } else {
    prompt = `${intro} During which time interval is the ${c.obj} going <b>up</b> (height increasing)?`;
    m = mk(tl(0, half), [tl(half, T), tl(0, T), tl(0, H)], () => tl(0, T + 1));
    reveal = [Gfn(f, 'hl', 0, half), Gpt(half, H, `(${half}, ${H})`, 'pdot', { dy: -10 })];
    explain = `Reading left to right, the graph rises from ${V('t')} = 0 to the top at ${V('t')} = ${half}, then falls. So the height increases on ${tl(0, half)}. Intervals use the input (time), not the height.`;
  }
  return {
    skill: 'Key features in context',
    prompt,
    vis: {
      type: 'graph',
      win: [0, T, 0, niceCeil(H * 1.1)],
      gx: 0.5,
      xTitle: 'time (seconds)',
      yTitle: 'height (feet)',
      items: [Gfn(f, 'curve', 0, T)],
      reveal,
    },
    ...m,
    explain,
  };
}

/* ============ 3.3 Linear Functions ============ */
function s3_tableLinear() {
  const lin = Math.random() < 0.5;
  const x0 = R(-2, 1);
  const xs = [0, 1, 2, 3, 4].map((i) => x0 + i);
  let ys,
    mm = 0;
  if (lin) {
    mm = nz(-4, 4);
    const b = R(-5, 5);
    ys = xs.map((x) => mm * x + b);
  } else if (Math.random() < 0.5) {
    const c = R(-4, 3);
    ys = xs.map((x) => x * x + c);
  } else {
    const k = pick([1, 2, 3]);
    ys = xs.map((x, i) => k * 2 ** i);
  }
  const diffs = ys.slice(1).map((y, i) => y - ys[i]);
  const dS = diffs.map((d) => (d >= 0 ? '+' : '') + sn(d)).join(', ');
  const A = `Linear. As ${V('x')} increases by 1, ${V('y')} changes by ${sn(lin ? mm : diffs[0])} every time.`;
  const B = `Nonlinear. The changes in ${V('y')} are not all the same.`;
  const C = `Linear. The ${V('x')}-values go up by 1 each time.`;
  const D = `Nonlinear. The ${V('y')}-values ${ys[4] > ys[0] ? 'increase' : 'decrease'}.`;
  const m = mk(lin ? A : B, [lin ? B : A, C, D], () => C);
  return {
    skill: 'Linear or nonlinear (table)',
    prompt: `Does the table represent a <b>linear</b> or <b>nonlinear</b> function?`,
    vis: {
      type: 'table',
      head: [V('x'), V('y')],
      xs,
      ys,
      hl: [],
      note: 'Look at how y changes each time x goes up by 1.',
      revNote: `Changes in ${V('y')}: ${dS}`,
    },
    ...m,
    explain: lin
      ? `Each time ${V('x')} goes up by 1, ${V('y')} changes by the same amount (${sn(mm)}). A constant rate of change means the function is linear.`
      : `The changes in ${V('y')} are ${dS}. They are not constant, so the function is nonlinear. Equal steps in ${V('x')} are not enough; the changes in ${V('y')} must also be equal.`,
  };
}
function s3_eqLinear() {
  const L = [
    () => yEq(nz(-5, 5), 1, R(-6, 6)),
    () => stdH(R(1, 5), nz(-5, 5), R(1, 12)),
    () => `${V('y')} = ${R(2, 9)}`,
    () => yEq(1, R(2, 4), R(-5, 5)),
  ];
  const N = [
    () => `${V('y')} = ${V('x')}<sup>2</sup> + ${R(1, 6)}`,
    () => `${V('y')} = ${frHTML(R(2, 9), V('x'))}`,
    () => `${V('y')} = ${R(2, 5)}<sup>${V('x')}</sup>`,
    () => `${V('y')} = √${V('x')} + ${R(1, 6)}`,
    () => `${V('x')}${V('y')} = ${R(2, 12)}`,
    () => `${V('y')} = ${V('x')}<sup>3</sup> − ${R(1, 6)}`,
  ];
  const ask = pick(['is', 'not']);
  const Ls = shuffle(L.slice()).map((g) => g()),
    Ns = shuffle(N.slice()).map((g) => g());
  const correct = ask === 'is' ? Ls[0] : Ns[0],
    ds = ask === 'is' ? Ns.slice(0, 3) : Ls.slice(0, 3);
  const m = mk(correct, ds, () => (ask === 'is' ? Ns[4] : yEq(nz(-6, 6), 1, R(-9, 9))));
  return {
    skill: 'Linear equations',
    prompt:
      ask === 'is'
        ? `Which equation represents a <b>linear</b> function?`
        : `Which equation does <b>not</b> represent a linear function?`,
    vis: {
      type: 'card',
      title: 'Linear equations look like',
      big: `${V('y')} = ${V('m')}${V('x')} + ${V('b')}<br>${V('A')}${V('x')} + ${V('B')}${V('y')} = ${V('C')}`,
      body: 'In a linear equation, x is never squared, under a root, in an exponent, or in a denominator.',
    },
    ...m,
    explain:
      ask === 'is'
        ? `${correct} is linear: ${V('x')} appears only to the first power, so its graph is a line. Each of the others has ${V('x')} squared, cubed, under a root, in an exponent, in a denominator, or multiplied by ${V('y')}.`
        : `${correct} is not linear, so its graph is not a line. The other three can be written as ${V('y')} = ${V('m')}${V('x')} + ${V('b')}. A horizontal line such as ${V('y')} = 4 counts as linear too.`,
  };
}
function s3_discreteGraph() {
  const disc = Math.random() < 0.5,
    mm = R(1, 3),
    b = R(0, 3),
    f = (x) => mm * x + b;
  const ymax = niceCeil(mm * 6 + b + 1);
  const items = disc
    ? [0, 1, 2, 3, 4, 5, 6].map((x) => Gpt(x, f(x), null, 'dot'))
    : [Gfn(f, 'curve', 0, 6), Gpt(0, b, null, 'dot'), Gpt(6, f(6), null, 'dot')];
  const A = 'Discrete. The graph is made of separate points.',
    B = 'Continuous. The graph is an unbroken line.',
    C = 'Discrete. The graph rises at a constant rate.',
    D = 'Continuous. The points go up from left to right.';
  const m = mk(disc ? A : B, [disc ? B : A, C, D], () => C);
  return {
    skill: 'Discrete & continuous domains',
    prompt: `Is the domain of the function graphed here <b>discrete</b> or <b>continuous</b>?`,
    vis: { type: 'graph', win: [0, 7, 0, ymax], gx: 1, items, reveal: [] },
    ...m,
    explain: disc
      ? `The graph is separate points with gaps between them, so only certain ${V('x')}-values (0, 1, 2, …) are in the domain. That makes it discrete.`
      : `The graph is a solid line from ${V('x')} = 0 to ${V('x')} = 6, so every value in between (like 2.5) is in the domain. That makes it continuous.`,
  };
}
const DISC = [
  {
    s: 'The money raised, y, by selling x raffle tickets at $2 each.',
    d: true,
    why: 'You can only sell whole tickets',
    m: 2,
  },
  {
    s: 'The cost, y, of pumping x gallons of gas at $4 per gallon.',
    d: false,
    why: 'You can pump any amount of gas, like 3.7 gallons',
    m: 4,
  },
  {
    s: 'The total cost, y, of buying x pizzas at $11 each.',
    d: true,
    why: 'You can only buy whole pizzas',
    m: 11,
  },
  {
    s: 'The distance, y, in miles a car travels in x hours at 55 miles per hour.',
    d: false,
    why: 'Time can be any amount, like 1.5 hours',
    m: 55,
  },
  {
    s: 'The number of wheels, y, on x bicycles.',
    d: true,
    why: 'You cannot have part of a bicycle',
    m: 2,
  },
  {
    s: 'The weight, y, in kilograms of x liters of water.',
    d: false,
    why: 'You can pour any amount of water, like 2.25 liters',
    m: 1,
  },
  {
    s: 'The earnings, y, from washing x cars at $8 per car.',
    d: true,
    why: 'You can only wash whole cars',
    m: 8,
  },
];
function s3_word_discrete() {
  const c = pick(DISC);
  const A = `Discrete. ${c.why}.`,
    B = `Continuous. ${c.why}.`;
  const m = mk(
    c.d ? A : B,
    [
      c.d ? B : A,
      c.d
        ? 'Continuous. The graph would rise at a constant rate.'
        : 'Discrete. The amount goes up by the same number each time.',
      c.d
        ? 'Continuous. More items always cost more.'
        : 'Discrete. You would label the axes with whole numbers.',
    ],
    () => B,
  );
  const f = (x) => c.m * x;
  const ymax = niceCeil(c.m * 6);
  return {
    skill: 'Discrete or continuous (context)',
    prompt: `${c.s.replace(/, (x|y),/g, (t, v) => `, ${V(v)},`).replace(/ (x) /, ' <i>x</i> ')} Is the domain <b>discrete</b> or <b>continuous</b>?`,
    vis: {
      type: 'card',
      title: 'Remember',
      big: 'separate points or a solid line?',
      body: 'Discrete: only whole items make sense. Continuous: any amount in between makes sense.',
    },
    rvis: {
      type: 'graph',
      win: [0, 7, 0, ymax],
      gx: 1,
      items: c.d
        ? [0, 1, 2, 3, 4, 5, 6].map((x) => Gpt(x, f(x), null, 'dot'))
        : [Gfn(f, 'curve', 0, 6)],
      reveal: [],
    },
    ...m,
    explain: `${c.why}, so the domain is ${c.d ? '<b>discrete</b> and the graph is separate points.' : '<b>continuous</b> and the graph is an unbroken line.'}`,
  };
}
const PAT_L = [
  {
    s: 'A plant is measured at the end of each week.',
    u: 'week',
    x: 'week',
    y: 'height (cm)',
    start: () => R(2, 6),
    add: () => R(1, 3),
    unit: ' cm',
  },
  {
    s: 'Your savings account balance is checked each month.',
    u: 'month',
    x: 'month',
    y: 'balance ($)',
    start: () => 25 * R(2, 6),
    add: () => 5 * R(3, 8),
    pre: '$',
  },
  {
    s: 'A theater counts the seats in each row, starting from the front.',
    u: 'row',
    x: 'row',
    y: 'seats',
    start: () => R(10, 16),
    add: () => R(2, 4),
    unit: ' seats',
  },
];
const PAT_N = [
  {
    s: 'A bacteria colony is counted every hour.',
    u: 'hour',
    x: 'hour',
    y: 'bacteria',
    start: () => pick([2, 3, 5, 10]),
  },
  {
    s: 'The number of people who have seen a viral video is recorded each day, in thousands.',
    u: 'day',
    x: 'day',
    y: 'viewers (thousands)',
    start: () => pick([1, 2, 3]),
  },
];
function s3_word_pattern() {
  const lin = Math.random() < 0.5;
  const c = lin ? pick(PAT_L) : pick(PAT_N);
  const s0 = c.start();
  const add = lin ? c.add() : 0;
  const xs = [0, 1, 2, 3, 4],
    ys = xs.map((i) => (lin ? s0 + add * i : s0 * 2 ** i));
  const d1 = ys[1] - ys[0];
  const fmt = (v) => (c.pre || '') + v + (c.unit || '');
  const by = (v) => `increases by ${fmt(v)} each ${c.u}`;
  const opts = lin
    ? [
        `Linear. It ${by(add)}.`,
        `Nonlinear. It does not increase by the same amount.`,
        `Linear. It doubles each ${c.u}.`,
        `Nonlinear. It ${by(add)}.`,
      ]
    : [
        `Nonlinear. It doubles each ${c.u}, so the increase is not constant.`,
        `Linear. It doubles each ${c.u}.`,
        `Linear. It ${by(d1)}.`,
        `Nonlinear. It ${by(d1)}.`,
      ];
  const m = mk(opts[0], opts.slice(1), () => opts[1]);
  const diffs = ys
    .slice(1)
    .map((y, i) => '+' + (y - ys[i]))
    .join(', ');
  return {
    skill: 'Linear or nonlinear (context)',
    prompt: `${c.s} Does the table show a <b>linear</b> or <b>nonlinear</b> function?`,
    vis: {
      type: 'table',
      head: [c.x, c.y],
      xs,
      ys,
      hl: [],
      note: `Compare the change from one ${c.u} to the next.`,
      revNote: `Changes: ${diffs}`,
    },
    ...m,
    explain: lin
      ? `The amount goes up by ${fmt(add)} every ${c.u}. A constant rate of change means it is linear.`
      : `The changes are ${diffs}. The amount doubles, so it grows by more each ${c.u}. The rate of change is not constant, so it is nonlinear.`,
  };
}

/* ============ 3.4 Function Notation ============ */
const RULES = [
  {
    f: 'C',
    v: 'h',
    M: () => pick([8, 10, 12, 15]),
    B: () => pick([10, 15, 20, 25]),
    d: 'gives the cost, in dollars, of renting a kayak for <i>h</i> hours.',
    inQ: (n) => `What is the cost of renting the kayak for ${n} hours?`,
    solveQ: (T) => `You paid $${T}. For how many hours did you rent the kayak?`,
    inU: 'hours',
  },
  {
    f: 'S',
    v: 'w',
    M: () => pick([15, 20, 25, 30]),
    B: () => pick([40, 50, 75, 100]),
    d: 'gives your savings, in dollars, after <i>w</i> weeks.',
    inQ: (n) => `How much will you have saved after ${n} weeks?`,
    solveQ: (T) => `After how many weeks will you have $${T}?`,
    inU: 'weeks',
  },
  {
    f: 'T',
    v: 'n',
    M: () => pick([12, 15, 18, 20]),
    B: () => pick([100, 125, 150, 200]),
    d: 'gives the total cost, in dollars, of a class field trip for <i>n</i> students (a bus fee plus tickets).',
    inQ: (n) => `What is the total cost for ${n} students?`,
    solveQ: (T) => `The total cost is $${T}. How many students went?`,
    inU: 'students',
    n: () => R(10, 30),
  },
];
function s4_word_rule() {
  const c = pick(RULES),
    M = c.M(),
    B = c.B(),
    n = c.n ? c.n() : R(2, 9),
    T = M * n + B;
  const def = `${fx(c.f, c.v)} = ${M}${V(c.v)} + ${B}`;
  const ask = pick(['eval', 'solve']);
  let m, prompt, explain, vis;
  if (ask === 'eval') {
    prompt = `The function ${def} ${c.d} ${c.inQ(n)}`;
    m = mk(
      `$${T}`,
      [`$${(M + B) * n}`, `$${M * n}`, `$${B * n + M}`],
      () => `$${T + M * nz(-2, 2)}`,
    );
    vis = {
      type: 'machine',
      inp: String(n),
      out: '?',
      revOut: `$${T}`,
      rule: def,
      inLabel: c.inU,
      outLabel: 'dollars',
    };
    explain = `Substitute ${V(c.v)} = ${n}: ${F(c.f, n)} = ${M}(${n}) + ${B} = ${M * n} + ${B} = ${T}. So the answer is $${T}.`;
  } else {
    prompt = `The function ${def} ${c.d} ${c.solveQ(T)}`;
    const alt = (T + B) / M;
    m = mk(
      `${n} ${c.inU}`,
      [
        `${M * T + B} ${c.inU}`,
        isInt(alt) && alt !== n ? `${alt} ${c.inU}` : `${n + 1} ${c.inU}`,
        `${T - B} ${c.inU}`,
      ],
      () => `${n + nz(-3, 3)} ${c.inU}`,
    );
    vis = {
      type: 'machine',
      inp: '?',
      out: `$${T}`,
      revIn: String(n),
      rule: def,
      inLabel: c.inU,
      outLabel: 'dollars',
      note: 'You know the output. Work backwards to find the input.',
    };
    explain = `Set ${fx(c.f, c.v)} = ${T}: ${M}${V(c.v)} + ${B} = ${T}. Subtract ${B}: ${M}${V(c.v)} = ${T - B}. Divide by ${M}: ${V(c.v)} = ${n}.`;
  }
  return { skill: 'Function notation in context', prompt, vis, ...m, explain };
}

/* ============ 3.5 Standard Form ============ */
function s5_intercepts() {
  const { A, B, C, p, q } = stdFromInts();
  const ask = pick(['x', 'y']);
  const eq = stdH(A, B, C);
  const ans = ask === 'x' ? p : q,
    oth = ask === 'x' ? q : p;
  const m = mk(sn(ans), [sn(oth), sn(ask === 'x' ? A : B), sn(-ans)], () => sn(ans + nz(-3, 3)));
  return {
    skill: 'Intercepts of standard form',
    prompt: `What is the <b>${ask}-intercept</b> of the graph of ${eq}?`,
    vis: {
      type: 'card',
      title: 'Standard form',
      big: eq,
      body: 'To find an intercept, set the other variable equal to 0.',
    },
    rvis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn((x) => (C - A * x) / B)],
      reveal: [Gpt(p, 0, ptH(p, 0)), Gpt(0, q, ptH(0, q))],
    },
    ...m,
    explain:
      ask === 'x'
        ? `At the x-intercept, ${V('y')} = 0. Then ${stdTerm(A, 'x')} = ${sn(C)}, so ${V('x')} = ${frHTML(sn(C), sn(A))} = ${sn(p)}.`
        : `At the y-intercept, ${V('x')} = 0. Then ${stdTerm(B, 'y')} = ${sn(C)}, so ${V('y')} = ${frHTML(sn(C), sn(B))} = ${sn(q)}.`,
  };
}
function s5_graphMatch() {
  const { A, B, C, p, q } = stdFromInts();
  const m = mk(stdH(A, B, C), [stdH(B, A, C), stdH(A, -B, C), stdH(A, B, -C)], () =>
    stdH(A, B, C + nz(-3, 3)),
  );
  return {
    skill: 'Standard form from a graph',
    prompt: `Which equation in standard form matches this line?`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn((x) => (C - A * x) / B)],
      reveal: [Gpt(p, 0, ptH(p, 0)), Gpt(0, q, ptH(0, q))],
    },
    ...m,
    explain: `Check the intercepts. The line crosses at ${ptH(p, 0)} and ${ptH(0, q)}. In ${stdH(A, B, C)}, setting ${V('y')} = 0 gives ${V('x')} = ${sn(p)}, and setting ${V('x')} = 0 gives ${V('y')} = ${sn(q)}. Both match.`,
  };
}
function s5_hv() {
  const k = nz(-5, 5),
    hor = Math.random() < 0.5;
  const items = hor ? [Gfn(() => k)] : [Gseg(k, -8, k, 8)];
  const m = mk(
    hor ? `${V('y')} = ${sn(k)}` : `${V('x')} = ${sn(k)}`,
    [
      hor ? `${V('x')} = ${sn(k)}` : `${V('y')} = ${sn(k)}`,
      `${V('y')} = ${coefX(k, 1, 'x')}`,
      `${V('x')} + ${V('y')} = ${sn(k)}`,
    ],
    () => `${V('y')} = ${sn(-k)}`,
  );
  const pts = hor
    ? [Gpt(-3, k, ptH(-3, k)), Gpt(3, k, ptH(3, k))]
    : [Gpt(k, -3, ptH(k, -3)), Gpt(k, 3, ptH(k, 3))];
  return {
    skill: 'Horizontal & vertical lines',
    prompt: `Which equation represents this line?`,
    vis: { type: 'graph', win: [-7, 7, -7, 7], items, reveal: pts },
    ...m,
    explain: hor
      ? `Every point on this horizontal line has a ${V('y')}-value of ${sn(k)}, such as ${ptH(-3, k)} and ${ptH(3, k)}. So the equation is ${V('y')} = ${sn(k)}. In standard form, ${V('A')} = 0.`
      : `Every point on this vertical line has an ${V('x')}-value of ${sn(k)}, such as ${ptH(k, -3)} and ${ptH(k, 3)}. So the equation is ${V('x')} = ${sn(k)}. In standard form, ${V('B')} = 0. A vertical line is not a function.`,
  };
}
function s5_toSlope() {
  let A, B, t;
  do {
    A = nz(-6, 6);
    B = nz(-4, 4);
    t = R(-5, 5);
  } while (Math.abs(B) === 1 && Math.random() < 0.6);
  let a = A,
    b = B,
    c = B * t;
  if (a < 0) {
    a = -a;
    b = -b;
    c = -c;
  }
  const eq = stdH(a, b, c);
  const m = mk(yEq(-a, b, t), [yEq(a, b, t), yEq(-a, 1, c), yEq(-a, b, -t)], () =>
    yEq(-a, b, t + nz(-2, 2)),
  );
  return {
    skill: 'Standard form to slope-intercept',
    prompt: `Which is ${eq} written in <b>slope-intercept form</b>?`,
    vis: {
      type: 'card',
      title: 'Goal',
      big: `${V('y')} = ${V('m')}${V('x')} + ${V('b')}`,
      body: 'Get y by itself on one side of the equation.',
    },
    rvis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn((x) => (-a / b) * x + t)],
      reveal: [Gpt(0, t, ptH(0, t))],
    },
    ...m,
    explain: `Start with ${eq}. Subtract ${coefX(a, 1, 'x')} from both sides: ${coefX(b, 1, 'y')} = ${linE(-a, 1, c)}. Divide every term by ${sn(b)}: ${yEq(-a, b, t)}.`,
  };
}
const BUDGET = [
  {
    x: 'adult tickets',
    y: 'student tickets',
    a: [8, 10, 12],
    b: [4, 5, 6],
    lead: (A, B, T) =>
      `The drama club raised $${T} selling adult tickets for $${A} each and student tickets for $${B} each.`,
  },
  {
    x: 'large pizzas',
    y: 'small pizzas',
    a: [12, 15],
    b: [6, 8],
    lead: (A, B, T) =>
      `Your class spent $${T} on large pizzas that cost $${A} each and small pizzas that cost $${B} each.`,
  },
  {
    x: 'hours babysitting',
    y: 'hours mowing lawns',
    a: [10, 12],
    b: [8, 15],
    lead: (A, B, T) =>
      `You earned $${T} babysitting for $${A} per hour and mowing lawns for $${B} per hour.`,
  },
];
function s5_word_budget() {
  const c = pick(BUDGET);
  let A, B;
  do {
    A = pick(c.a);
    B = pick(c.b);
  } while (A === B);
  const L = lcm(A, B);
  let k = R(2, 4);
  while ((L * k) / B > 30 && k > 1) k--;
  const T = L * k;
  const X = T / A,
    Y = T / B;
  const ask = pick(['eq', 'solve', 'int']);
  const intro = `${c.lead(A, B, T)} Let ${V('x')} be the number of ${c.x} and ${V('y')} the number of ${c.y}.`;
  const eqS = `${A}${V('x')} + ${B}${V('y')} = ${T}`;
  let m, prompt, explain;
  const reveal = [
    Gpt(X, 0, `(${X}, 0)`, 'pdot', { anchor: 'end', dx: -8, dy: -10 }),
    Gpt(0, Y, `(0, ${Y})`, 'pdot', { anchor: 'start', dx: 10, dy: 14 }),
  ];
  if (ask === 'eq') {
    prompt = `${intro} Which equation models this situation?`;
    m = mk(
      eqS,
      [
        `${B}${V('x')} + ${A}${V('y')} = ${T}`,
        `${V('x')} + ${V('y')} = ${T}`,
        `${A}${V('x')} − ${B}${V('y')} = ${T}`,
      ],
      () => `${A}${V('x')} + ${B}${V('y')} = ${T + 5}`,
    );
    explain = `The money from ${c.x} is ${A}${V('x')} and the money from ${c.y} is ${B}${V('y')}. Together they total $${T}: ${eqS}. This equation is in standard form.`;
  } else if (ask === 'solve') {
    const step = B / gcd(A, B);
    const opts = [];
    for (let x0 = step; x0 < X; x0 += step) opts.push(x0);
    const x0 = opts.length ? pick(opts) : 0;
    const y0 = (T - A * x0) / B;
    prompt = `${intro} The equation ${eqS} models this. If ${V('x')} = ${x0}, how many ${c.y} were there?`;
    const sw = (T - B * x0) / A;
    m = mk(
      String(y0),
      [String(Y - x0), isInt(sw) && sw >= 0 ? String(sw) : String(y0 + 1), String(T - A * x0)],
      () => String(y0 + nz(-3, 3)),
    );
    reveal.push(Gpt(x0, y0, `(${x0}, ${y0})`, 'pdot', { anchor: 'start', dx: 9, dy: -10 }));
    explain = `Substitute ${V('x')} = ${x0}: ${A}(${x0}) + ${B}${V('y')} = ${T}. That gives ${B}${V('y')} = ${T - A * x0}, so ${V('y')} = ${y0}.`;
  } else {
    prompt = `${intro} The graph of ${eqS} has an x-intercept at (${X}, 0). What does it mean?`;
    m = mk(
      `${X} ${c.x} and 0 ${c.y}`,
      [
        `0 ${c.x} and ${X} ${c.y}`,
        `The total from ${c.x} was $${X}.`,
        `${X} ${c.x} and ${X} ${c.y}`,
      ],
      () => `${Y} ${c.x} and 0 ${c.y}`,
    );
    explain = `At the x-intercept, ${V('y')} = 0. So all $${T} came from ${c.x}: ${T} ÷ ${A} = ${X}. That means ${X} ${c.x} and 0 ${c.y}.`;
  }
  return {
    skill: 'Standard form in context',
    prompt,
    vis: {
      type: 'graph',
      win: [0, niceCeil(X * 1.1), 0, niceCeil(Y * 1.1)],
      xTitle: c.x,
      yTitle: c.y,
      items: [Gfn((x) => (T - A * x) / B, 'curve', 0, X)],
      reveal,
    },
    ...m,
    explain,
  };
}

/* ============ 3.7 Transformations ============ */
function s7_describe() {
  const t = pick(['up', 'down', 'right', 'left', 'rx', 'ry', 'vs', 'hs']);
  const k = R(2, 5),
    a = R(2, 4);
  const D = {
    up: `a translation ${unitsW(k)} up`,
    down: `a translation ${unitsW(k)} down`,
    right: `a translation ${unitsW(k)} right`,
    left: `a translation ${unitsW(k)} left`,
    rx: 'a reflection in the x-axis',
    ry: 'a reflection in the y-axis',
    vs: `a vertical stretch by a factor of ${a}`,
    hs: `a horizontal shrink by a factor of ${frHTML(1, a)}`,
    hst: `a horizontal stretch by a factor of ${a}`,
    vsh: `a vertical shrink by a factor of ${frHTML(1, a)}`,
  };
  const N = {
    up: `${fx()} + ${k}`,
    down: `${fx()} − ${k}`,
    right: F('f', `${V('x')} − ${k}`),
    left: F('f', `${V('x')} + ${k}`),
    rx: `−${fx()}`,
    ry: F('f', `−${V('x')}`),
    vs: `${a}${fx()}`,
    hs: F('f', `${a}${V('x')}`),
  };
  const pools = {
    up: ['down', 'right', 'left'],
    down: ['up', 'left', 'right'],
    right: ['left', 'up', 'down'],
    left: ['right', 'down', 'up'],
    rx: ['ry', 'down', 'vsh'],
    ry: ['rx', 'left', 'hst'],
    vs: ['hst', 'vsh', 'hs'],
    hs: ['vs', 'hst', 'vsh'],
  };
  const m = mk(
    D[t],
    pools[t].map((x) => D[x]),
    () => D.up,
  );
  const mm = pick([2, -2, 0.5, -0.5]),
    bb = R(-2, 2),
    f = (x) => mm * x + bb;
  const G = {
    up: (x) => f(x) + k,
    down: (x) => f(x) - k,
    right: (x) => f(x - k),
    left: (x) => f(x + k),
    rx: (x) => -f(x),
    ry: (x) => f(-x),
    vs: (x) => a * f(x),
    hs: (x) => f(a * x),
  }[t];
  const EX = {
    up: `Adding ${k} <b>outside</b> the function adds ${k} to every output, so the graph moves up ${unitsW(k)}.`,
    down: `Subtracting ${k} outside the function lowers every output by ${k}, so the graph moves down ${unitsW(k)}.`,
    right: `Subtracting inside the parentheses, ${F('f', `${V('x')} − ${k}`)}, moves the graph <b>right</b> ${unitsW(k)}. Changes inside work opposite to the sign you see.`,
    left: `Adding inside the parentheses, ${F('f', `${V('x')} + ${k}`)}, moves the graph <b>left</b> ${unitsW(k)}. Changes inside work opposite to the sign you see.`,
    rx: 'Multiplying the output by −1 flips every point over the x-axis: (x, y) becomes (x, −y).',
    ry: 'Replacing x with −x flips every point over the y-axis: (x, y) becomes (−x, y).',
    vs: `Multiplying the output by ${a} makes every y-value ${a} times as far from the x-axis. That is a vertical stretch by a factor of ${a}.`,
    hs: `Multiplying the input by ${a} squeezes the graph toward the y-axis. That is a horizontal shrink by a factor of ${frHTML(1, a)}.`,
  };
  return {
    skill: 'Describe a transformation',
    prompt: `Let ${fx('g')} = ${N[t]}. How is the graph of ${V('g')} related to the graph of ${V('f')}?`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn(f), lbl(f, 'f', '')],
      reveal: [Gfn(G, 'curve2'), lbl(G, 'g', 'accent')],
    },
    ...m,
    explain: EX[t],
  };
}
function s7_graph() {
  const mm = pick([2, -2, 3, -3]),
    bb = R(-3, 3),
    f = (x) => mm * x + bb,
    k = nz(-4, 4);
  const vert = Math.random() < 0.5;
  const g = vert ? (x) => f(x) + k : (x) => f(x - k);
  const add = (s0, n) => `${s0} ${n < 0 ? '−' : '+'} ${Math.abs(n)}`;
  const opts = [
    `${fx('g')} = ${add(fx(), k)}`,
    `${fx('g')} = ${add(fx(), -k)}`,
    `${fx('g')} = ${F('f', add(V('x'), k))}`,
    `${fx('g')} = ${F('f', add(V('x'), -k))}`,
  ];
  const correct = vert ? opts[0] : opts[3];
  const m = mk(
    correct,
    opts.filter((o) => o !== correct),
    () => opts[0],
  );
  const reveal = vert
    ? [
        Gseg(0, bb, 0, bb + k, 'tri'),
        Gtxt(0, bb + k / 2, `${k > 0 ? 'up' : 'down'} ${Math.abs(k)}`, {
          cls: 'accent',
          dx: 8,
          anchor: 'start',
        }),
      ]
    : [
        Gseg(0, bb, k, bb, 'tri'),
        Gtxt(k / 2, bb, `${k > 0 ? 'right' : 'left'} ${Math.abs(k)}`, { cls: 'accent', dy: -10 }),
      ];
  return {
    skill: 'Translations from a graph',
    prompt: `The graph of ${V('g')} (pink) is a translation of the graph of ${V('f')} (teal). Which equation describes ${V('g')}?`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn(f), Gfn(g, 'curve2'), lbl(f, 'f', ''), lbl(g, 'g', 'accent')],
      reveal,
    },
    ...m,
    explain: vert
      ? `Every point on ${V('g')} is ${unitsW(k)} ${k > 0 ? 'above' : 'below'} the matching point on ${V('f')}. A vertical shift changes the output, so ${correct}.`
      : `Every point on ${V('g')} is ${unitsW(k)} to the ${k > 0 ? 'right' : 'left'} of the matching point on ${V('f')}. A horizontal shift changes the input, and it works opposite to the sign: ${correct}.`,
  };
}
function s7_rule() {
  const mm = nz(-4, 4),
    bb = nz(-5, 5),
    k = R(1, 5),
    a = R(2, 3);
  const t = pick(['up', 'down', 'right', 'left', 'rx', 'ry', 'vs', 'hs']);
  const G = (n, b) => `${fx('g')} = ${linE(n, 1, b)}`;
  const E = {
    up: G(mm, bb + k),
    down: G(mm, bb - k),
    right: G(mm, bb - mm * k),
    left: G(mm, bb + mm * k),
    rx: G(-mm, -bb),
    ry: G(-mm, bb),
    vs: G(a * mm, a * bb),
    hs: G(a * mm, bb),
  };
  const W = {
    up: [G(mm, bb - k), G(mm + k, bb), G(mm, bb + mm * k)],
    down: [G(mm, bb + k), G(mm - k, bb), G(mm, bb - mm * k)],
    right: [G(mm, bb + mm * k), G(mm, bb - k), G(mm, bb + k)],
    left: [G(mm, bb - mm * k), G(mm, bb + k), G(mm, bb - k)],
    rx: [G(-mm, bb), G(mm, -bb)],
    ry: [G(-mm, -bb), G(mm, -bb)],
    vs: [G(a * mm, bb), G(mm, a * bb), G(mm + a, bb)],
    hs: [G(a * mm, a * bb), G(mm, a * bb), G(mm + a, bb)],
  };
  const N = {
    up: `${fx()} + ${k}`,
    down: `${fx()} − ${k}`,
    right: F('f', `${V('x')} − ${k}`),
    left: F('f', `${V('x')} + ${k}`),
    rx: `−${fx()}`,
    ry: F('f', `−${V('x')}`),
    vs: `${a}${fx()}`,
    hs: F('f', `${a}${V('x')}`),
  };
  const P = poly([mm, bb]),
    bS = `${bb < 0 ? '−' : '+'} ${Math.abs(bb)}`;
  const steps = {
    up: `(${P}) + ${k}`,
    down: `(${P}) − ${k}`,
    right: `${sn(mm)}(${V('x')} − ${k}) ${bS}`,
    left: `${sn(mm)}(${V('x')} + ${k}) ${bS}`,
    rx: `−(${P})`,
    ry: `${sn(mm)}(−${V('x')}) ${bS}`,
    vs: `${a}(${P})`,
    hs: `${sn(mm)}(${a}${V('x')}) ${bS}`,
  };
  const f = (x) => mm * x + bb,
    g = {
      up: (x) => f(x) + k,
      down: (x) => f(x) - k,
      right: (x) => f(x - k),
      left: (x) => f(x + k),
      rx: (x) => -f(x),
      ry: (x) => f(-x),
      vs: (x) => a * f(x),
      hs: (x) => f(a * x),
    }[t];
  const m = mk(E[t], W[t], () => G(mm, bb + nz(-4, 4)));
  return {
    skill: 'Write a transformed function',
    prompt: `Let ${fx()} = ${P} and ${fx('g')} = ${N[t]}. Which is the rule for ${V('g')}?`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn(f), lbl(f, 'f', '')],
      reveal: [Gfn(g, 'curve2'), lbl(g, 'g', 'accent')],
    },
    ...m,
    explain: `Replace ${fx()} with its rule: ${fx('g')} = ${N[t]} = ${steps[t]} = ${(([n, b]) => linE(n, 1, b))({ up: [mm, bb + k], down: [mm, bb - k], right: [mm, bb - mm * k], left: [mm, bb + mm * k], rx: [-mm, -bb], ry: [-mm, bb], vs: [a * mm, a * bb], hs: [a * mm, bb] }[t])}.`,
  };
}
const SHOP = [
  { item: 'T-shirts', biz: 'A print shop', M: [6, 8, 10], B: [40, 50, 60] },
  { item: 'mugs', biz: 'A pottery studio', M: [4, 6, 8], B: [20, 30, 40] },
  { item: 'banners', biz: 'A sign company', M: [10, 12, 16], B: [50, 80, 100] },
];
function s7_word() {
  const c = pick(SHOP),
    M = pick(c.M),
    B = pick(c.B),
    k = 5 * R(2, 6);
  const ch = pick(['up', 'down', 'double', 'half']);
  const story = {
    up: `The setup fee goes up by $${k}.`,
    down: `The setup fee is lowered by $${k}.`,
    double: 'Both the setup fee and the price per item double.',
    half: 'A sale cuts both the setup fee and the price per item in half.',
  }[ch];
  const def = `${fx('C')} = ${M}${V('x')} + ${B}`;
  const Nf = (n, b) => `${fx('N')} = ${linE(n, 1, b)}`;
  const rules = {
    up: Nf(M, B + k),
    down: Nf(M, B - k),
    double: Nf(2 * M, 2 * B),
    half: Nf(M / 2, B / 2),
  };
  const descs = {
    up: `a translation ${k} units up`,
    down: `a translation ${k} units down`,
    double: 'a vertical stretch by a factor of 2',
    half: `a vertical shrink by a factor of ${frHTML(1, 2)}`,
  };
  const extraR = {
    up: [Nf(M + k, B), Nf(M, k)],
    down: [Nf(M - k, B), Nf(M, B + k)],
    double: [Nf(2 * M, B), Nf(M, 2 * B)],
    half: [Nf(M / 2, B), Nf(M, B / 2)],
  };
  const extraD = {
    up: [`a translation ${k} units right`, `a translation ${k} units left`],
    down: [`a translation ${k} units right`, `a translation ${k} units up`],
    double: ['a horizontal stretch by a factor of 2', 'a translation 2 units up'],
    half: [`a horizontal shrink by a factor of ${frHTML(1, 2)}`, 'a translation 2 units down'],
  };
  const ask = pick(['rule', 'desc']);
  const intro = `${c.biz} charges a setup fee plus a price per item. The cost of ${V('x')} ${c.item} is ${def}. ${story}`;
  let m, prompt;
  if (ask === 'rule') {
    const others = Object.keys(rules)
      .filter((x) => x !== ch)
      .map((x) => rules[x]);
    m = mk(rules[ch], [...extraR[ch], others[0]], () => others[1]);
    prompt = `${intro} Which function ${V('N')} gives the new cost?`;
  } else {
    m = mk(
      descs[ch],
      [...extraD[ch], descs[ch === 'up' ? 'down' : 'up']],
      () => 'a reflection in the x-axis',
    );
    prompt = `${intro} How is the graph of the new cost function related to the graph of ${V('C')}?`;
  }
  const explain = {
    up: `A higher setup fee raises every cost by $${k}: ${fx('N')} = ${fx('C')} + ${k} = ${linE(M, 1, B + k)}. Adding outside the function is ${descs.up}.`,
    down: `A lower setup fee lowers every cost by $${k}: ${fx('N')} = ${fx('C')} − ${k} = ${linE(M, 1, B - k)}. Subtracting outside the function is ${descs.down}.`,
    double: `Doubling every price doubles every cost: ${fx('N')} = 2${fx('C')} = 2(${M}${V('x')} + ${B}) = ${linE(2 * M, 1, 2 * B)}. Multiplying the output by 2 is ${descs.double}.`,
    half: `Halving every price halves every cost: ${fx('N')} = ${frHTML(1, 2)}${fx('C')} = ${linE(M / 2, 1, B / 2)}. Multiplying the output by ${frHTML(1, 2)} is ${descs.half}.`,
  }[ch];
  const nf = {
    up: (x) => M * x + B + k,
    down: (x) => M * x + B - k,
    double: (x) => 2 * (M * x + B),
    half: (x) => (M * x + B) / 2,
  }[ch];
  return {
    skill: 'Transformations in context',
    prompt,
    vis: {
      type: 'graph',
      win: [0, 10, 0, niceCeil(Math.max(2 * (M * 10 + B), M * 10 + B + k))],
      xTitle: c.item,
      yTitle: 'cost ($)',
      items: [Gfn((x) => M * x + B, 'curve', 0, 10)],
      reveal: [Gfn(nf, 'curve2', 0, 10)],
    },
    ...m,
    explain,
  };
}

/* ============ 3.8 Absolute Value ============ */
function s8_vertex() {
  const a = pick([1, -1, 2, -2, 0.5]);
  let h, k;
  do {
    h = nz(-5, 5);
    k = nz(-5, 5);
  } while (Math.abs(h) === Math.abs(k));
  const m = mk(ptH(h, k), [ptH(-h, k), ptH(k, h), ptH(h, -k)], () => ptH(h + nz(-2, 2), k));
  const f = (x) => a * Math.abs(x - h) + k;
  return {
    skill: 'Vertex of an absolute value function',
    prompt: `What is the <b>vertex</b> of the graph of ${gAbs(a, h, k)}?`,
    vis: {
      type: 'card',
      title: 'Vertex form',
      big: `${fx('g')} = ${V('a')}|${V('x')} − ${V('h')}| + ${V('k')}`,
      body: 'The vertex (h, k) is the point where the V changes direction.',
    },
    rvis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn(f)],
      reveal: [Gpt(h, k, `vertex ${ptH(h, k)}`, 'pdot', { dy: a > 0 ? 20 : -12 })],
    },
    ...m,
    explain: `Compare with ${V('a')}|${V('x')} − ${V('h')}| + ${V('k')}. ${absIn(h)} means ${V('h')} = ${sn(h)}${h < 0 ? `, because ${V('x')} + ${Math.abs(h)} = ${V('x')} − (${sn(h)})` : ''}. The number outside is ${V('k')} = ${sn(k)}. So the vertex is ${ptH(h, k)}.`,
  };
}
function s8_graphEq() {
  const a = pick([1, -1, 2, -2]);
  let h, k;
  do {
    h = nz(-4, 4);
    k = R(-4, 4);
  } while (Math.abs(h) === Math.abs(k));
  const f = (x) => a * Math.abs(x - h) + k;
  const m = mk(gAbs(a, h, k), [gAbs(a, -h, k), gAbs(-a, h, k), gAbs(a, k, h)], () =>
    gAbs(a, h, k + nz(-2, 2)),
  );
  return {
    skill: 'Absolute value equation from a graph',
    prompt: `Which equation matches this graph?`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn(f)],
      reveal: [
        Gpt(h, k, `vertex ${ptH(h, k)}`, 'pdot', { dy: a > 0 ? 20 : -12 }),
        Gseg(h, k, h + 1, k, 'tri'),
        Gseg(h + 1, k, h + 1, k + a, 'tri'),
      ],
    },
    ...m,
    explain: `The vertex is ${ptH(h, k)}, so ${V('h')} = ${sn(h)} and ${V('k')} = ${sn(k)}. The graph opens ${a > 0 ? 'up' : 'down'}. From the vertex, moving 1 right goes ${a > 0 ? 'up' : 'down'} ${Math.abs(a)}, so ${V('a')} = ${sn(a)}. The equation is ${gAbs(a, h, k)}.`,
  };
}
function s8_describe() {
  const h = nz(-5, 5),
    k = nz(-5, 5),
    refl = Math.random() < 0.35;
  const hs = (n) => `${unitsW(n)} ${n > 0 ? 'right' : 'left'}`,
    vs = (n) => `${unitsW(n)} ${n > 0 ? 'up' : 'down'}`;
  const pre = refl ? 'Reflect in the x-axis, then translate ' : 'Translate ';
  const d = (p, q) => `${pre}${hs(p)} and ${vs(q)}.`;
  const m = mk(d(h, k), [d(-h, k), d(h, -k), d(-h, -k)], () => d(h, k + (k === -1 ? 2 : 1)));
  const a = refl ? -1 : 1;
  const f0 = (x) => Math.abs(x),
    g = (x) => a * Math.abs(x - h) + k;
  return {
    skill: 'Transformations of |x|',
    prompt: `How is the graph of ${gAbs(a, h, k)} related to the graph of ${fx()} = |${V('x')}|?`,
    vis: {
      type: 'graph',
      win: [-8, 8, -8, 8],
      items: [Gfn(f0), lbl(f0, 'f', '')],
      reveal: [Gfn(g, 'curve2'), Gpt(h, k, ptH(h, k)), Gseg(0, 0, h, k, 'guide')],
    },
    ...m,
    explain: `${absIn(h)} shifts the graph ${hs(h)}; inside the bars, the shift is opposite to the sign. The ${k > 0 ? '+' : '−'} ${Math.abs(k)} outside shifts it ${vs(k)}.${refl ? ' The negative sign in front reflects it in the x-axis, so it opens down.' : ''} The vertex moves from (0, 0) to ${ptH(h, k)}.`,
  };
}
function s8_range() {
  const a = pick([1, -1, 2, -2, 0.5]);
  let h, k;
  do {
    h = R(-4, 4);
    k = nz(-4, 4);
  } while (h === k);
  const f = (x) => a * Math.abs(x - h) + k;
  const ask = Math.random() < 0.7 ? 'range' : 'domain';
  const up = a > 0;
  let m, reveal, explain;
  if (ask === 'range') {
    m = mk(
      `${V('y')} ${up ? '≥' : '≤'} ${sn(k)}`,
      [
        `${V('y')} ${up ? '≤' : '≥'} ${sn(k)}`,
        `${V('y')} ${up ? '≥' : '≤'} ${sn(h)}`,
        'all real numbers',
      ],
      () => `${V('x')} ≥ ${sn(h)}`,
    );
    reveal = [
      Gseg(0, k, 0, up ? 7 : -7, 'band'),
      Gseg(-7, k, 7, k, 'guide'),
      Gpt(h, k, `vertex ${ptH(h, k)}`, 'pdot', { dy: up ? 20 : -12 }),
    ];
    explain = `The vertex ${ptH(h, k)} is the ${up ? 'lowest' : 'highest'} point, and the graph goes ${up ? 'up' : 'down'} forever on both sides. So ${V('y')} takes every value ${up ? 'at or above' : 'at or below'} ${sn(k)}: ${V('y')} ${up ? '≥' : '≤'} ${sn(k)}.`;
  } else {
    m = mk(
      'all real numbers',
      [`${V('x')} ≥ ${sn(h)}`, `${V('y')} ${up ? '≥' : '≤'} ${sn(k)}`, `${V('x')} ≤ ${sn(h)}`],
      () => `${V('x')} ≥ ${sn(k)}`,
    );
    reveal = [Gseg(-7, 0, 7, 0, 'band')];
    explain = `You can put any ${V('x')}-value into an absolute value expression, and the V keeps going left and right forever. So the domain is all real numbers. (${V('y')} ${up ? '≥' : '≤'} ${sn(k)} is the range.)`;
  }
  return {
    skill: 'Domain & range of |x| graphs',
    prompt: `What is the <b>${ask}</b> of ${gAbs(a, h, k)}?`,
    vis: { type: 'graph', win: [-7, 7, -7, 7], items: [Gfn(f)], reveal },
    ...m,
    explain,
  };
}
function s8_word_thermo() {
  const T = pick([68, 70, 72, 74]),
    d = R(2, 5);
  const f = (x) => Math.abs(x - T);
  const m = mk(
    `${T - d} °F and ${T + d} °F`,
    [`${T + d} °F only`, `${T - d} °F only`, `${d} °F and ${sn(-d)} °F`],
    () => `${T} °F only`,
  );
  return {
    skill: 'Absolute value in context',
    prompt: `A thermostat is set to ${T} °F. The function ${fx('d', 't')} = |${V('t')} − ${T}| gives how many degrees the room temperature ${V('t')} is from the setting. For which temperatures is ${fx('d', 't')} = ${d}?`,
    vis: {
      type: 'graph',
      win: [T - 8, T + 8, 0, 10],
      gx: 1,
      lx: 2,
      xTitle: 'room temperature (°F)',
      yTitle: 'degrees from setting',
      items: [Gfn(f)],
      reveal: [
        Gseg(T - 8, d, T + 8, d, 'guide'),
        Gpt(T - d, d, `${T - d}`, 'pdot', { anchor: 'end', dx: -8 }),
        Gpt(T + d, d, `${T + d}`, 'pdot', { anchor: 'start', dx: 8 }),
      ],
    },
    ...m,
    explain: `Being ${d} degrees from ${T} can mean ${d} below or ${d} above. Solve |${V('t')} − ${T}| = ${d}: ${V('t')} − ${T} = ${d} gives ${T + d}, and ${V('t')} − ${T} = −${d} gives ${T - d}. On the graph, the line ${V('y')} = ${d} meets the V twice.`,
  };
}
function s8_word_bounce() {
  const h = R(3, 7),
    a = pick([0.5, 1, 2]);
  const f = (x) => a * Math.abs(x - h);
  const m = mk(ptH(h, 0), [ptH(0, h), ptH(-h, 0), ptH(0, a * h)], () => ptH(h + 1, 0));
  return {
    skill: 'Absolute value in context',
    prompt: `A pool ball rolls toward the bottom cushion of a table, bounces off it, and rolls away. Its path is modeled by ${V('y')} = ${absE(a, h, 0)}, where the cushion lies along the x-axis and units are feet. At what point does the ball hit the cushion?`,
    vis: {
      type: 'graph',
      win: [0, 10, 0, niceCeil(a * Math.max(h, 10 - h))],
      gx: 1,
      xTitle: 'feet along the table',
      yTitle: 'feet from cushion',
      items: [Gfn(f, 'curve', 0, 10)],
      reveal: [Gpt(h, 0, ptH(h, 0), 'pdot', { anchor: 'start', dx: 8, dy: -10 })],
    },
    ...m,
    explain: `The ball hits the cushion where its path changes direction, which is the vertex. For ${V('y')} = ${absE(a, h, 0)}, the vertex is ${ptH(h, 0)}. It is on the x-axis, which is the cushion.`,
  };
}
const SEC = {
  3.1: {
    name: 'Functions',
    skills: 'Relations, vertical line test, domain and range, independent and dependent variables',
    color: 'var(--s1)',
    gens: [c_relations, c_vlt, c_domainRange, s1_pairsDR],
    word: [s1_word_vars, s1_word_domain],
  },
  3.2: {
    name: 'Characteristics of Functions',
    skills:
      'Intercepts, maximum and minimum, increasing and decreasing, positive and negative, end behavior',
    color: 'var(--s2)',
    gens: [c_intercepts, c_maxmin, c_incdec, s2_posneg, s2_endBehavior],
    word: [s2_word_flight],
  },
  3.3: {
    name: 'Linear Functions',
    skills: 'Linear or nonlinear from tables and equations, discrete and continuous domains',
    color: 'var(--s3)',
    gens: [s3_tableLinear, s3_eqLinear, s3_discreteGraph],
    word: [s3_word_discrete, s3_word_pattern],
  },
  3.4: {
    name: 'Function Notation',
    skills: 'Evaluate f(a), solve f(x) = k, read graphs and tables, interpret f(a) = b',
    color: 'var(--s4)',
    gens: [n_eval, n_readGraph, n_solveGraph, n_solveAlg, n_table, n_subst],
    word: [n_interpret, s4_word_rule],
  },
  3.5: {
    name: 'Standard Form',
    skills: 'Intercepts of Ax + By = C, horizontal and vertical lines, rewriting equations',
    color: 'var(--s5)',
    gens: [s5_intercepts, s5_graphMatch, s5_hv, s5_toSlope],
    word: [s5_word_budget],
  },
  3.6: {
    name: 'Slope-Intercept Form',
    skills:
      'Slope, y-intercept, y = mx + b from graphs and tables, parallel and perpendicular lines',
    color: 'var(--s6)',
    gens: [l_slopeGraph, l_yintGraph, l_eqGraph, l_slope2pts, l_table, l_parallel],
    word: [l_word],
  },
  3.7: {
    name: 'Transformations of Linear Functions',
    skills: 'Translations, reflections, stretches and shrinks',
    color: 'var(--s7)',
    gens: [s7_describe, s7_graph, s7_rule],
    word: [s7_word],
  },
  3.8: {
    name: 'Graphing Absolute Value Functions',
    skills: 'Vertex, g(x) = a|x − h| + k, transformations of |x|, domain and range',
    color: 'var(--s8)',
    gens: [s8_vertex, s8_graphEq, s8_describe, s8_range],
    word: [s8_word_thermo, s8_word_bounce],
  },
};
export default SEC;
