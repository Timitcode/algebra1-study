/**
 * Chapter 2: Solving Linear Inequalities.
 * Default export: an object keyed by section id ("2.1", ...). Each section lists
 * question generators (gens) and word-problem generators (word).
 */
import { mk } from '../engine/choices.js';
import { MINUS, V, coefX, frHTML, fracH, linE, polySub, sn } from '../engine/format.js';
import { isInt } from '../engine/math.js';
import { R, nz, pick, shuffle } from '../engine/random.js';
import { nlineSVG } from '../render/numberLine.js';

const L = (a, b, v = 'x') => linE(a, 1, b, v);
const OPH = { '<': '&lt;', '<=': '≤', '>': '&gt;', '>=': '≥' },
  FLIP = { '<': '>', '<=': '>=', '>': '<', '>=': '<=' },
  TOG = { '<': '<=', '<=': '<', '>': '>=', '>=': '>' };
const WORD = {
  '<': 'less than',
  '<=': 'less than or equal to',
  '>': 'greater than',
  '>=': 'greater than or equal to',
};
const iH = (l, o, r) => `${l} ${OPH[o]} ${typeof r === 'number' ? sn(r) : r}`;
const xo = (o, c, v = 'x') => iH(V(v), o, c);
const strict = (o) => o === '<' || o === '>';
const ray = (o, c) =>
  o[0] === '<' ? { a: -Infinity, b: c, bo: o === '<' } : { a: c, b: Infinity, ao: o === '>' };
const card = (title, big, body) => ({ type: 'card', title, big, body });
const span = (...cs) => {
  const a = Math.min(...cs),
    b = Math.max(...cs);
  const mid = Math.round((a + b) / 2);
  const h = Math.max(6, Math.ceil((b - a) / 2) + 3);
  return [mid - h, mid + h];
};
const NLv = (parts, cs, note, extra = {}) => {
  const [lo, hi] = span(...cs);
  return { type: 'nline', lo, hi, parts, note, anchor: cs[0], ...extra };
};
const nlC = (parts, cs) => {
  const [lo, hi] = span(...cs);
  return nlineSVG({ lo, hi, parts, small: true, anchor: cs[0] });
};
const tst = (o, v, c) => (o === '<' ? v < c : o === '<=' ? v <= c : o === '>' ? v > c : v >= c);
const rayWords = (o, c) =>
  `${strict(o) ? 'an <b>open</b> circle' : 'a <b>closed</b> circle'} at ${sn(c)} (${strict(o) ? `${sn(c)} is not included` : `${sn(c)} is included`}) and shade to the <b>${o[0] === '<' ? 'left' : 'right'}</b>`;
const flipNote =
  'Dividing (or multiplying) both sides by a <b>negative</b> number reverses the inequality symbol.';
/* compound helpers */
const andH = (a, ao, b, bo, v = 'x') =>
  `${sn(a)} ${ao ? '&lt;' : '≤'} ${V(v)} ${bo ? '&lt;' : '≤'} ${sn(b)}`;
const orH = (a, ao, b, bo, v = 'x') =>
  `${V(v)} ${ao ? '&lt;' : '≤'} ${sn(a)} <b>or</b> ${V(v)} ${bo ? '&gt;' : '≥'} ${sn(b)}`;
const andP = (a, ao, b, bo) => [{ a, b, ao, bo }];
const orP = (a, ao, b, bo) => [
  { a: -Infinity, b: a, bo: ao },
  { a: b, b: Infinity, ao: bo },
];

