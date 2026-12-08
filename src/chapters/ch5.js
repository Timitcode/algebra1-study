/**
 * Chapter 5: Solving Systems of Linear Equations.
 * Default export: an object keyed by section id ("5.1", ...). Each section lists
 * question generators (gens) and word-problem generators (word).
 */
import { mk } from '../engine/choices.js';
import { V, coefX, fracH, fx, linE, ptH, sn, stdH, yEq } from '../engine/format.js';
import { gcd, isInt, lcm } from '../engine/math.js';
import { R, nz, pick, rand, shuffle } from '../engine/random.js';
import { Gfn, Ghalf, Gpt, Gseg, graphSVG, niceCeil } from '../render/graph.js';

const L = (a, b, v = 'x') => linE(a, 1, b, v);
const OPH = { '<': '&lt;', '<=': '≤', '>': '&gt;', '>=': '≥' },
  FLIP = { '<': '>', '<=': '>=', '>': '<', '>=': '<=' },
  TOG = { '<': '<=', '<=': '<', '>': '>=', '>=': '>' };
const tst = (o, v, c) =>
  o === '<' ? v < c - 1e-9 : o === '<=' ? v <= c + 1e-9 : o === '>' ? v > c + 1e-9 : v >= c - 1e-9;
const strict = (o) => o === '<' || o === '>';
const card = (title, big, body) => ({ type: 'card', title, big, body });
const sysH = (rows) =>
  `<span class="pw"><span class="pw-b" style="font-size:2.4em">{</span><span class="pw-r">${rows.map((r) => `<span>${r}</span>`).join('')}</span></span>`;
const eqStd = (A, B, C) => {
  if (A < 0 || (A === 0 && B < 0)) {
    A = -A;
    B = -B;
    C = -C;
  }
  return stdH(A, B, C);
};
const P = (x, y) => ptH(x, y);
const SLS = [
  [1, 1],
  [2, 1],
  [3, 1],
  [-1, 1],
  [-2, 1],
  [-3, 1],
  [1, 2],
  [-1, 2],
  [1, 3],
  [-1, 3],
  [3, 2],
  [-3, 2],
];
const yIn = (o, n, d, b) => `${V('y')} ${OPH[o]} ${linE(n, d, b)}`;
const sameish = (n1, d1, n2, d2) => n1 * d2 === n2 * d1;
function twoLines(lim = 5) {
  let n1,
    d1,
    n2,
    d2,
    x0,
    y0,
    b1,
    b2,
    g = 0;
  do {
    [n1, d1] = pick(SLS);
    [n2, d2] = pick(SLS);
    x0 = R(-lim, lim);
    y0 = R(-lim, lim);
    b1 = y0 - (n1 / d1) * x0;
    b2 = y0 - (n2 / d2) * x0;
    g++;
  } while (
    g < 500 &&
    (sameish(n1, d1, n2, d2) ||
      !isInt(b1) ||
      !isInt(b2) ||
      Math.abs(b1) > 8 ||
      Math.abs(b2) > 8 ||
      (x0 === 0 && y0 === 0))
  );
  return { n1, d1, n2, d2, x0, y0, b1, b2 };
}
function stdThru(x0, y0, avoid) {
  let A, B;
  do {
    A = nz(-5, 5);
    B = nz(-5, 5);
    if (A < 0) {
      A = -A;
      B = -B;
    }
  } while (gcd(A, B) !== 1 || (avoid && avoid(A, B)));
  return { A, B, C: A * x0 + B * y0 };
}

/* ---------- 5.1 Solving Systems by Graphing ---------- */
function s51_check() {
  const x0 = nz(-6, 6),
    y0 = nz(-6, 6),
    m1 = nz(-3, 3),
    b1 = y0 - m1 * x0;
  const { A, B, C } = stdThru(x0, y0, (A, B) => -A * 1 === m1 * B);
  const kind = pick(['both', 'first', 'second', 'neither']);
  let px, py;
  if (kind === 'both') {
    px = x0;
    py = y0;
  } else if (kind === 'first') {
    const t = nz(-3, 3);
    px = x0 + t;
    py = m1 * px + b1;
  } else if (kind === 'second') {
    const t = nz(-2, 2);
    px = x0 + B * t;
    py = y0 - A * t;
  } else {
    do {
      px = R(-7, 7);
      py = R(-7, 7);
    } while (py === m1 * px + b1 || A * px + B * py === C);
  }
  const ok1 = py === m1 * px + b1,
    ok2 = A * px + B * py === C;
  const S = {
    both: 'Yes. It satisfies both equations.',
    first: 'No. It satisfies only the first equation.',
    second: 'No. It satisfies only the second equation.',
    neither: 'No. It satisfies neither equation.',
  };
  const right = ok1 && ok2 ? S.both : ok1 ? S.first : ok2 ? S.second : S.neither;
  const m = mk(right, Object.values(S), () => S.neither);
  const e1 = yEq(m1, 1, b1),
    e2 = eqStd(A, B, C);
  return {
    skill: 'Checking solutions',
    prompt: `Is ${P(px, py)} a solution of the system ${sysH([e1, e2])}?`,
    vis: card(
      'A solution of a system',
      'makes <b>every</b> equation true',
      'Substitute the point into each equation.',
    ),
    rvis: {
      type: 'graph',
      win: [-10, 10, -10, 10],
      items: [
        Gfn((x) => m1 * x + b1),
        Gfn((x) => (C - A * x) / B, 'curve2'),
        Gpt(px, py, P(px, py)),
      ],
      reveal: [],
    },
    ...m,
    explain: `Equation 1: ${sn(m1)}(${sn(px)}) ${b1 < 0 ? '−' : '+'} ${Math.abs(b1)} = ${sn(m1 * px + b1)}, which ${ok1 ? 'equals' : 'does not equal'} ${sn(py)}. Equation 2: ${sn(A)}(${sn(px)}) ${B < 0 ? '−' : '+'} ${Math.abs(B)}(${sn(py)}) = ${sn(A * px + B * py)}, which ${ok2 ? 'equals' : 'does not equal'} ${sn(C)}. ${ok1 && ok2 ? 'Both are true, so it is a solution.' : 'A solution must make both equations true.'}`,
  };
}
function s51_graph() {
  const t = twoLines(5);
  const f1 = (x) => (t.n1 / t.d1) * x + t.b1,
    f2 = (x) => (t.n2 / t.d2) * x + t.b2;
  const m = mk(P(t.x0, t.y0), [P(t.y0, t.x0), P(0, t.b1), P(t.x0, -t.y0), P(-t.x0, t.y0)], () =>
    P(t.x0 + 1, t.y0),
  );
  return {
    skill: 'Solving by graphing',
    prompt: `The graph shows the system ${sysH([yEq(t.n1, t.d1, t.b1), yEq(t.n2, t.d2, t.b2)])}. What is the solution?`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn(f1), Gfn(f2, 'curve2')],
      reveal: [Gpt(t.x0, t.y0, P(t.x0, t.y0))],
    },
    ...m,
    explain: `The solution is the point where the lines <b>intersect</b>: ${P(t.x0, t.y0)}. Check: ${sn(t.y0)} = ${fracH(t.n1, t.d1)}(${sn(t.x0)}) ${t.b1 < 0 ? '−' : '+'} ${Math.abs(t.b1)} ✓ and ${sn(t.y0)} = ${fracH(t.n2, t.d2)}(${sn(t.x0)}) ${t.b2 < 0 ? '−' : '+'} ${Math.abs(t.b2)} ✓.`,
  };
}
function s51_solve() {
  const t = twoLines(4);
  const f1 = (x) => (t.n1 / t.d1) * x + t.b1,
    f2 = (x) => (t.n2 / t.d2) * x + t.b2;
  const m = mk(
    P(t.x0, t.y0),
    [P(t.y0, t.x0), P(0, t.b2), P(-t.x0, -t.y0), P(t.x0 + t.d1, t.y0 + t.n1)],
    () => P(t.x0, t.y0 + 1),
  );
  return {
    skill: 'Graph, then solve',
    prompt: `Solve the system by graphing: ${sysH([yEq(t.n1, t.d1, t.b1), yEq(t.n2, t.d2, t.b2)])}`,
    vis: card(
      'Steps',
      'graph both lines → find the crossing point',
      'Use each y-intercept and slope. Check the point in both equations.',
    ),
    rvis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn(f1), Gfn(f2, 'curve2'), Gpt(0, t.b1, null, 'dot'), Gpt(0, t.b2, null, 'dot')],
      reveal: [Gpt(t.x0, t.y0, P(t.x0, t.y0))],
    },
    ...m,
    explain: `Line 1 starts at (0, ${sn(t.b1)}) with slope ${fracH(t.n1, t.d1)}. Line 2 starts at (0, ${sn(t.b2)}) with slope ${fracH(t.n2, t.d2)}. They cross at ${P(t.x0, t.y0)}, so that is the solution. (${P(t.x0 + t.d1, t.y0 + t.n1)} is on line 1 only.)`,
  };
}