/* ---------- 2.1 Writing and Graphing Inequalities ---------- */
const PHR = [
  ['is at least', '>='],
  ['is at most', '<='],
  ['is more than', '>'],
  ['is less than', '<'],
  ['is no more than', '<='],
  ['is no less than', '>='],
  ['is greater than or equal to', '>='],
  ['is less than or equal to', '<='],
];
const EXPR = [
  [() => 'A number x', () => V('x')],
  [() => 'Twice a number x', () => `2${V('x')}`],
  [(k) => `A number x plus ${k}`, (k) => L(1, k)],
  [(k) => `The difference of a number x and ${k}`, (k) => L(1, -k)],
  [(k) => `A number x divided by ${k}`, (k) => frHTML(V('x'), k)],
  [(k) => `The product of −${k} and a number x`, (k) => `${MINUS}${k}${V('x')}`],
];
function s21_write() {
  const [ph, o] = pick(PHR),
    [es, eh] = pick(EXPR),
    k = R(2, 9),
    c = nz(-12, 20);
  const ex = eh(k);
  const m = mk(iH(ex, o, c), [iH(ex, TOG[o], c), iH(ex, FLIP[o], c), iH(ex, FLIP[TOG[o]], c)], () =>
    iH(ex, o, c + 1),
  );
  return {
    skill: 'Writing inequalities',
    prompt: `Write the sentence as an inequality: “${es(k).replace(' x', ` <i>x</i>`)} ${ph} ${sn(c)}.”`,
    vis: card(
      'Key phrases',
      'at least → ≥ &nbsp; at most → ≤',
      '“No more than” means ≤ and “no less than” means ≥.',
    ),
    ...m,
    explain: `“${ph}” means ${WORD[o]}, so use ${OPH[o]}: ${iH(ex, o, c)}.`,
  };
}
function s21_graph() {
  const o = pick(['<', '<=', '>', '>=']),
    c = nz(-8, 8),
    v = pick(['x', 'x', 'y', 'n']);
  const parts = [ray(o, c), ray(TOG[o], c), ray(FLIP[o], c), ray(FLIP[TOG[o]], c)];
  const ch = parts.map((p) => nlC([p], [c]));
  const m = mk(ch[0], ch.slice(1), () => ch[1]);
  return {
    skill: 'Graphing inequalities',
    prompt: `Which graph represents ${xo(o, c, v)}?`,
    vis: card('Graph it', xo(o, c, v), 'Open circle for &lt; or &gt;. Closed circle for ≤ or ≥.'),
    ...m,
    explain: `For ${xo(o, c, v)}, draw ${rayWords(o, c)}.`,
  };
}
function s21_fromGraph() {
  const o = pick(['<', '<=', '>', '>=']),
    c = nz(-8, 8);
  const m = mk(xo(o, c), [xo(TOG[o], c), xo(FLIP[o], c), xo(FLIP[TOG[o]], c)], () => xo(o, c + 1));
  return {
    skill: 'Reading inequality graphs',
    prompt: `Which inequality is represented by the graph?`,
    vis: NLv([ray(o, c)], [c], ''),
    ...m,
    explain: `The circle at ${sn(c)} is ${strict(o) ? 'open, so ' + sn(c) + ' is not included (&lt; or &gt;)' : 'closed, so ' + sn(c) + ' is included (≤ or ≥)'}. The graph is shaded to the ${o[0] === '<' ? 'left, toward smaller numbers' : 'right, toward larger numbers'}. So the inequality is ${xo(o, c)}.`,
  };
}
function s21_check() {
  let a, b, t, o;
  do {
    a = nz(-5, 5);
    b = nz(-9, 9);
    t = nz(-6, 6);
    o = pick(['<', '<=', '>', '>=']);
  } while (Math.abs(a) === 1 && Math.random() < 0.5);
  const c = a * t + b,
    so = a > 0 ? o : FLIP[o];
  const good = [],
    badv = [];
  for (let v = t - 5; v <= t + 5; v++) (tst(so, v, t) ? good : badv).push(v);
  const right = pick(good.filter((v) => v !== t || !strict(so)).slice(0, 6).length ? good : good);
  let wrong = shuffle(badv.slice());
  if (strict(so)) wrong = [t, ...wrong.filter((v) => v !== t)];
  const m = mk(
    `${V('x')} = ${sn(right)}`,
    wrong.slice(0, 3).map((v) => `${V('x')} = ${sn(v)}`),
    () => `${V('x')} = ${sn(wrong[3])}`,
  );
  return {
    skill: 'Checking solutions',
    prompt: `Which value of ${V('x')} is a solution of ${iH(L(a, b), o, c)}?`,
    vis: card(
      'Check',
      'substitute, then compare',
      'A value is a solution if it makes the inequality true.',
    ),
    rvis: NLv([ray(so, t)], [t], `The solutions are ${xo(so, t)}.`),
    ...m,
    explain: `Substitute ${V('x')} = ${sn(right)}: ${polySub([a, b], right)} = ${sn(a * right + b)}, and ${sn(a * right + b)} ${OPH[o]} ${sn(c)} is true. The other values make it false. (All solutions: ${xo(so, t)}.)`,
  };
}
const W21 = [
  {
    s: 'You must be at least 48 inches tall to ride a roller coaster.',
    v: 'h',
    o: '>=',
    c: () => pick([42, 44, 46, 48, 52]),
    d: 'height in inches',
  },
  {
    s: 'The speed limit on a road is 55 miles per hour.',
    v: 's',
    o: '<=',
    c: () => pick([25, 35, 45, 55, 65]),
    d: 'legal speed in miles per hour',
    lim: true,
  },
  {
    s: 'Children under 12 eat for free at a restaurant.',
    v: 'a',
    o: '<',
    c: () => pick([6, 10, 12]),
    d: 'age of a child who eats for free',
    age: true,
  },
  {
    s: 'A movie is rated for viewers 13 or older.',
    v: 'a',
    o: '>=',
    c: () => pick([13, 17]),
    d: 'age of an allowed viewer',
    age2: true,
  },
  {
    s: 'An elevator can carry at most 2500 pounds.',
    v: 'w',
    o: '<=',
    c: () => pick([2000, 2500, 3000]),
    d: 'weight the elevator can carry',
    el: true,
  },
  {
    s: 'You need more than 70 points to pass a game level.',
    v: 'p',
    o: '>',
    c: () => pick([60, 70, 75, 80]),
    d: 'number of points that passes',
    pts: true,
  },
];
function s21_word() {
  const c = pick(W21),
    k = c.c();
  const s = c.s.replace(/\d+/, String(k));
  const ask = pick(['ineq', 'graph']);
  let m;
  if (ask === 'ineq')
    m = mk(
      xo(c.o, k, c.v),
      [xo(TOG[c.o], k, c.v), xo(FLIP[c.o], k, c.v), xo(FLIP[TOG[c.o]], k, c.v)],
      () => xo(c.o, k + 1, c.v),
    );
  else {
    const ps = [c.o, TOG[c.o], FLIP[c.o], FLIP[TOG[c.o]]].map((o) => nlC([ray(o, k)], [k]));
    m = mk(ps[0], ps.slice(1), () => ps[1]);
  }
  return {
    skill: 'Inequalities in context',
    prompt: `${s} Let ${V(c.v)} be the ${c.d}. Which ${ask === 'ineq' ? 'inequality' : 'graph'} represents the situation?`,
    vis: card(
      'Translate',
      'words → symbol',
      '“At least” is ≥, “at most” is ≤, “under” is &lt;, “more than” is &gt;.',
    ),
    rvis: NLv([ray(c.o, k)], [k], xo(c.o, k, c.v)),
    ...m,
    explain: `The situation says ${V(c.v)} is ${WORD[c.o]} ${k}, so ${xo(c.o, k, c.v)}. On a number line: ${rayWords(c.o, k)}.`,
  };
}