/* ---------- shared word problems (5.1–5.3) ---------- */
const SYSW = [
  () => {
    const c = pick([6, 8, 10, 12]),
      a = c + pick([4, 6, 8, 10]);
    let n1, m1, n2, m2;
    do {
      n1 = R(2, 9);
      m1 = R(2, 9);
      n2 = R(2, 9);
      m2 = R(2, 9);
    } while (n1 * m2 === n2 * m1);
    return {
      s: `A museum sells ${n1} child tickets and ${m1} adult tickets for $${n1 * c + m1 * a}. Later it sells ${n2} child tickets and ${m2} adult tickets for $${n2 * c + m2 * a}.`,
      q: 'Find the price of one child ticket and one adult ticket.',
      x: c,
      y: a,
      ans: (x, y) => `Child $${x}, adult $${y}`,
      e: [
        `${n1}${V('x')} + ${m1}${V('y')} = ${n1 * c + m1 * a}`,
        `${n2}${V('x')} + ${m2}${V('y')} = ${n2 * c + m2 * a}`,
      ],
      l: [
        [n1, m1, n1 * c + m1 * a],
        [n2, m2, n2 * c + m2 * a],
      ],
      xd: 'child ticket price',
      yd: 'adult ticket price',
      how: 'elim',
    };
  },
  () => {
    const s = pick([4, 5, 6]),
      l = s + pick([2, 3]),
      x = R(10, 30),
      y = R(8, 25);
    return {
      s: `You sell small smoothies for $${s} and large smoothies for $${l}. You sell ${x + y} smoothies in all and collect $${s * x + l * y}.`,
      q: 'How many of each size did you sell?',
      x,
      y,
      ans: (a, b) => `${a} small, ${b} large`,
      e: [`${V('x')} + ${V('y')} = ${x + y}`, `${s}${V('x')} + ${l}${V('y')} = ${s * x + l * y}`],
      l: [
        [1, 1, x + y],
        [s, l, s * x + l * y],
      ],
      xd: 'number of small smoothies',
      yd: 'number of large smoothies',
      how: 'sub',
    };
  },
  () => {
    let y, x;
    do {
      y = pick([4, 6, 8, 10, 12]);
      x = (100 - 5 * y) / 2;
    } while (x - y <= 0);
    const k = x - y;
    return {
      s: `A test is worth 100 points. Each problem is worth either 2 points or 5 points. The number of 5-point problems is ${k} less than the number of 2-point problems.`,
      q: 'How many problems of each type are on the test?',
      x,
      y,
      ans: (a, b) => `${a} two-point, ${b} five-point`,
      e: [`2${V('x')} + 5${V('y')} = 100`, `${V('y')} = ${V('x')} − ${k}`],
      l: [
        [2, 5, 100],
        [-1, 1, -k],
      ],
      xd: 'number of 2-point problems',
      yd: 'number of 5-point problems',
      how: 'sub',
    };
  },
  () => {
    const r1 = pick([8, 9, 10]),
      r2 = pick([5, 6, 7]),
      x = R(10, 30),
      y = R(8, 25);
    return {
      s: `An elliptical trainer burns ${r1} calories per minute and a stationary bike burns ${r2} calories per minute. You exercise for ${x + y} minutes and burn ${r1 * x + r2 * y} calories.`,
      q: 'How many minutes did you spend on each machine?',
      x,
      y,
      ans: (a, b) => `${a} min elliptical, ${b} min bike`,
      e: [
        `${V('x')} + ${V('y')} = ${x + y}`,
        `${r1}${V('x')} + ${r2}${V('y')} = ${r1 * x + r2 * y}`,
      ],
      l: [
        [1, 1, x + y],
        [r1, r2, r1 * x + r2 * y],
      ],
      xd: 'minutes on the elliptical',
      yd: 'minutes on the bike',
      how: 'sub',
    };
  },
  () => {
    const fee = pick([15, 18, 20, 22]),
      q = pick([4, 5, 6]);
    const a = R(4, 5),
      b = a + R(2, 3);
    return {
      s: `A service center charges a fee plus a price per quart of oil. Customer A gets ${a} quarts and pays $${fee + q * a}. Customer B gets ${b} quarts and pays $${fee + q * b}.`,
      q: 'Find the fee and the price per quart.',
      x: fee,
      y: q,
      ans: (x, y) => `Fee $${x}, $${y} per quart`,
      e: [
        `${V('x')} + ${a}${V('y')} = ${fee + q * a}`,
        `${V('x')} + ${b}${V('y')} = ${fee + q * b}`,
      ],
      l: [
        [1, a, fee + q * a],
        [1, b, fee + q * b],
      ],
      xd: 'fee',
      yd: 'price per quart',
      how: 'elim',
    };
  },
  () => {
    const big = pick([30, 35, 40]),
      sm = pick([20, 25]);
    let n1, m1, n2, m2;
    do {
      n1 = R(2, 5);
      m1 = R(1, 4);
      n2 = R(1, 4);
      m2 = R(2, 5);
    } while (n1 * m2 === n2 * m1);
    return {
      s: `A business buys large and small delivery vans for two locations. Location A gets ${n1} large and ${m1} small vans for $${n1 * big + m1 * sm},000. Location B gets ${n2} large and ${m2} small vans for $${n2 * big + m2 * sm},000.`,
      q: 'What is the cost of each type of van?',
      x: big,
      y: sm,
      ans: (x, y) => `Large $${x},000, small $${y},000`,
      e: [
        `${n1}${V('x')} + ${m1}${V('y')} = ${n1 * big + m1 * sm}`,
        `${n2}${V('x')} + ${m2}${V('y')} = ${n2 * big + m2 * sm}`,
      ],
      l: [
        [n1, m1, n1 * big + m1 * sm],
        [n2, m2, n2 * big + m2 * sm],
      ],
      xd: 'cost of a large van (thousands)',
      yd: 'cost of a small van (thousands)',
      how: 'elim',
    };
  },
];
function sysWord(method) {
  let c;
  do {
    c = pick(SYSW)();
  } while (method === 'sub' && !(c.how === 'sub' || c.l[0][0] === 1));
  const { x, y } = c;
  const [[a1, b1, c1], [a2, b2, c2]] = c.l;
  const m = mk(c.ans(x, y), [c.ans(y, x), c.ans(x + 1, y - 1), c.ans(x - 1, y + 2)], () =>
    c.ans(x + 2, y),
  );
  const intro = `Let ${V('x')} be the ${c.xd} and ${V('y')} the ${c.yd}. The system is ${sysH(c.e)}`;
  let how;
  if (method === 'graph')
    how = `Graph both equations. They intersect at ${P(x, y)}, so ${V('x')} = ${x} and ${V('y')} = ${y}.`;
  else if (method === 'sub' || (method === 'any' && c.how === 'sub')) {
    if (b2 === 1 && a2 === -1) {
      const k = -c2;
      how = `Substitute ${V('y')} = ${V('x')} − ${k} into the first equation: ${a1}${V('x')} + ${b1}(${V('x')} − ${k}) = ${c1}. Then ${a1 + b1}${V('x')} − ${b1 * k} = ${c1}, so ${a1 + b1}${V('x')} = ${c1 + b1 * k} and ${V('x')} = ${x}. Then ${V('y')} = ${x} − ${k} = ${y}.`;
    } else if (a1 === 1 && b1 === 1)
      how = `Solve the first equation for ${V('y')}: ${V('y')} = ${c1} − ${V('x')}. Substitute into the second: ${a2}${V('x')} + ${b2}(${c1} − ${V('x')}) = ${c2}, so ${a2 - b2}${V('x')} = ${c2 - b2 * c1} and ${V('x')} = ${x}. Then ${V('y')} = ${c1} − ${x} = ${y}.`;
    else if (a1 === 1 && a2 === 1)
      how = `Solve the first equation for ${V('x')}: ${V('x')} = ${c1} − ${b1}${V('y')}. Substitute into the second: (${c1} − ${b1}${V('y')}) + ${b2}${V('y')} = ${c2}, so ${b2 - b1}${V('y')} = ${c2 - c1} and ${V('y')} = ${y}. Then ${V('x')} = ${c1} − ${b1}(${y}) = ${x}.`;
    else
      how = `Solve one equation for a variable and substitute into the other. The solution is ${V('x')} = ${x}, ${V('y')} = ${y}.`;
  } else {
    const g = lcm(Math.abs(b1), Math.abs(b2)),
      k1 = g / b1,
      k2 = g / b2;
    how = `To eliminate ${V('y')}, ${k1 === 1 && k2 === 1 ? 'notice both' : `multiply ${[k1 > 1 ? `the first equation by ${k1}` : '', k2 > 1 ? `the second equation by ${k2}` : ''].filter(Boolean).join(' and ')} so both`} ${V('y')}-terms are ${g}${V('y')}. Subtract: ${sn(a1 * k1 - a2 * k2)}${V('x')} = ${sn(c1 * k1 - c2 * k2)}, so ${V('x')} = ${x}. Substitute back to get ${V('y')} = ${y}.`;
  }
  return {
    skill:
      method === 'graph'
        ? 'Systems in context'
        : method === 'sub'
          ? 'Substitution in context'
          : 'Elimination in context',
    prompt: `${c.s} ${c.q}`,
    vis: card(
      'Set up a system',
      'one unknown → x, the other → y',
      'Write one equation for each fact you are given.',
    ),
    rvis: {
      type: 'graph',
      win: [0, niceCeil(Math.max(x, y) * 1.6), 0, niceCeil(Math.max(x, y) * 1.6)],
      xTitle: c.xd,
      yTitle: c.yd,
      items: [Gfn((t) => (c1 - a1 * t) / b1), Gfn((t) => (c2 - a2 * t) / b2, 'curve2')],
      reveal: [Gpt(x, y, P(x, y))],
    },
    ...m,
    explain: `${intro}. ${how} Check: ${a1}(${x}) + ${b1}(${y}) = ${a1 * x + b1 * y} ✓ and ${a2}(${x}) + ${b2}(${y}) = ${a2 * x + b2 * y} ✓.`,
  };
}
const s51_word = () => sysWord('graph'),
  s52_word = () => sysWord('sub'),
  s53_word = () => sysWord('elim');

/* ---------- 5.2 Substitution ---------- */
function s52_solve() {
  const x0 = nz(-6, 6),
    y0 = nz(-6, 6);
  const solvedX = rand() < 0.3;
  let e1, sub, A, B, C, m, b, wrongOn1;
  if (!solvedX) {
    m = nz(-4, 4);
    b = y0 - m * x0;
    ({ A, B, C } = stdThru(x0, y0, (A, B) => A + B * m === 0));
    e1 = yEq(m, 1, b);
    sub = `Substitute ${L(m, b)} for ${V('y')} in the second equation: ${coefX(A, 1, 'x')} ${B < 0 ? '−' : '+'} ${Math.abs(B)}(${L(m, b)}) = ${sn(C)}. Simplify: ${L(A + B * m, B * b)} = ${sn(C)}, so ${coefX(A + B * m, 1, 'x')} = ${sn(C - B * b)} and ${V('x')} = ${sn(x0)}. Then ${V('y')} = ${sn(m)}(${sn(x0)}) ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${sn(y0)}.`;
    wrongOn1 = P(x0 + 1, m * (x0 + 1) + b);
  } else {
    m = nz(-4, 4);
    b = x0 - m * y0;
    ({ A, B, C } = stdThru(x0, y0, (A, B) => A * m + B === 0));
    e1 = `${V('x')} = ${L(m, b, 'y')}`;
    sub = `Substitute ${L(m, b, 'y')} for ${V('x')} in the second equation: ${sn(A)}(${L(m, b, 'y')}) ${B < 0 ? '−' : '+'} ${Math.abs(B)}${V('y')} = ${sn(C)}. Simplify: ${L(A * m + B, A * b, 'y')} = ${sn(C)}, so ${V('y')} = ${sn(y0)}. Then ${V('x')} = ${sn(m)}(${sn(y0)}) ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${sn(x0)}.`;
    wrongOn1 = P(m * (y0 + 1) + b, y0 + 1);
  }
  const mm = mk(P(x0, y0), [P(y0, x0), wrongOn1, P(-x0, y0), P(x0, -y0)], () => P(x0 + 1, y0 + 1));
  return {
    skill: 'Solving by substitution',
    prompt: `Solve the system by substitution: ${sysH([e1, eqStd(A, B, C)])}`,
    vis: card(
      'Substitution',
      'replace a variable with an equal expression',
      'One equation is already solved for a variable. Substitute it into the other one.',
    ),
    rvis: {
      type: 'graph',
      win: [-10, 10, -10, 10],
      items: [
        solvedX ? Gfn((x) => (x - b) / m) : Gfn((x) => m * x + b),
        Gfn((x) => (C - A * x) / B, 'curve2'),
      ],
      reveal: [Gpt(x0, y0, P(x0, y0))],
    },
    ...mm,
    explain: sub,
  };
}
function s52_setup() {
  const x0 = nz(-5, 5),
    y0 = nz(-5, 5),
    m = nz(-4, 4),
    b = nz(-8, 8);
  const { A, B, C } = stdThru(x0, y0, (A, B) => A + B * m === 0);
  const Ax = coefX(A, 1, 'x'),
    Bn = Math.abs(B) === 1 ? '' : Math.abs(B);
  const Bs = `${B < 0 ? '−' : '+'} ${Bn}`;
  const right = `${Ax} ${Bs}(${L(m, b)}) = ${sn(C)}`;
  const opts = [
    `${A === 1 ? '' : sn(A)}(${L(m, b)}) ${Bs}${V('y')} = ${sn(C)}`,
    `${Ax} ${Bs}${L(m, b)} = ${sn(C)}`,
    `${Ax} ${Bs}(${L(m, -b)}) = ${sn(C)}`,
  ];
  const mm = mk(right, opts, () => `${Ax} ${Bs}(${L(-m, b)}) = ${sn(C)}`);
  return {
    skill: 'Setting up substitution',
    prompt: `To solve ${sysH([yEq(m, 1, b), eqStd(A, B, C)])} by substitution, which equation should you write next?`,
    vis: card('Substitution', 'y = … → put (…) where y is', ''),
    ...mm,
    explain: `The first equation says ${V('y')} = ${L(m, b)}, so replace ${V('y')} in the second equation with (${L(m, b)}). Keep the parentheses so ${B < 0 ? '−' : ''}${Math.abs(B) === 1 ? 'the sign' : Math.abs(B)} multiplies <b>both</b> terms: ${right}.`,
  };
}