/* ---------- 2.2 Addition and Subtraction ---------- */
function s22_core() {
  const o = pick(['<', '<=', '>', '>=']),
    a = nz(-12, 12),
    b = nz(-12, 15),
    swap = Math.random() < 0.3;
  const lhs = Math.random() < 0.7 ? L(1, a) : `${sn(a)} + ${V('x')}`;
  const shown = swap ? iH(sn(b), FLIP[o], lhs) : iH(lhs, o, b);
  const sol = b - a;
  return { o, a, b, sol, shown, swap, lhs };
}
function s22_solve() {
  const t = s22_core();
  const m = mk(
    xo(t.o, t.sol),
    [xo(t.o, t.b + t.a), xo(FLIP[t.o], t.sol), xo(TOG[t.o], t.sol)],
    () => xo(t.o, t.sol + nz(-3, 3)),
  );
  return {
    skill: 'Solve with + or −',
    prompt: `Solve ${t.shown}.`,
    vis: card(
      'Same as equations',
      'undo + or − on both sides',
      'Adding or subtracting never changes the direction of the symbol.',
    ),
    rvis: NLv([ray(t.o, t.sol)], [t.sol], xo(t.o, t.sol)),
    ...m,
    explain: `${t.swap ? `First read it with ${V('x')} on the left: ${iH(t.lhs, t.o, t.b)}. ` : ''}${t.a > 0 ? 'Subtract' : 'Add'} ${Math.abs(t.a)} ${t.a > 0 ? 'from' : 'to'} both sides: ${V('x')} ${OPH[t.o]} ${sn(t.b)} ${t.a > 0 ? '−' : '+'} ${Math.abs(t.a)}, so ${xo(t.o, t.sol)}. The symbol does not change.`,
  };
}
function s22_graph() {
  const t = s22_core();
  const W = [t.sol, t.b + t.a];
  const ps = [t.o, TOG[t.o], FLIP[t.o]].map((o) => nlC([ray(o, t.sol)], W));
  ps.push(nlC([ray(t.o, t.b + t.a)], W));
  const m = mk(ps[0], ps.slice(1), () => ps[1]);
  return {
    skill: 'Solve and graph',
    prompt: `Solve ${t.shown}. Which graph shows the solution?`,
    vis: card('Two steps', 'solve, then graph', ''),
    ...m,
    explain: `${t.a > 0 ? 'Subtract' : 'Add'} ${Math.abs(t.a)} ${t.a > 0 ? 'from' : 'to'} both sides to get ${xo(t.o, t.sol)}. Graph it with ${rayWords(t.o, t.sol)}.`,
  };
}
const W22 = [
  () => {
    const T = pick([40, 50, 60]),
      s = R(12, T - 10);
    return {
      s: `You have $${T} to spend at the mall. You already spent $${s} on a book. Let ${V('x')} be the amount you can still spend.`,
      o: '<=',
      lhs: L(1, s),
      rhs: T,
      sol: T - s,
      a: s,
    };
  },
  () => {
    const N = pick([500, 750, 1000]),
      p = R(150, N - 100);
    return {
      s: `You need at least ${N} points to earn a prize. You have ${p} points. Let ${V('x')} be the number of points you still need.`,
      o: '>=',
      lhs: L(1, p),
      rhs: N,
      sol: N - p,
      a: p,
    };
  },
  () => {
    const W = pick([40, 50]),
      w = R(18, W - 6);
    return {
      s: `A suitcase can weigh at most ${W} pounds. It weighs ${w} pounds now. Let ${V('x')} be the weight you can still add.`,
      o: '<=',
      lhs: L(1, w),
      rhs: W,
      sol: W - w,
      a: w,
    };
  },
  () => {
    const P = pick([150, 200, 250]),
      r = R(40, P - 30);
    return {
      s: `You want to read more than ${P} pages this week. You have read ${r} pages so far. Let ${V('x')} be the number of pages you still read.`,
      o: '>',
      lhs: L(1, r),
      rhs: P,
      sol: P - r,
      a: r,
    };
  },
  () => {
    const T = pick([80, 85, 90]),
      t = R(55, T - 5);
    return {
      s: `A greenhouse must stay below ${T}°F. It is ${t}°F now. Let ${V('x')} be how many degrees the temperature can still rise.`,
      o: '<',
      lhs: L(1, t),
      rhs: T,
      sol: T - t,
      a: t,
    };
  },
];
function s22_word() {
  const c = pick(W22)();
  const m = mk(
    xo(c.o, c.sol),
    [xo(c.o, c.rhs + c.a), xo(FLIP[c.o], c.sol), xo(TOG[c.o], c.sol)],
    () => xo(c.o, c.sol + 5),
  );
  return {
    skill: 'Inequalities in context',
    prompt: `${c.s} Write and solve an inequality. Which is the solution?`,
    vis: card('Model', iH(`${c.a} + ${V('x')}`, c.o, c.rhs), 'Then subtract to solve.'),
    rvis: NLv([ray(c.o, c.sol)], [c.sol], xo(c.o, c.sol)),
    ...m,
    explain: `The inequality is ${iH(c.lhs, c.o, c.rhs)}. Subtract ${c.a} from both sides: ${xo(c.o, c.sol)}.`,
  };
}

/* ---------- 2.3 Multiplication and Division ---------- */
function s23_core() {
  const form = pick(['ax', 'ax', 'xa', 'frac', 'neg']),
    o = pick(['<', '<=', '>', '>=']);
  let shown, sol, so, how, a;
  if (form === 'ax') {
    a = pick([2, 3, 4, 5, 6, -2, -3, -4, -5, -6]);
    sol = nz(-9, 9);
    const b = a * sol;
    shown = iH(coefX(a, 1, 'x'), o, b);
    so = a < 0 ? FLIP[o] : o;
    how = `Divide both sides by ${sn(a)}`;
  } else if (form === 'xa') {
    a = pick([2, 3, 4, 5, -2, -3, -4]);
    const b = nz(-8, 8);
    sol = a * b;
    shown = iH(`${a < 0 ? MINUS : ''}${frHTML(V('x'), Math.abs(a))}`, o, b);
    so = a < 0 ? FLIP[o] : o;
    how = `Multiply both sides by ${sn(a)}`;
  } else if (form === 'frac') {
    const [p, q] = pick([
      [2, 3],
      [3, 4],
      [-2, 3],
      [-3, 4],
      [2, 5],
      [-1, 2],
    ]);
    a = p / q;
    const k = nz(-5, 5);
    sol = q * k;
    shown = iH(coefX(p, q, 'x'), o, p * k);
    so = p < 0 ? FLIP[o] : o;
    how = `Multiply both sides by ${fracH(q, p)}`;
  } else {
    a = -1;
    sol = nz(-9, 9);
    shown = iH(`${MINUS}${V('x')}`, o, -sol);
    so = FLIP[o];
    how = 'Multiply (or divide) both sides by −1';
  }
  return { o, so, sol, shown, how, neg: a < 0 };
}
function s23_solve() {
  const t = s23_core();
  const m = mk(
    xo(t.so, t.sol),
    [xo(FLIP[t.so], t.sol), xo(TOG[t.so], t.sol), xo(t.so, -t.sol)],
    () => xo(t.so, t.sol + nz(1, 4)),
  );
  return {
    skill: 'Solve with × or ÷',
    prompt: `Solve ${t.shown}.`,
    vis: card(
      'Watch the sign',
      '× or ÷ by a negative → flip the symbol',
      'Multiplying or dividing by a positive keeps the symbol the same.',
    ),
    rvis: NLv([ray(t.so, t.sol)], [t.sol], xo(t.so, t.sol)),
    ...m,
    explain: `${t.how}${t.neg ? `. Because it is <b>negative</b>, reverse the symbol: ${OPH[t.o]} becomes ${OPH[t.so]}` : '. The number is positive, so the symbol stays the same'}. The solution is ${xo(t.so, t.sol)}.`,
  };
}
function s23_graph() {
  const t = s23_core();
  const ps = [t.so, FLIP[t.so], TOG[t.so]].map((o) => nlC([ray(o, t.sol)], [t.sol]));
  ps.push(nlC([ray(FLIP[TOG[t.so]], t.sol)], [t.sol]));
  const m = mk(ps[0], ps.slice(1), () => ps[1]);
  return {
    skill: 'Solve and graph',
    prompt: `Solve ${t.shown}. Which graph shows the solution?`,
    vis: card('Watch the sign', 'negative → flip', ''),
    ...m,
    explain: `${t.how}${t.neg ? ' and reverse the symbol, since you used a negative number' : ''}: ${xo(t.so, t.sol)}. Graph it with ${rayWords(t.so, t.sol)}.`,
  };
}
const W23 = [
  () => {
    const a = pick([9, 10, 12, 15]),
      h = R(4, 12),
      b = a * h;
    return {
      s: `You earn $${a} per hour babysitting. How many hours ${V('h')} must you work to earn at least $${b}?`,
      v: 'h',
      sh: iH(`${a}${V('h')}`, '>=', b),
      o: '>=',
      sol: h,
      how: `Divide both sides by ${a}`,
      neg: false,
    };
  },
  () => {
    const a = pick([15, 20, 25]),
      n = R(8, 30),
      b = a * n;
    return {
      s: `Each box of books weighs ${a} pounds. A cart can hold at most ${b} pounds. How many boxes ${V('n')} can the cart hold?`,
      v: 'n',
      sh: iH(`${a}${V('n')}`, '<=', b),
      o: '<=',
      sol: n,
      how: `Divide both sides by ${a}`,
      neg: false,
    };
  },
  () => {
    const a = pick([2, 3, 4, 5]),
      t = R(5, 20),
      b = a * t;
    return {
      s: `A diver descends at ${a} feet per second, so her elevation after ${V('t')} seconds is −${a}${V('t')} feet. For how many seconds ${V('t')} is she deeper than −${b} feet?`,
      v: 't',
      sh: iH(`${MINUS}${a}${V('t')}`, '<', -b),
      o: '>',
      sol: t,
      how: `Divide both sides by −${a} and reverse the symbol`,
      neg: true,
    };
  },
  () => {
    const a = pick([6, 8, 12]),
      n = R(3, 9),
      b = a * n;
    return {
      s: `Movie tickets cost $${a} each. You can spend no more than $${b}. How many tickets ${V('n')} can you buy?`,
      v: 'n',
      sh: iH(`${a}${V('n')}`, '<=', b),
      o: '<=',
      sol: n,
      how: `Divide both sides by ${a}`,
      neg: false,
    };
  },
  () => {
    const a = pick([2, 3, 4]),
      h = R(3, 8),
      b = a * h;
    return {
      s: `The temperature is 0°F and falls ${a}°F each hour, so after ${V('h')} hours it is −${a}${V('h')} °F. When is the temperature below −${b}°F?`,
      v: 'h',
      sh: iH(`${MINUS}${a}${V('h')}`, '<', -b),
      o: '>',
      sol: h,
      how: `Divide both sides by −${a} and reverse the symbol`,
      neg: true,
    };
  },
];
function s23_word() {
  const c = pick(W23)();
  const m = mk(
    xo(c.o, c.sol, c.v),
    [xo(FLIP[c.o], c.sol, c.v), xo(TOG[c.o], c.sol, c.v), xo(c.o, c.sol * 2, c.v)],
    () => xo(c.o, c.sol + 1, c.v),
  );
  return {
    skill: 'Inequalities in context',
    prompt: c.s,
    vis: card(
      'Model',
      c.sh,
      c.neg ? 'Dividing by a negative flips the symbol.' : 'Divide to solve.',
    ),
    rvis: NLv([ray(c.o, c.sol)], [c.sol], xo(c.o, c.sol, c.v)),
    ...m,
    explain: `Write ${c.sh}. ${c.how}: ${xo(c.o, c.sol, c.v)}.`,
  };
}