/* ---------- 5.3 Elimination ---------- */
function elimSys() {
  let x0, y0, a1, b1, a2, b2, f;
  do {
    x0 = nz(-6, 6);
    y0 = nz(-6, 6);
    const t = pick(['add', 'sub', 'mul', 'mul']);
    b2 = nz(-4, 4);
    f = t === 'add' ? 1 : t === 'sub' ? -1 : pick([2, 3, -2, -3]);
    if (Math.abs(f) > 1 && Math.abs(b2) > 2) b2 = b2 > 0 ? 1 : -1;
    b1 = -f * b2;
    a1 = nz(-6, 6);
    a2 = nz(-5, 5);
  } while (
    a1 * b2 - a2 * b1 === 0 ||
    Math.abs(b1) > 9 ||
    (Math.abs(f) === 1 && rand() < 0.3 && false)
  );
  const c1 = a1 * x0 + b1 * y0,
    c2 = a2 * x0 + b2 * y0;
  return { x0, y0, a1, b1, a2, b2, c1, c2, f };
}
const eqR = (a, b, c) =>
  `${coefX(a, 1, 'x')} ${b < 0 ? '−' : '+'} ${coefX(Math.abs(b), 1, 'y')} = ${sn(c)}`;
const fDesc = (f) =>
  f === 1
    ? 'Add the equations'
    : f === -1
      ? 'Subtract Equation 2 from Equation 1'
      : f > 0
        ? `Multiply Equation 2 by ${f}, then add the equations`
        : `Multiply Equation 2 by ${-f}, then subtract it from Equation 1`;
function s53_solve() {
  const s = elimSys();
  const nx = s.a1 + s.f * s.a2,
    nc = s.c1 + s.f * s.c2;
  const m = mk(
    P(s.x0, s.y0),
    [P(s.y0, s.x0), P(-s.x0, s.y0), P(s.x0, -s.y0), P(s.x0, s.y0 + 1)],
    () => P(s.x0 + 1, s.y0),
  );
  return {
    skill: 'Solving by elimination',
    prompt: `Solve the system by elimination: ${sysH([eqR(s.a1, s.b1, s.c1), eqR(s.a2, s.b2, s.c2)])}`,
    vis: card(
      'Elimination',
      'make one variable cancel',
      'Add or subtract the equations (multiplying first if needed) so x or y disappears.',
    ),
    rvis: {
      type: 'graph',
      win: [-10, 10, -10, 10],
      items: [Gfn((x) => (s.c1 - s.a1 * x) / s.b1), Gfn((x) => (s.c2 - s.a2 * x) / s.b2, 'curve2')],
      reveal: [Gpt(s.x0, s.y0, P(s.x0, s.y0))],
    },
    ...m,
    explain: `${fDesc(s.f)} to eliminate ${V('y')}: ${coefX(nx, 1, 'x')} = ${sn(nc)}, so ${V('x')} = ${sn(s.x0)}. Substitute into Equation 1: ${sn(s.a1)}(${sn(s.x0)}) ${s.b1 < 0 ? '−' : '+'} ${Math.abs(s.b1)}${V('y')} = ${sn(s.c1)}, so ${V('y')} = ${sn(s.y0)}. The solution is ${P(s.x0, s.y0)}.`,
  };
}
function s53_step() {
  const s = elimSys();
  const f = s.f;
  const right = fDesc(f);
  const alt =
    f === 1
      ? 'Subtract Equation 2 from Equation 1'
      : f === -1
        ? 'Add the equations'
        : f > 0
          ? `Multiply Equation 2 by ${f}, then subtract it from Equation 1`
          : `Multiply Equation 2 by ${-f}, then add the equations`;
  const m = mk(
    right,
    [
      alt,
      Math.abs(f) > 1 ? 'Add the equations' : `Multiply Equation 2 by 2, then add the equations`,
      `Multiply Equation 1 by ${Math.max(2, Math.abs(f))}, then add the equations`,
    ],
    () => 'Subtract Equation 2 from Equation 1',
  );
  return {
    skill: 'Choosing an elimination step',
    prompt: `Which step eliminates ${V('y')} from the system ${sysH([eqR(s.a1, s.b1, s.c1), eqR(s.a2, s.b2, s.c2)])}?`,
    vis: card(
      'Goal',
      'y-terms that add to 0',
      'Opposite coefficients → add. Equal coefficients → subtract.',
    ),
    ...m,
    explain: `The ${V('y')}-coefficients are ${sn(s.b1)} and ${sn(s.b2)}. ${Math.abs(f) > 1 ? `Multiplying Equation 2 by ${Math.abs(f)} makes its ${V('y')}-term ${sn(s.b2 * Math.abs(f))}${V('y')}. ` : ''}${f > 0 ? `Now the ${V('y')}-terms are opposites, so <b>add</b>` : `Now the ${V('y')}-terms are equal, so <b>subtract</b>`}: the ${V('y')}-terms cancel and you get ${coefX(s.a1 + f * s.a2, 1, 'x')} = ${sn(s.c1 + f * s.c2)}.`,
  };
}