/* ---------- 2.4 Multi-Step Inequalities ---------- */
function s24_solve() {
  const form = pick(['two', 'dist', 'both']),
    o = pick(['<', '<=', '>', '>=']);
  let shown, so, sol, steps;
  if (form === 'two') {
    const a = pick([2, 3, 4, 5, -2, -3, -4, -5]),
      b = nz(-12, 12);
    sol = nz(-8, 8);
    const c = a * sol + b;
    shown = iH(L(a, b), o, c);
    so = a < 0 ? FLIP[o] : o;
    steps = `${b > 0 ? 'Subtract' : 'Add'} ${Math.abs(b)}: ${iH(coefX(a, 1, 'x'), o, c - b)}. Divide by ${sn(a)}${a < 0 ? ' and reverse the symbol' : ''}: ${xo(so, sol)}.`;
  } else if (form === 'dist') {
    const a = pick([2, 3, 4, -2, -3]),
      b = nz(-6, 6);
    sol = nz(-8, 8);
    const c = a * (sol + b);
    shown = iH(`${sn(a)}(${L(1, b)})`, o, c);
    so = a < 0 ? FLIP[o] : o;
    steps = `Distribute: ${iH(L(a, a * b), o, c)}. ${a * b > 0 ? 'Subtract' : 'Add'} ${Math.abs(a * b)}: ${iH(coefX(a, 1, 'x'), o, c - a * b)}. Divide by ${sn(a)}${a < 0 ? ' and reverse the symbol' : ''}: ${xo(so, sol)}.`;
  } else {
    let a, c;
    do {
      a = nz(-6, 8);
      c = nz(-6, 8);
    } while (a === c);
    const b = nz(-10, 10);
    sol = nz(-8, 8);
    const d = (a - c) * sol + b;
    shown = iH(L(a, b), o, L(c, d));
    so = a - c < 0 ? FLIP[o] : o;
    steps = `${c > 0 ? 'Subtract' : 'Add'} ${coefX(Math.abs(c), 1, 'x')} ${c > 0 ? 'from' : 'to'} both sides: ${iH(L(a - c, b), o, d)}. ${b > 0 ? 'Subtract' : 'Add'} ${Math.abs(b)}: ${iH(coefX(a - c, 1, 'x'), o, d - b)}. Divide by ${sn(a - c)}${a - c < 0 ? ' and reverse the symbol' : ''}: ${xo(so, sol)}.`;
  }
  const m = mk(xo(so, sol), [xo(FLIP[so], sol), xo(so, -sol), xo(TOG[so], sol)], () =>
    xo(so, sol + nz(1, 3)),
  );
  return {
    skill: 'Multi-step inequalities',
    prompt: `Solve ${shown}.`,
    vis: card('Same steps as equations', '…but flip for negatives', flipNote),
    rvis: NLv([ray(so, sol)], [sol], xo(so, sol)),
    ...m,
    explain: steps,
  };
}
function s24_special() {
  const o = pick(['<', '<=', '>', '>=']),
    a = pick([2, 3, 4, -2, -3]),
    b = nz(-6, 6),
    dl = nz(-6, 6),
    e = a * b + dl;
  const lhs = `${sn(a)}(${L(1, b)})`,
    rhs = L(a, e);
  const truth = tst(o, a * b, e);
  const right = truth ? 'All real numbers' : 'No solution';
  const m = mk(right, ['All real numbers', 'No solution', xo(o, 0), xo(FLIP[o], 0)], () =>
    xo(o, 1),
  );
  return {
    skill: 'All real numbers or no solution',
    prompt: `Solve ${iH(lhs, o, rhs)}.`,
    vis: card(
      'Watch for',
      'x-terms that cancel',
      'If x disappears, decide whether the statement left over is always true or never true.',
    ),
    ...m,
    explain: `Distribute: ${iH(L(a, a * b), o, rhs)}. Subtract ${coefX(a, 1, 'x')} from both sides: ${iH(sn(a * b), o, e)}. This is ${truth ? '<b>always true</b>, so every real number is a solution' : '<b>never true</b>, so there is no solution'}.`,
  };
}
const W24 = [
  () => {
    const F = pick([5, 8, 10]),
      r = pick([2, 3, 4]),
      n = R(4, 10),
      T = F + r * n;
    return {
      s: `A carnival charges $${F} to enter and $${r} per ride. You have $${T}. Let ${V('x')} be the number of rides.`,
      sh: iH(`${F} + ${r}${V('x')}`, '<=', T),
      o: '<=',
      sol: n,
      why: `${F} + ${r}${V('x')} ≤ ${T}. Subtract ${F}: ${r}${V('x')} ≤ ${T - F}. Divide by ${r}: ${V('x')} ≤ ${n}. You can go on at most ${n} rides.`,
    };
  },
  () => {
    let a, b, c, d, t;
    do {
      b = pick([8, 10, 12, 15]);
      d = pick([3, 4, 5, 6]);
      t = R(3, 10);
      a = 5 * R(2, 10);
      c = a + (b - d) * t;
    } while (b <= d || c > 250);
    return {
      s: `You have $${a} and save $${b} each week. Your friend has $${c} and saves $${d} each week. Let ${V('x')} be the number of weeks. When will you have more money than your friend?`,
      sh: iH(`${a} + ${b}${V('x')}`, '>', `${c} + ${d}${V('x')}`),
      o: '>',
      sol: t,
      why: `${a} + ${b}${V('x')} &gt; ${c} + ${d}${V('x')}. Subtract ${d}${V('x')}: ${a} + ${b - d}${V('x')} &gt; ${c}. Subtract ${a}: ${b - d}${V('x')} &gt; ${c - a}. Divide by ${b - d}: ${V('x')} &gt; ${t}.`,
    };
  },
  () => {
    const p = pick([10, 15, 20]),
      q = pick([4, 5, 6]),
      n = R(3, 8),
      r = p + q * n;
    return {
      s: `Phone plan A costs $${p} per month plus $${q} per gigabyte of data. Plan B costs $${r} per month for unlimited data. Let ${V('x')} be the gigabytes used in a month. When is plan A cheaper?`,
      sh: iH(`${p} + ${q}${V('x')}`, '<', r),
      o: '<',
      sol: n,
      why: `${p} + ${q}${V('x')} &lt; ${r}. Subtract ${p}: ${q}${V('x')} &lt; ${r - p}. Divide by ${q}: ${V('x')} &lt; ${n}.`,
    };
  },
  () => {
    let a, b, mm, x;
    do {
      a = R(70, 95);
      b = R(70, 95);
      mm = pick([80, 85, 90]);
      x = 3 * mm - a - b;
    } while (x < 55 || x > 100);
    return {
      s: `Your first two quiz scores are ${a} and ${b}. Let ${V('x')} be your third score. What scores give you an average of at least ${mm}?`,
      sh: iH(frHTML(`${a} + ${b} + ${V('x')}`, 3), '>=', mm),
      o: '>=',
      sol: x,
      why: `${frHTML(`${a} + ${b} + ${V('x')}`, 3)} ≥ ${mm}. Multiply by 3: ${a + b} + ${V('x')} ≥ ${3 * mm}. Subtract ${a + b}: ${V('x')} ≥ ${x}.`,
    };
  },
];
function s24_word() {
  const c = pick(W24)();
  const m = mk(
    xo(c.o, c.sol),
    [xo(FLIP[c.o], c.sol), xo(TOG[c.o], c.sol), xo(c.o, c.sol + pick([2, 3, -2]))],
    () => xo(c.o, c.sol + 1),
  );
  return {
    skill: 'Multi-step in context',
    prompt: c.s,
    vis: card('Model', c.sh, 'Solve it like a multi-step equation.'),
    rvis: NLv([ray(c.o, c.sol)], [c.sol], xo(c.o, c.sol)),
    ...m,
    explain: c.why,
  };
}