/* ---------- 5.4 Special Systems ---------- */
const SPEC = {
  one: 'One solution',
  none: 'No solution',
  inf: 'Infinitely many solutions',
  two: 'Exactly two solutions',
};
function specSys(kind) {
  const [n, d] = pick(SLS);
  const b = nz(-5, 5),
    k = pick([2, 3, -2, -1]);
  let b2 = b,
    n2 = n,
    d2 = d;
  if (kind === 'none') {
    do {
      b2 = nz(-6, 6);
    } while (b2 === b);
  }
  if (kind === 'one') {
    do {
      [n2, d2] = pick(SLS);
    } while (sameish(n, d, n2, d2));
    b2 = nz(-5, 5);
  }
  const e1 = yEq(n, d, b);
  const e2 = kind === 'one' ? eqStd(-n2, d2, d2 * b2) : eqStd(-n * k, d * k, d * k * b2);
  return { n, d, b, n2, d2, b2, k, e1, e2 };
}
function s54_count() {
  const kind = pick(['one', 'none', 'inf']);
  const s = specSys(kind);
  const m = mk(SPEC[kind], Object.values(SPEC), () => SPEC.two);
  const why =
    kind === 'one'
      ? `The slopes are different (${fracH(s.n, s.d)} and ${fracH(s.n2, s.d2)}), so the lines cross exactly once: one solution.`
      : kind === 'none'
        ? `Solve the second equation for ${V('y')}: ${yEq(s.n, s.d, s.b2)}. Same slope (${fracH(s.n, s.d)}) but different y-intercepts (${sn(s.b)} and ${sn(s.b2)}), so the lines are <b>parallel</b>: no solution.`
        : `Solve the second equation for ${V('y')}: ${yEq(s.n, s.d, s.b)}. That is the <b>same line</b> as the first equation, so every point on it is a solution: infinitely many.`;
  return {
    skill: 'How many solutions?',
    prompt: `How many solutions does the system ${sysH([s.e1, s.e2])} have?`,
    vis: card(
      'Compare slopes and y-intercepts',
      'different slopes → 1 · same slope, different b → 0 · same line → ∞',
      '',
    ),
    rvis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [
        Gfn((x) => (s.n / s.d) * x + s.b),
        kind === 'one'
          ? Gfn((x) => (s.n2 / s.d2) * x + s.b2, 'curve2')
          : Gfn((x) => (s.n / s.d) * x + s.b2, 'curve2 dash'),
      ],
      reveal: [],
    },
    ...m,
    explain: why,
  };
}
function s54_graph() {
  const kind = pick(['one', 'none', 'inf']);
  const s = specSys(kind);
  const f1 = (x) => (s.n / s.d) * x + s.b,
    f2 = kind === 'one' ? (x) => (s.n2 / s.d2) * x + s.b2 : (x) => (s.n / s.d) * x + s.b2;
  const m = mk(SPEC[kind], Object.values(SPEC), () => SPEC.two);
  return {
    skill: 'Reading special systems',
    prompt: `The graph shows a system of two linear equations${kind === 'inf' ? ' (the pink dashed line lies on top of the teal line)' : ''}. How many solutions does it have?`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn(f1), Gfn(f2, kind === 'inf' ? 'curve2 dash' : 'curve2')],
      reveal: [],
    },
    ...m,
    explain:
      kind === 'one'
        ? 'The lines cross at exactly one point, so there is one solution.'
        : kind === 'none'
          ? 'The lines are parallel (same slope, different y-intercepts). They never meet, so there is no solution.'
          : 'Both equations graph as the same line. Every point on it is a solution, so there are infinitely many solutions.',
  };
}
function s54_solve() {
  const kind = pick(['one', 'none', 'inf']);
  let A,
    B,
    C,
    k,
    d = 0,
    x0,
    y0,
    e1,
    e2;
  do {
    A = nz(-5, 5);
    B = nz(-5, 5);
  } while (gcd(A, B) !== 1);
  k = pick([2, 3, -2, -3]);
  x0 = nz(-4, 4);
  y0 = nz(-4, 4);
  C = A * x0 + B * y0;
  if (kind === 'one') {
    let A2, B2;
    do {
      A2 = nz(-5, 5);
      B2 = nz(-5, 5);
    } while (A2 * B === A * B2);
    e1 = eqR(A, B, C);
    e2 = eqR(A2, B2, A2 * x0 + B2 * y0);
  } else {
    d = kind === 'none' ? nz(-6, 6) : 0;
    e1 = eqR(A, B, C);
    e2 = eqR(k * A, k * B, k * C + d);
  }
  const right = kind === 'one' ? P(x0, y0) : SPEC[kind];
  const m = mk(
    right,
    [SPEC.none, SPEC.inf, P(x0, y0), P(0, 0)].filter((v) => v !== right),
    () => P(y0, x0),
  );
  const ex =
    kind === 'one'
      ? `The ${V('x')}- and ${V('y')}-coefficients are not proportional, so the lines have different slopes and cross once. Eliminating a variable gives ${P(x0, y0)}. Check it in both equations.`
      : `Multiply Equation 1 by ${sn(k)}: ${eqR(k * A, k * B, k * C)}. Subtract Equation 2: the variables all cancel and you get 0 = ${sn(-d)}. ${d ? 'That is <b>false</b>, so there is no solution (the lines are parallel).' : 'That is <b>always true</b>, so there are infinitely many solutions (the equations are the same line).'}`;
  return {
    skill: 'Solving special systems',
    prompt: `Solve the system ${sysH([e1, e2])}.`,
    vis: card(
      'Watch for',
      '0 = 0 or 0 = a nonzero number',
      'If both variables cancel, check whether the statement left is true or false.',
    ),
    ...m,
    explain: ex,
  };
}
const SPW = [
  () => {
    const r = pick([3, 4, 5]),
      h = pick([1, 2]);
    return {
      s: `You and a friend both walk at ${r} miles per hour on the same trail. Your friend starts ${h} mile${h > 1 ? 's' : ''} ahead of you. Will you catch up?`,
      sys: [`${V('y')} = ${r}${V('x')}`, `${V('y')} = ${r}${V('x')} + ${h}`],
      k: 'none',
      ans: 'No solution: you never catch up.',
      why: `The distances are ${V('y')} = ${r}${V('x')} and ${V('y')} = ${r}${V('x')} + ${h}. Same slope, different y-intercepts, so the lines are parallel and never meet.`,
    };
  },
  () => {
    const f = pick([10, 15, 20]),
      m = pick([8, 10, 12]);
    return {
      s: `Streaming service A charges a $${f} sign-up fee plus $${m} per month. Service B charges $${m} per month plus a $${f} activation fee. When do they cost the same?`,
      sys: [`${V('y')} = ${m}${V('x')} + ${f}`, `${V('y')} = ${m}${V('x')} + ${f}`],
      k: 'inf',
      ans: 'Infinitely many solutions: they always cost the same.',
      why: `Both costs are ${V('y')} = ${m}${V('x')} + ${f}. The equations are the same line, so the costs are equal for every number of months.`,
    };
  },
  () => {
    const h1 = pick([10, 12]),
      h2 = h1 - pick([2, 3]),
      r = pick([1, 2]);
    return {
      s: `Candle A is ${h1} inches tall and candle B is ${h2} inches tall. Both burn ${r} inch${r > 1 ? 'es' : ''} per hour. When will they be the same height?`,
      sys: [
        `${V('y')} = ${h1} − ${r === 1 ? '' : r}${V('x')}`,
        `${V('y')} = ${h2} − ${r === 1 ? '' : r}${V('x')}`,
      ],
      k: 'none',
      ans: 'No solution: they are never the same height.',
      why: `Same rate (slope −${r}) but different starting heights, so the lines are parallel and never meet.`,
    };
  },
  () => {
    const f1 = pick([20, 30]),
      r1 = pick([12, 15]),
      r2 = r1 - pick([3, 5]),
      t = R(3, 8),
      f2 = f1 + (r1 - r2) * t;
    return {
      s: `Gym A charges $${f1} plus $${r1} per month. Gym B charges $${f2} plus $${r2} per month. When do they cost the same?`,
      sys: [`${V('y')} = ${r1}${V('x')} + ${f1}`, `${V('y')} = ${r2}${V('x')} + ${f2}`],
      k: 'one',
      ans: `One solution: after ${t} months.`,
      why: `The slopes are different, so the lines cross once. ${r1}${V('x')} + ${f1} = ${r2}${V('x')} + ${f2} gives ${r1 - r2}${V('x')} = ${f2 - f1}, so ${V('x')} = ${t}.`,
    };
  },
];
function s54_word() {
  const c = pick(SPW)();
  const opts = [
    'No solution: ' + (c.k === 'none' ? c.ans.split(': ')[1] : 'they never meet.'),
    'Infinitely many solutions: ' +
      (c.k === 'inf' ? c.ans.split(': ')[1] : 'they are always equal.'),
    c.k === 'one' ? c.ans : 'One solution: after 1 hour.',
    'One solution: at the start.',
  ];
  const m = mk(c.ans, opts, () => opts[3]);
  return {
    skill: 'Special systems in context',
    prompt: `${c.s}`,
    vis: card('The system', sysH(c.sys), 'Compare the slopes and y-intercepts.'),
    ...m,
    explain: c.why,
  };
}

/* ---------- 5.5 Solving Equations by Graphing ---------- */
function s55_linear() {
  let a, b, c, d, x0, y0;
  do {
    a = nz(-3, 3);
    c = nz(-3, 3);
    x0 = nz(-5, 5);
    b = R(-6, 6);
    y0 = a * x0 + b;
    d = y0 - c * x0;
  } while (a === c || Math.abs(y0) > 6 || Math.abs(d) > 8 || x0 === y0);
  const m = mk(
    `${V('x')} = ${sn(x0)}`,
    [`${V('x')} = ${sn(y0)}`, `${V('x')} = ${sn(-x0)}`, `${V('x')} = ${sn(b)}`],
    () => `${V('x')} = ${sn(x0 + 1)}`,
  );
  return {
    skill: 'Solving equations by graphing',
    prompt: `The graph shows ${V('y')} = ${L(a, b)} and ${V('y')} = ${L(c, d)}. Use it to solve ${L(a, b)} = ${L(c, d)}.`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [Gfn((x) => a * x + b), Gfn((x) => c * x + d, 'curve2')],
      reveal: [Gpt(x0, y0, P(x0, y0)), Gseg(x0, y0, x0, 0, 'guide')],
    },
    ...m,
    explain: `The lines intersect at ${P(x0, y0)}. The solution of the equation is the <b>x-coordinate</b>, ${V('x')} = ${sn(x0)}, because that is where both sides have the same value (${sn(y0)}). Check: ${sn(a * x0 + b)} = ${sn(c * x0 + d)} ✓.`,
  };
}
function s55_abs() {
  let h,
    m,
    b,
    sols,
    g = 0;
  do {
    h = R(-4, 4);
    m = pick([0, 0, 2, -2, 3, -3]);
    b = R(-2, 6);
    const c1 = (b + h) / (1 - m),
      c2 = (h - b) / (1 + m);
    sols = [c1, c2].filter((x) => m * x + b >= 0 && isFinite(x));
    g++;
    if (sols.some((x) => !isInt(x))) sols = null;
  } while (g < 500 && (!sols || !sols.length || sols.some((x) => Math.abs(x) > 7)));
  sols = [...new Set(sols)].sort((p, q) => p - q);
  const SH = (a) => (a.length ? a.map((v) => `${V('x')} = ${sn(v)}`).join(' and ') : 'No solution');
  const m2 = mk(
    SH(sols),
    [SH(sols.map((v) => -v)), SH([sols[0]]), SH(sols.map((v) => m * v + b)), 'No solution'],
    () => SH([sols[0] + 1]),
  );
  return {
    skill: 'Absolute value equations by graphing',
    prompt: `Use the graph to solve |${L(1, -h)}| = ${L(m, b)}.`,
    vis: {
      type: 'graph',
      win: [-8, 8, -4, 12],
      items: [Gfn((x) => Math.abs(x - h)), Gfn((x) => m * x + b, 'curve2')],
      reveal: sols.map((v) => Gpt(v, m * v + b, P(v, m * v + b))),
    },
    ...m2,
    explain: `Graph ${V('y')} = |${L(1, -h)}| (the V) and ${V('y')} = ${L(m, b)}. They meet at ${sols.map((v) => P(v, m * v + b)).join(' and ')}, so ${SH(sols)}. ${sols.length === 1 ? 'They cross only once.' : 'Each intersection gives one solution.'}`,
  };
}
const BAL = [
  () => {
    let h1, r1, h2, r2, t;
    do {
      h1 = 10 * R(1, 8);
      r1 = pick([10, 15, 20]);
      r2 = pick([5, 10, 15]);
      t = R(2, 8);
      h2 = h1 + (r1 + r2) * t;
    } while (h2 > 300);
    return {
      s: `Hot-air balloon A is ${h1} feet high and rises ${r1} feet per minute. Balloon B is ${h2} feet high and descends ${r2} feet per minute. Their heights are ${fx('f')} = ${r1}${V('x')} + ${h1} and ${fx('g')} = −${r2}${V('x')} + ${h2}.`,
      q: 'After how many minutes are the balloons at the same height?',
      t,
      f: (x) => r1 * x + h1,
      g: (x) => -r2 * x + h2,
      u: 'minutes',
      xT: 'minutes',
      yT: 'height (ft)',
    };
  },
  () => {
    let a, ra, b, rb, t;
    do {
      a = pick([20, 24, 30]);
      ra = pick([2, 3]);
      rb = ra - 1;
      t = R(2, 8);
      b = a - (ra - rb) * t;
    } while (b <= 0 || a - ra * t <= 1);
    return {
      s: `Candle A is ${a} cm tall and burns ${ra} cm per hour. Candle B is ${b} cm tall and burns ${rb} cm per hour. Their heights are ${fx('f')} = −${ra}${V('x')} + ${a} and ${fx('g')} = −${rb === 1 ? '' : rb}${V('x')} + ${b}.`,
      q: 'After how many hours are the candles the same height?',
      t,
      f: (x) => -ra * x + a,
      g: (x) => -rb * x + b,
      u: 'hours',
      xT: 'hours',
      yT: 'height (cm)',
    };
  },
];
function s55_word() {
  const c = pick(BAL)();
  const val = c.f(c.t);
  const U = (v) => `${v} ${v === 1 ? c.u.slice(0, -1) : c.u}`;
  const m = mk(U(c.t), [U(val), U(c.t + 1), U(Math.max(1, c.t - 2))], () => U(c.t + 2));
  const xm = niceCeil(c.t * 1.8),
    ym = niceCeil(Math.max(c.f(0), c.g(0), c.f(xm), c.g(xm), val) * 1.1);
  return {
    skill: 'Solving equations by graphing in context',
    prompt: `${c.s} ${c.q}`,
    vis: {
      type: 'graph',
      win: [0, xm, 0, ym],
      xTitle: c.xT,
      yTitle: c.yT,
      items: [Gfn(c.f, 'curve', 0, xm), Gfn(c.g, 'curve2', 0, xm)],
      reveal: [Gpt(c.t, val, P(c.t, val))],
    },
    ...m,
    explain: `Solve ${fx('f')} = ${fx('g')} by finding where the graphs intersect: ${P(c.t, val)}. The <b>x-coordinate</b> is the answer: after ${c.t} ${c.u}, both are at ${val}.`,
  };
}