/* ---------- 2.5 Compound Inequalities ---------- */
function cmpPick() {
  let a, b;
  do {
    a = nz(-7, 5);
    b = R(a + 2, a + 9);
  } while (b > 9);
  return { a, b, ao: Math.random() < 0.5, bo: Math.random() < 0.5 };
}
function s25_fromGraph() {
  const { a, b, ao, bo } = cmpPick(),
    kind = pick(['and', 'or']);
  const H = kind === 'and' ? andH : orH,
    P = kind === 'and' ? andP : orP,
    O = kind === 'and' ? orH : andH;
  const m = mk(
    H(a, ao, b, bo),
    [
      H(a, !ao, b, !bo),
      O(a, ao, b, bo),
      H(a, ao, b, !bo) !== H(a, ao, b, bo) ? H(a, ao, b, !bo) : H(a, !ao, b, bo),
    ],
    () => H(a, ao, b + 1, bo),
  );
  return {
    skill: 'Reading compound graphs',
    prompt: `Which compound inequality is represented by the graph?`,
    vis: NLv(P(a, ao, b, bo), [a, b], ''),
    ...m,
    explain:
      kind === 'and'
        ? `The graph is one piece <b>between</b> ${sn(a)} and ${sn(b)}, so it is an “and” inequality written as ${andH(a, ao, b, bo)}. The circle at ${sn(a)} is ${ao ? 'open (&lt;)' : 'closed (≤)'} and at ${sn(b)} is ${bo ? 'open (&lt;)' : 'closed (≤)'}.`
        : `The graph has two pieces going <b>away</b> from each other, so it is an “or” inequality: ${orH(a, ao, b, bo)}. Open circles use &lt; or &gt;; closed circles use ≤ or ≥.`,
  };
}
function s25_solveAnd() {
  const mm = pick([2, 3, 4, -2, -3, 1]),
    k = nz(-8, 8),
    { a: t1, b: t2, ao, bo } = cmpPick();
  let lo, hi, lop, hop;
  if (mm > 0) {
    lo = mm * t1 + k;
    hi = mm * t2 + k;
    lop = ao;
    hop = bo;
  } else {
    lo = mm * t2 + k;
    hi = mm * t1 + k;
    lop = bo;
    hop = ao;
  }
  const shown = `${sn(lo)} ${lop ? '&lt;' : '≤'} ${L(mm, k)} ${hop ? '&lt;' : '≤'} ${sn(hi)}`;
  const right = andH(t1, ao, t2, bo);
  const m = mk(
    right,
    [
      andH(t1, !ao, t2, !bo),
      orH(t1, ao, t2, bo),
      mm < 0
        ? andH(t1, bo, t2, ao) !== right
          ? andH(t1, bo, t2, ao)
          : andH(-t2, ao, -t1, bo)
        : andH(lo - k, lop, hi - k, hop),
    ],
    () => andH(t1 - 1, ao, t2, bo),
  );
  return {
    skill: 'Solving “and” inequalities',
    prompt: `Solve ${shown}.`,
    vis: card(
      'Do it to all three parts',
      'left · middle · right',
      'Isolate x in the middle. Flip both symbols if you divide by a negative.',
    ),
    rvis: NLv(andP(t1, ao, t2, bo), [t1, t2], right),
    ...m,
    explain: `${k > 0 ? 'Subtract' : 'Add'} ${Math.abs(k)} ${k > 0 ? 'from' : 'to'} all three parts: ${sn(lo - k)} ${lop ? '&lt;' : '≤'} ${coefX(mm, 1, 'x')} ${hop ? '&lt;' : '≤'} ${sn(hi - k)}. Divide all three parts by ${sn(mm)}${mm < 0 ? ' and reverse both symbols' : ''}. The result is ${right}.`,
  };
}
function s25_solveOr() {
  const mm = pick([2, 3, -2, -3, 1]),
    k = nz(-8, 8),
    { a: t1, b: t2, ao, bo } = cmpPick();
  let p1, p2;
  if (mm > 0) {
    p1 = iH(L(mm, k), ao ? '<' : '<=', mm * t1 + k);
    p2 = iH(L(mm, k), bo ? '>' : '>=', mm * t2 + k);
  } else {
    p1 = iH(L(mm, k), ao ? '>' : '>=', mm * t1 + k);
    p2 = iH(L(mm, k), bo ? '<' : '<=', mm * t2 + k);
  }
  const right = orH(t1, ao, t2, bo);
  const m = mk(
    right,
    [
      andH(t1, ao, t2, bo),
      orH(t1, !ao, t2, !bo),
      orH(-t2, bo, -t1, ao) !== right ? orH(-t2, bo, -t1, ao) : orH(t1 - 1, ao, t2 + 1, bo),
    ],
    () => orH(t1, ao, t2 + 1, bo),
  );
  return {
    skill: 'Solving “or” inequalities',
    prompt: `Solve ${p1} <b>or</b> ${p2}.`,
    vis: card(
      'Solve each part',
      '… or …',
      'Solve the two inequalities separately. Keep the word “or”.',
    ),
    rvis: NLv(orP(t1, ao, t2, bo), [t1, t2], right),
    ...m,
    explain: `Solve each part: ${p1} gives ${xo(ao ? '<' : '<=', t1)}${mm < 0 ? ' (the symbol flips because you divide by ' + sn(mm) + ')' : ''}, and ${p2} gives ${xo(bo ? '>' : '>=', t2)}. So ${right}.`,
  };
}
function s25_graph() {
  const { a, b, ao, bo } = cmpPick(),
    kind = pick(['and', 'or']);
  const H = kind === 'and' ? andH : orH,
    P = kind === 'and' ? andP : orP,
    Q = kind === 'and' ? orP : andP;
  const ps = [P(a, ao, b, bo), P(a, !ao, b, !bo), Q(a, ao, b, bo), Q(a, !ao, b, !bo)].map((p) =>
    nlC(p, [a, b]),
  );
  const m = mk(ps[0], ps.slice(1), () => ps[1]);
  return {
    skill: 'Graphing compound inequalities',
    prompt: `Which graph represents ${H(a, ao, b, bo)}?`,
    vis: card('“and” vs. “or”', 'and → between &nbsp; or → outside', ''),
    ...m,
    explain:
      kind === 'and'
        ? `“And” means both must be true, so ${V('x')} is <b>between</b> ${sn(a)} and ${sn(b)}: one segment, with ${ao ? 'an open' : 'a closed'} circle at ${sn(a)} and ${bo ? 'an open' : 'a closed'} circle at ${sn(b)}.`
        : `“Or” means either part can be true, so the graph is two rays pointing <b>away</b> from each other: left from ${sn(a)} (${ao ? 'open' : 'closed'}) and right from ${sn(b)} (${bo ? 'open' : 'closed'}).`,
  };
}
const W25 = [
  () => {
    const a = pick([60, 62, 65]),
      b = a + pick([12, 15, 20]);
    return {
      s: `The temperature in a greenhouse must stay between ${a}°F and ${b}°F, inclusive. Let ${V('t')} be the temperature.`,
      v: 't',
      kind: 'and',
      a,
      b,
      ao: false,
      bo: false,
    };
  },
  () => {
    const a = pick([42, 44, 48]),
      b = pick([72, 76, 78]);
    return {
      s: `A ride requires riders to be at least ${a} inches tall and no more than ${b} inches tall. Let ${V('h')} be a rider’s height.`,
      v: 'h',
      kind: 'and',
      a,
      b,
      ao: false,
      bo: false,
    };
  },
  () => {
    const a = pick([12, 13]),
      b = pick([64, 65]);
    return {
      s: `A museum gives a discount to visitors younger than ${a} or older than ${b}. Let ${V('a')} be a visitor’s age.`,
      v: 'a',
      kind: 'or',
      a,
      b,
      ao: true,
      bo: true,
    };
  },
  () => {
    const p = pick([4, 5, 6]),
      B = pick([10, 12, 15]),
      t1 = R(2, 4),
      t2 = t1 + R(2, 4);
    return {
      s: `A gift basket costs $${B} plus $${p} for each item in it. You want to spend at least $${B + p * t1} and at most $${B + p * t2}. Let ${V('x')} be the number of items.`,
      v: 'x',
      kind: 'and',
      a: t1,
      b: t2,
      ao: false,
      bo: false,
      model: `${B + p * t1} ≤ ${B} + ${p}${V('x')} ≤ ${B + p * t2}`,
      p,
      B,
    };
  },
];
function s25_word() {
  const c = pick(W25)();
  const H = c.kind === 'and' ? andH : orH,
    O = c.kind === 'and' ? orH : andH;
  const right = H(c.a, c.ao, c.b, c.bo, c.v);
  const m = mk(
    right,
    [
      O(c.a, c.ao, c.b, c.bo, c.v),
      H(c.a, !c.ao, c.b, !c.bo, c.v),
      H(c.a - 1, c.ao, c.b + 1, c.bo, c.v),
    ],
    () => H(c.a, c.ao, c.b + 2, c.bo, c.v),
  );
  return {
    skill: 'Compound inequalities in context',
    prompt: `${c.s} Which compound inequality describes the situation?`,
    vis: card(
      'Ask yourself',
      'between → “and” &nbsp; outside → “or”',
      '“Inclusive” means the endpoints count.',
    ),
    rvis: NLv(
      c.kind === 'and' ? andP(c.a, c.ao, c.b, c.bo) : orP(c.a, c.ao, c.b, c.bo),
      [c.a, c.b],
      right,
    ),
    ...m,
    explain: c.model
      ? `${c.model}. Subtract ${c.B} from all three parts and divide by ${c.p}: ${right}.`
      : c.kind === 'and'
        ? `${V(c.v)} must be between ${c.a} and ${c.b}, with both endpoints allowed: ${right}.`
        : `${V(c.v)} is either below ${c.a} or above ${c.b}, so use “or”: ${right}.`,
  };
}