/* ---------- 5.6 Linear Inequalities in Two Variables ---------- */
function halfSpec() {
  const [n, d] = pick([
    [1, 1],
    [2, 1],
    [-1, 1],
    [-2, 1],
    [1, 2],
    [-1, 2],
    [3, 1],
    [-3, 1],
    [0, 1],
  ]);
  const b = nz(-4, 4),
    o = pick(['<', '<=', '>', '>=']);
  return { n, d, b, o, f: (x) => (n / d) * x + b };
}
const halfItems = (h, cls = 'shade', xr) => [
  Ghalf(h.n / h.d, h.b, h.o[0] === '>', cls, xr),
  Gfn(
    h.f,
    strict(h.o)
      ? cls === 'shade'
        ? 'curve dash'
        : 'curve2 dash'
      : cls === 'shade'
        ? 'curve'
        : 'curve2',
  ),
];
function s56_check() {
  const h = halfSpec();
  const pts = [];
  for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) pts.push([x, y]);
  const yes = shuffle(pts.filter(([x, y]) => tst(h.o, y, h.f(x)) && Math.abs(y - h.f(x)) > 0.5)),
    no = shuffle(pts.filter(([x, y]) => !tst(h.o, y, h.f(x))));
  const on = pts.filter(([x, y]) => Math.abs(y - h.f(x)) < 1e-9);
  const right = yes[0],
    wrongs = strict(h.o) && on.length ? [pick(on), ...no.slice(0, 2)] : no.slice(0, 3);
  const m = mk(
    P(...right),
    wrongs.map((p) => P(...p)),
    () => P(...no[3]),
  );
  return {
    skill: 'Checking solutions',
    prompt: `Which ordered pair is a solution of ${yIn(h.o, h.n, h.d, h.b)}?`,
    vis: card('Check', 'substitute x and y', 'The point is a solution if the inequality is true.'),
    rvis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [...halfItems(h), Gpt(right[0], right[1], P(...right))],
      reveal: [],
    },
    ...m,
    explain: `Substitute ${P(...right)}: ${sn(right[1])} ${OPH[h.o]} ${fracH(h.n, h.d) === '0' ? '' : `${fracH(h.n, h.d)}(${sn(right[0])}) ${h.b < 0 ? '−' : '+'} `}${fracH(h.n, h.d) === '0' ? sn(h.b) : Math.abs(h.b)} → ${sn(right[1])} ${OPH[h.o]} ${sn(h.f(right[0]))}, which is true. Each of the other points makes it false${strict(h.o) ? ' (a point on a dashed boundary is not a solution)' : ''}.`,
  };
}
function s56_fromGraph() {
  const h = halfSpec();
  const m = mk(
    yIn(h.o, h.n, h.d, h.b),
    [
      yIn(TOG[h.o], h.n, h.d, h.b),
      yIn(FLIP[h.o], h.n, h.d, h.b),
      yIn(FLIP[TOG[h.o]], h.n, h.d, h.b),
    ],
    () => yIn(h.o, h.n, h.d, h.b + 1),
  );
  return {
    skill: 'Reading inequality graphs',
    prompt: `Which inequality is represented by the graph?`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: halfItems(h),
      reveal: [Gpt(0, h.b, P(0, h.b), 'pdot', { anchor: 'end', dx: -9 })],
    },
    ...m,
    explain: `The boundary line is ${V('y')} = ${linE(h.n, h.d, h.b)}. It is ${strict(h.o) ? '<b>dashed</b>, so points on it are not included (&lt; or &gt;)' : '<b>solid</b>, so points on it are included (≤ or ≥)'}. The shading is ${h.o[0] === '>' ? '<b>above</b> the line, so use &gt; or ≥' : '<b>below</b> the line, so use &lt; or ≤'}. The inequality is ${yIn(h.o, h.n, h.d, h.b)}.`,
  };
}
function s56_toGraph() {
  const h = halfSpec();
  const vs = [h.o, TOG[h.o], FLIP[h.o], FLIP[TOG[h.o]]].map((o) =>
    graphSVG(
      { win: [-6, 6, -6, 6], mini: true, lx: 2, ly: 2, items: halfItems({ ...h, o }) },
      false,
    ),
  );
  const m = mk(vs[0], vs.slice(1), () => vs[1]);
  return {
    skill: 'Graphing inequalities in two variables',
    prompt: `Which graph represents ${yIn(h.o, h.n, h.d, h.b)}?`,
    vis: card(
      'Two decisions',
      'dashed or solid? · above or below?',
      '&lt;, &gt; → dashed. ≤, ≥ → solid. y &gt; → shade above. y &lt; → shade below.',
    ),
    ...m,
    explain: `Graph the boundary ${V('y')} = ${linE(h.n, h.d, h.b)} as a ${strict(h.o) ? 'dashed' : 'solid'} line, because the symbol is ${OPH[h.o]}. Then shade ${h.o[0] === '>' ? 'above' : 'below'} the line, because ${V('y')} is ${h.o[0] === '>' ? 'greater' : 'less'} than the expression. (Test (0, 0): 0 ${OPH[h.o]} ${sn(h.b)} is ${tst(h.o, 0, h.b) ? 'true, so (0, 0) is in the shaded region' : 'false, so (0, 0) is not shaded'}.)`,
  };
}
const INW = [
  () => {
    const a = pick([10, 12, 15]),
      b = pick([8, 9, 10]),
      T = pick([120, 150, 180]);
    return {
      s: `You earn $${a} per hour tutoring and $${b} per hour mowing lawns. You want to earn at least $${T} this month.`,
      xd: 'hours tutoring',
      yd: 'hours mowing',
      a,
      b,
      T,
      o: '>=',
      goal: 'meets your goal',
    };
  },
  () => {
    const a = pick([3, 4]),
      b = pick([2, 5]),
      T = pick([30, 36, 40]);
    return {
      s: `Apples cost $${a} per pound and bananas cost $${b} per pound. You can spend at most $${T}.`,
      xd: 'pounds of apples',
      yd: 'pounds of bananas',
      a,
      b,
      T,
      o: '<=',
      goal: 'you can afford',
    };
  },
  () => {
    const a = pick([5, 6]),
      b = pick([8, 10]),
      T = pick([100, 120]);
    return {
      s: `A fundraiser sells pies for $${a} each and cakes for $${b} each. The club wants to raise more than $${T}.`,
      xd: 'pies sold',
      yd: 'cakes sold',
      a,
      b,
      T,
      o: '>',
      goal: 'reaches the club’s goal',
    };
  },
];
function s56_word() {
  const c = pick(INW)();
  const ok = (x, y) => tst(c.o, c.a * x + c.b * y, c.T);
  const cand = [];
  for (let x = 0; x <= Math.ceil(c.T / c.a) + 2; x++)
    for (let y = 0; y <= Math.ceil(c.T / c.b) + 2; y++) cand.push([x, y]);
  const yes = shuffle(
      cand.filter(([x, y]) => ok(x, y) && Math.abs(c.a * x + c.b * y - c.T) <= c.T * 0.25),
    ),
    no = shuffle(
      cand.filter(([x, y]) => !ok(x, y) && Math.abs(c.a * x + c.b * y - c.T) <= c.T * 0.25),
    );
  const ask = pick(['ineq', 'pt']);
  const ineq = `${c.a}${V('x')} + ${c.b}${V('y')} ${OPH[c.o]} ${c.T}`;
  let m;
  if (ask === 'ineq')
    m = mk(
      ineq,
      [
        `${c.a}${V('x')} + ${c.b}${V('y')} ${OPH[FLIP[c.o]]} ${c.T}`,
        `${c.b}${V('x')} + ${c.a}${V('y')} ${OPH[c.o]} ${c.T}`,
        `${c.a}${V('x')} + ${c.b}${V('y')} ${OPH[TOG[c.o]]} ${c.T}`,
      ],
      () => `${V('x')} + ${V('y')} ${OPH[c.o]} ${c.T}`,
    );
  else {
    const r = yes[0];
    m = mk(
      `${r[0]} ${c.xd}, ${r[1]} ${c.yd}`,
      no.slice(0, 3).map(([x, y]) => `${x} ${c.xd}, ${y} ${c.yd}`),
      () => `0 ${c.xd}, 0 ${c.yd}`,
    );
  }
  const X = niceCeil((c.T / c.a) * 1.15),
    Y = niceCeil((c.T / c.b) * 1.15);
  return {
    skill: 'Inequalities in two variables in context',
    prompt: `${c.s} Let ${V('x')} be the ${c.xd} and ${V('y')} the ${c.yd}. ${ask === 'ineq' ? 'Which inequality models the situation?' : `Which combination ${c.goal}?`}`,
    vis: card(
      'Model',
      ask === 'ineq' ? 'total ? limit' : ineq,
      'Multiply each rate by its amount, add, then compare to the target.',
    ),
    rvis: {
      type: 'graph',
      win: [0, X, 0, Y],
      xTitle: c.xd,
      yTitle: c.yd,
      items: [
        Ghalf(-c.a / c.b, c.T / c.b, c.o[0] === '>', 'shade', [0, X]),
        Gfn((x) => (c.T - c.a * x) / c.b, strict(c.o) ? 'curve dash' : 'curve'),
      ],
      reveal: [],
    },
    ...m,
    explain:
      ask === 'ineq'
        ? `Total = ${c.a}${V('x')} + ${c.b}${V('y')}. “${c.o === '>=' ? 'At least' : c.o === '<=' ? 'At most' : 'More than'}” means ${OPH[c.o]}, so ${ineq}.`
        : `Check each pair in ${ineq}. For ${yes[0][0]} and ${yes[0][1]}: ${c.a}(${yes[0][0]}) + ${c.b}(${yes[0][1]}) = ${c.a * yes[0][0] + c.b * yes[0][1]}, and ${c.a * yes[0][0] + c.b * yes[0][1]} ${OPH[c.o]} ${c.T} is true. The other choices make it false.`,
  };
}