/* ---------- 2.6 Absolute Value Inequalities ---------- */
function absCore() {
  let a, t1, t2;
  do {
    a = pick([1, 1, 2, 3]);
    t1 = nz(-8, 4);
    t2 = R(t1 + 2, t1 + 10);
  } while (t2 > 10 || (a * (t2 - t1)) % 2 || (a * (t1 + t2)) % 2);
  const c = (a * (t2 - t1)) / 2,
    b = (-a * (t1 + t2)) / 2;
  return { a, b, c, t1, t2, e: `|${L(a, b)}|` };
}
function s26_solve() {
  const k = absCore(),
    o = pick(['<', '<=', '>', '>=']),
    less = o[0] === '<',
    s = strict(o);
  const right = less ? andH(k.t1, s, k.t2, s) : orH(k.t1, s, k.t2, s);
  const other = less ? orH(k.t1, s, k.t2, s) : andH(k.t1, s, k.t2, s);
  const sh = [(-k.c + k.b) / k.a, (k.c + k.b) / k.a].sort((p, q) => p - q);
  const bad3 =
    isInt(sh[0]) && isInt(sh[1]) && sh[0] !== k.t1
      ? less
        ? andH(sh[0], s, sh[1], s)
        : orH(sh[0], s, sh[1], s)
      : less
        ? andH(k.t1, !s, k.t2, !s)
        : orH(k.t1, !s, k.t2, !s);
  const m = mk(
    right,
    [other, bad3, less ? andH(k.t1, !s, k.t2, !s) : orH(k.t1, !s, k.t2, !s)],
    () => (less ? andH(k.t1 - 1, s, k.t2 + 1, s) : orH(k.t1 - 1, s, k.t2 + 1, s)),
  );
  return {
    skill: less ? '|…| less than (“and”)' : '|…| greater than (“or”)',
    prompt: `Solve ${iH(k.e, o, k.c)}.`,
    vis: card(
      'Rewrite without |…|',
      `|${V('u')}| &lt; ${V('c')} → −${V('c')} &lt; ${V('u')} &lt; ${V('c')}<br>|${V('u')}| &gt; ${V('c')} → ${V('u')} &lt; −${V('c')} or ${V('u')} &gt; ${V('c')}`,
      'Less than → “and” (between). Greater than → “or” (outside).',
    ),
    rvis: NLv(less ? andP(k.t1, s, k.t2, s) : orP(k.t1, s, k.t2, s), [k.t1, k.t2], right),
    ...m,
    explain: less
      ? `Rewrite as a compound “and” inequality: −${k.c} ${OPH[o]} ${L(k.a, k.b)} ${OPH[o]} ${k.c}. ${k.b ? `${k.b > 0 ? 'Subtract' : 'Add'} ${Math.abs(k.b)} in all three parts${k.a > 1 ? ` and divide by ${k.a}` : ''}` : k.a > 1 ? `Divide all three parts by ${k.a}` : 'This is already solved for x'}: ${right}.`
      : `Rewrite as a compound “or” inequality: ${iH(L(k.a, k.b), FLIP[o], -k.c)} or ${iH(L(k.a, k.b), o, k.c)}. Solve each part: ${right}.`,
  };
}
function s26_isolate() {
  const k = absCore(),
    o = pick(['<', '<=', '>', '>=']);
  const A = pick([2, 3, -2, -3]),
    K = nz(-9, 9);
  const C = A * k.c + K;
  const io = A < 0 ? FLIP[o] : o;
  const less = io[0] === '<',
    s = strict(io);
  const right = less ? andH(k.t1, s, k.t2, s) : orH(k.t1, s, k.t2, s);
  const wrong = less ? orH(k.t1, s, k.t2, s) : andH(k.t1, s, k.t2, s);
  const m = mk(
    right,
    [
      wrong,
      less ? andH(k.t1, !s, k.t2, !s) : orH(k.t1, !s, k.t2, !s),
      less ? andH(k.t1 - 1, s, k.t2 + 1, s) : orH(k.t1 - 1, s, k.t2 + 1, s),
    ],
    () => (less ? andH(k.t1 + 1, s, k.t2, s) : orH(k.t1, s, k.t2 + 1, s)),
  );
  return {
    skill: 'Isolate, then solve',
    prompt: `Solve ${iH(`${sn(A)}${k.e} ${K > 0 ? '+' : '−'} ${Math.abs(K)}`, o, C)}.`,
    vis: card(
      'First',
      'isolate |…|',
      A < 0 ? 'You will divide by a negative, so the symbol flips.' : 'Undo + or −, then × or ÷.',
    ),
    rvis: NLv(less ? andP(k.t1, s, k.t2, s) : orP(k.t1, s, k.t2, s), [k.t1, k.t2], right),
    ...m,
    explain: `${K > 0 ? 'Subtract' : 'Add'} ${Math.abs(K)}: ${iH(`${sn(A)}${k.e}`, o, C - K)}. Divide by ${sn(A)}${A < 0 ? ' and <b>reverse</b> the symbol' : ''}: ${iH(k.e, io, k.c)}. ${less ? '“Less than” gives an “and” inequality' : '“Greater than” gives an “or” inequality'}: ${right}.`,
  };
}
function s26_special() {
  const b = nz(-8, 8),
    kind = pick(['none', 'all', 'pt']);
  let o, c, right, ex;
  if (kind === 'none') {
    o = pick(['<', '<=']);
    c = -R(1, 6);
    right = 'No solution';
    ex = `An absolute value is never negative, so it can never be ${o === '<' ? 'less than' : 'less than or equal to'} ${sn(c)}. <b>No solution.</b>`;
  } else if (kind === 'all') {
    o = pick(['>', '>=']);
    c = -R(1, 6);
    right = 'All real numbers';
    ex = `An absolute value is always 0 or more, so it is always ${WORD[o]} ${sn(c)}. <b>All real numbers</b> are solutions.`;
  } else {
    o = '<=';
    c = 0;
    right = `${V('x')} = ${sn(-b)}`;
    ex = `An absolute value can't be negative, so |${L(1, b)}| ≤ 0 only when it equals 0. That happens when ${V('x')} = ${sn(-b)}.`;
  }
  const m = mk(
    right,
    [
      'No solution',
      'All real numbers',
      `${V('x')} = ${sn(-b)}`,
      andH(-b - Math.abs(c || 2), false, -b + Math.abs(c || 2), false),
    ],
    () => `${V('x')} = ${sn(b)}`,
  );
  return {
    skill: 'Special cases',
    prompt: `Solve ${iH(`|${L(1, b)}|`, o, c)}.`,
    vis: card(
      'Remember',
      '|anything| ≥ 0',
      'Compare to a negative number or 0 before splitting into two cases.',
    ),
    ...m,
    explain: ex,
  };
}
function s26_graph() {
  const k = absCore(),
    o = pick(['<', '<=', '>', '>=']),
    less = o[0] === '<',
    s = strict(o);
  const P = less ? andP : orP,
    Q = less ? orP : andP;
  const ps = [
    P(k.t1, s, k.t2, s),
    P(k.t1, !s, k.t2, !s),
    Q(k.t1, s, k.t2, s),
    Q(k.t1, !s, k.t2, !s),
  ].map((p) => nlC(p, [k.t1, k.t2]));
  const m = mk(ps[0], ps.slice(1), () => ps[1]);
  return {
    skill: 'Graphing |…| inequalities',
    prompt: `Which graph shows the solution of ${iH(k.e, o, k.c)}?`,
    vis: card('Think distance', less ? 'less than → between' : 'greater than → outside', ''),
    ...m,
    explain: `${less ? 'Rewrite as' : 'Rewrite as'} ${less ? `−${k.c} ${OPH[o]} ${L(k.a, k.b)} ${OPH[o]} ${k.c}` : `${iH(L(k.a, k.b), FLIP[o], -k.c)} or ${iH(L(k.a, k.b), o, k.c)}`}, which gives ${less ? andH(k.t1, s, k.t2, s) : orH(k.t1, s, k.t2, s)}. ${s ? 'Use open circles because the symbol is strict.' : 'Use closed circles because the endpoints are included.'}`,
  };
}
const W26 = [
  {
    s: (t, d) =>
      `A bag of chips should weigh ${t} grams. A bag passes inspection if its weight is within ${d} grams of ${t} grams.`,
    t: () => pick([150, 200, 280]),
    d: () => R(3, 8),
    v: 'w',
    in: true,
    u: 'g',
  },
  {
    s: (t, d) =>
      `In a guessing game, you win if your guess is within ${d} of the actual number of marbles in a jar, which is ${t}.`,
    t: () => R(120, 300),
    d: () => pick([5, 10, 15]),
    v: 'g',
    in: true,
    u: '',
  },
  {
    s: (t, d) =>
      `A thermostat is set to ${t}°F. The heater turns on when the temperature differs from ${t}°F by more than ${d}°F.`,
    t: () => pick([68, 70, 72]),
    d: () => R(2, 4),
    v: 't',
    in: false,
    u: '°F',
  },
  {
    s: (t, d) =>
      `A quality check rejects bolts whose length differs from ${t} mm by more than ${d} mm.`,
    t: () => pick([40, 50, 60]),
    d: () => R(1, 3),
    v: 'ℓ',
    in: false,
    u: 'mm',
  },
];
function s26_word() {
  const c = pick(W26),
    t = c.t(),
    d = c.d();
  const v = c.v;
  const eq = c.in ? `|${V(v)} − ${t}| ≤ ${d}` : `|${V(v)} − ${t}| &gt; ${d}`;
  const right = c.in
    ? `${eq}; &nbsp;${andH(t - d, false, t + d, false, v)}`
    : `${eq}; &nbsp;${orH(t - d, true, t + d, true, v)}`;
  const opt = (e, s) => `${e}; &nbsp;${s}`;
  const m = mk(
    right,
    [
      c.in
        ? opt(eq, orH(t - d, false, t + d, false, v))
        : opt(eq, andH(t - d, true, t + d, true, v)),
      opt(
        c.in ? `|${V(v)} + ${t}| ≤ ${d}` : `|${V(v)} + ${t}| &gt; ${d}`,
        c.in ? andH(-t - d, false, -t + d, false, v) : orH(-t - d, true, -t + d, true, v),
      ),
      opt(
        eq,
        c.in
          ? andH(t - 2 * d, false, t + 2 * d, false, v)
          : orH(t - 2 * d, true, t + 2 * d, true, v),
      ),
    ],
    () => opt(eq, andH(t, false, t + d, false, v)),
  );
  return {
    skill: 'Absolute value inequalities in context',
    prompt:
      `${c.s(t, d)} Which inequality and solution describe ${c.in ? 'the values that pass' : 'when the heater turns on / the value is rejected'}?`.replace(
        'when the heater turns on / the value is rejected',
        v === 't' ? 'when the heater turns on' : 'the lengths that are rejected',
      ),
    vis: card(
      'Distance from the target',
      c.in ? 'within → ≤ (between)' : 'more than → &gt; (outside)',
      '',
    ),
    rvis: NLv(
      c.in ? andP(t - d, false, t + d, false) : orP(t - d, true, t + d, true),
      [t - d, t + d],
      '',
    ),
    ...m,
    explain: `The distance between ${V(v)} and ${t} is |${V(v)} − ${t}|. ${c.in ? `“Within ${d}” means that distance is at most ${d}: ${eq}, so ${andH(t - d, false, t + d, false, v)}.` : `“More than ${d}” means ${eq}, so ${orH(t - d, true, t + d, true, v)}.`}`,
  };
}