/* ---------- 5.7 Systems of Linear Inequalities ---------- */
function twoHalves() {
  let h1, h2;
  do {
    h1 = halfSpec();
    h2 = halfSpec();
  } while (sameish(h1.n, h1.d, h2.n, h2.d));
  return [h1, h2];
}
function s57_check() {
  const [h1, h2] = twoHalves();
  const pts = [];
  for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) pts.push([x, y]);
  const in1 = (x, y) => tst(h1.o, y, h1.f(x)),
    in2 = (x, y) => tst(h2.o, y, h2.f(x));
  const yes = shuffle(pts.filter(([x, y]) => in1(x, y) && in2(x, y))),
    one = shuffle(pts.filter(([x, y]) => in1(x, y) !== in2(x, y))),
    none = shuffle(pts.filter(([x, y]) => !in1(x, y) && !in2(x, y)));
  if (!yes.length) return s57_check();
  const r = yes[0];
  const wr = [one[0], one[1], none[0] || one[2]].filter(Boolean);
  const m = mk(
    P(...r),
    wr.map((p) => P(...p)),
    () => P(...(none[1] || one[3])),
  );
  return {
    skill: 'Checking solutions of systems',
    prompt: `Which ordered pair is a solution of the system ${sysH([yIn(h1.o, h1.n, h1.d, h1.b), yIn(h2.o, h2.n, h2.d, h2.b)])}?`,
    vis: card('A solution of the system', 'makes <b>both</b> inequalities true', ''),
    rvis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [...halfItems(h1), ...halfItems(h2, 'shade2'), Gpt(r[0], r[1], P(...r))],
      reveal: [],
    },
    ...m,
    explain: `${P(...r)} makes both inequalities true, so it lies in the region where the two shadings overlap. Each other choice fails at least one inequality.`,
  };
}
function s57_fromGraph() {
  const [h1, h2] = twoHalves();
  const S = (o1, o2) => sysH([yIn(o1, h1.n, h1.d, h1.b), yIn(o2, h2.n, h2.d, h2.b)]);
  const m = mk(
    S(h1.o, h2.o),
    [S(FLIP[h1.o], h2.o), S(h1.o, FLIP[h2.o]), S(FLIP[h1.o], FLIP[h2.o]), S(TOG[h1.o], h2.o)],
    () => S(TOG[h1.o], TOG[h2.o]),
  );
  const d = (h) =>
    `${V('y')} = ${linE(h.n, h.d, h.b)} is ${strict(h.o) ? 'dashed' : 'solid'} with shading ${h.o[0] === '>' ? 'above' : 'below'} → ${yIn(h.o, h.n, h.d, h.b)}`;
  return {
    skill: 'Writing systems from a graph',
    prompt: `Which system of inequalities is represented by the graph? (The solution is where the shadings overlap.)`,
    vis: {
      type: 'graph',
      win: [-7, 7, -7, 7],
      items: [...halfItems(h1), ...halfItems(h2, 'shade2')],
      reveal: [],
    },
    ...m,
    explain: `Teal line: ${d(h1)}. Pink line: ${d(h2)}.`,
  };
}
const SYIN = [
  () => {
    const a = pick([8, 10, 12]),
      b = pick([5, 6]),
      T = pick([80, 90, 100]),
      N = pick([8, 9, 10]);
    return {
      s: `You can spend at most $${T} on T-shirts that cost $${a} each and hats that cost $${b} each. You want to buy at least ${N} items in all.`,
      xd: 'T-shirts',
      yd: 'hats',
      a,
      b,
      T,
      N,
      o1: '<=',
      o2: '>=',
    };
  },
  () => {
    const a = pick([2, 3]),
      b = pick([1, 2]),
      T = pick([20, 24]),
      N = pick([8, 10]);
    return {
      s: `You have at most ${T} hours this week for practice. Each soccer practice takes ${a} hours and each piano lesson takes ${b} hour${b > 1 ? 's' : ''}. You want at least ${N} practices and lessons in all.`,
      xd: 'soccer practices',
      yd: 'piano lessons',
      a,
      b,
      T,
      N,
      o1: '<=',
      o2: '>=',
    };
  },
];
function s57_word() {
  const c = pick(SYIN)();
  const ok1 = (x, y) => c.a * x + c.b * y <= c.T,
    ok2 = (x, y) => x + y >= c.N;
  const cand = [];
  for (let x = 0; x <= c.T / c.a + 2; x++)
    for (let y = 0; y <= c.T / c.b + 2; y++) cand.push([x, y]);
  const yes = shuffle(cand.filter(([x, y]) => ok1(x, y) && ok2(x, y))),
    bad1 = shuffle(
      cand.filter(([x, y]) => !ok1(x, y) && ok2(x, y) && c.a * x + c.b * y <= c.T * 1.3),
    ),
    bad2 = shuffle(cand.filter(([x, y]) => ok1(x, y) && !ok2(x, y) && x + y >= c.N - 3));
  const ask = pick(['pt', 'sys']);
  const sys = sysH([
    `${c.a}${V('x')} + ${c.b}${V('y')} ≤ ${c.T}`,
    `${V('x')} + ${V('y')} ≥ ${c.N}`,
  ]);
  let m;
  if (ask === 'sys')
    m = mk(
      sys,
      [
        sysH([`${c.a}${V('x')} + ${c.b}${V('y')} ≥ ${c.T}`, `${V('x')} + ${V('y')} ≥ ${c.N}`]),
        sysH([`${c.a}${V('x')} + ${c.b}${V('y')} ≤ ${c.T}`, `${V('x')} + ${V('y')} ≤ ${c.N}`]),
        sysH([`${V('x')} + ${V('y')} ≤ ${c.T}`, `${c.a}${V('x')} + ${c.b}${V('y')} ≥ ${c.N}`]),
      ],
      () =>
        sysH([
          `${c.a}${V('x')} + ${c.b}${V('y')} &lt; ${c.T}`,
          `${V('x')} + ${V('y')} &gt; ${c.N}`,
        ]),
    );
  else {
    const r = yes[0];
    const F = ([x, y]) => `${x} ${c.xd}, ${y} ${c.yd}`;
    m = mk(F(r), [bad1[0], bad1[1], bad2[0]].filter(Boolean).map(F), () => F(bad2[1] || [0, 0]));
  }
  const X = niceCeil(Math.max(c.T / c.a, c.N) * 1.15),
    Y = niceCeil(Math.max(c.T / c.b, c.N) * 1.15);
  return {
    skill: 'Systems of inequalities in context',
    prompt: `${c.s} Let ${V('x')} be the number of ${c.xd} and ${V('y')} the number of ${c.yd}. ${ask === 'sys' ? 'Which system models the situation?' : 'Which purchase plan meets both conditions?'.replace('purchase plan', c.xd === 'T-shirts' ? 'purchase' : 'plan')}`,
    vis: card(
      'Two conditions → two inequalities',
      ask === 'sys' ? 'cost limit · item count' : sys,
      '',
    ),
    rvis: {
      type: 'graph',
      win: [0, X, 0, Y],
      xTitle: c.xd,
      yTitle: c.yd,
      items: [
        Ghalf(-c.a / c.b, c.T / c.b, false, 'shade', [0, X]),
        Gfn((x) => (c.T - c.a * x) / c.b),
        Ghalf(-1, c.N, true, 'shade2', [0, X]),
        Gfn((x) => c.N - x, 'curve2'),
      ],
      reveal: [],
    },
    ...m,
    explain:
      ask === 'sys'
        ? `The ${c.xd === 'T-shirts' ? 'cost' : 'time'} is ${c.a}${V('x')} + ${c.b}${V('y')}, which must be at most ${c.T}: ≤. The total number is ${V('x')} + ${V('y')}, which must be at least ${c.N}: ≥.`
        : `A plan works only if it satisfies both ${c.a}${V('x')} + ${c.b}${V('y')} ≤ ${c.T} and ${V('x')} + ${V('y')} ≥ ${c.N}. ${yes[0][0]} and ${yes[0][1]} give ${c.a * yes[0][0] + c.b * yes[0][1]} ≤ ${c.T} and ${yes[0][0] + yes[0][1]} ≥ ${c.N}. Each other plan breaks one of the conditions.`,
  };
}

export default {
  '5.1': {
    name: 'Solving Systems by Graphing',
    skills: 'Check solutions, read and graph systems, real-life systems',
    color: 'var(--s1)',
    gens: [s51_check, s51_graph, s51_solve],
    word: [s51_word],
  },
  '5.2': {
    name: 'Solving Systems by Substitution',
    skills: 'Substitute an expression, solve, real-life problems',
    color: 'var(--s2)',
    gens: [s52_solve, s52_setup],
    word: [s52_word],
  },
  '5.3': {
    name: 'Solving Systems by Elimination',
    skills: 'Add, subtract or multiply to eliminate a variable',
    color: 'var(--s3)',
    gens: [s53_solve, s53_step],
    word: [s53_word],
  },
  '5.4': {
    name: 'Solving Special Systems',
    skills: 'One, none or infinitely many solutions',
    color: 'var(--s4)',
    gens: [s54_count, s54_graph, s54_solve],
    word: [s54_word],
  },
  '5.5': {
    name: 'Solving Equations by Graphing',
    skills: 'f(x) = g(x) by graphing, absolute value equations',
    color: 'var(--s5)',
    gens: [s55_linear, s55_abs],
    word: [s55_word],
  },
  '5.6': {
    name: 'Linear Inequalities in Two Variables',
    skills: 'Check solutions, dashed vs. solid, shading, real-life constraints',
    color: 'var(--s6)',
    gens: [s56_check, s56_fromGraph, s56_toGraph],
    word: [s56_word],
  },
  '5.7': {
    name: 'Systems of Linear Inequalities',
    skills: 'Overlapping regions, write systems from graphs, real-life systems',
    color: 'var(--s7)',
    gens: [s57_check, s57_fromGraph],
    word: [s57_word],
  },
};