export default {
  2.1: {
    name: 'Writing & Graphing Inequalities',
    skills: 'Translate words, graph on a number line, check solutions',
    color: 'var(--s1)',
    gens: [s21_write, s21_graph, s21_fromGraph, s21_check],
    word: [s21_word],
  },
  2.2: {
    name: 'Solving with Addition or Subtraction',
    skills: 'Solve and graph one-step inequalities',
    color: 'var(--s2)',
    gens: [s22_solve, s22_graph],
    word: [s22_word],
  },
  2.3: {
    name: 'Solving with Multiplication or Division',
    skills: 'Reverse the symbol for negatives; solve and graph',
    color: 'var(--s3)',
    gens: [s23_solve, s23_graph],
    word: [s23_word],
  },
  2.4: {
    name: 'Solving Multi-Step Inequalities',
    skills: 'Distribute, variables on both sides, all real numbers or no solution',
    color: 'var(--s4)',
    gens: [s24_solve, s24_special],
    word: [s24_word],
  },
  2.5: {
    name: 'Solving Compound Inequalities',
    skills: '“And” and “or”, solve and graph',
    color: 'var(--s5)',
    gens: [s25_fromGraph, s25_solveAnd, s25_solveOr, s25_graph],
    word: [s25_word],
  },
  2.6: {
    name: 'Absolute Value Inequalities',
    skills: 'Less than → “and”, greater than → “or”, special cases',
    color: 'var(--s6)',
    gens: [s26_solve, s26_isolate, s26_special, s26_graph],
    word: [s26_word],
  },
};
