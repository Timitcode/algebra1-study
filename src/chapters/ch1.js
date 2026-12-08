/**
 * Chapter 1: Solving Linear Equations.
 * Default export: an object keyed by section id ("1.1", ...). Each section lists
 * question generators (gens) and word-problem generators (word).
 */
import { mk } from '../engine/choices.js';
import { MINUS, V, coefX, frHTML, fracH, linE, par, sn, stdH, yEq } from '../engine/format.js';
import { isInt } from '../engine/math.js';
import { R, nz, pick } from '../engine/random.js';
import { Gfn, Gpt, niceCeil } from '../render/graph.js';

const L = (a, b, v = 'x') => linE(a, 1, b, v);
const xs = (v) => `${V('x')} = ${typeof v === 'string' ? v : sn(v)}`;
const fv = (n, d) => (d === 0 ? null : fracH(n, d));
const card = (title, big, body) => ({ type: 'card', title, big, body });
const solsH = (a) =>
  a.length
    ? [...new Set(a)]
        .sort((p, q) => p - q)
        .map((v) => xs(v))
        .join(' and ')
    : 'No solution';
const bal = (l, r) => `${l} = ${r}`;

/* ---------- 1.1 Solving Simple Equations ---------- */
function s11_addsub() {
  const x = nz(-15, 20),
    a = nz(-12, 12),
    form = pick(['xa', 'ax']),
    swap = Math.random() < 0.3;
  const b = x + a;
  const lhs = form === 'xa' ? L(1, a) : `${sn(a)} + ${V('x')}`;
  const eq = swap ? bal(sn(b), lhs) : bal(lhs, sn(b));
  const m = mk(sn(x), [sn(b + a), sn(-x), sn(b)], () => sn(x + nz(-4, 4)));
  const op = a > 0 ? 'Subtract' : 'Add',
    amt = Math.abs(a);
  return {
    skill: 'One-step: add or subtract',
    prompt: `Solve ${eq}.`,
    vis: card(
      'Inverse operations',
      'undo + with −, undo − with +',
      'Do the same thing to both sides to keep the equation balanced.',
    ),
    ...m,
    explain: `${op} ${amt} ${a > 0 ? 'from' : 'to'} both sides to get ${V('x')} by itself: ${V('x')} = ${sn(b)} ${a > 0 ? '−' : '+'} ${amt} = ${sn(x)}. Check: ${form === 'xa' ? `${sn(x)} ${a > 0 ? '+' : '−'} ${amt}` : `${sn(a)} + ${par(x)}`} = ${sn(b)}. ✓`,
  };
}
function s11_muldiv() {
  let x = nz(-12, 12);
  const form = pick(['ax', 'xa', 'neg']);
  let eq, a, b, m, ex;
  if (form === 'ax') {
    a = pick([2, 3, 4, 5, 6, 7, 8, 9, -2, -3, -4, -5, -6]);
    b = a * x;
    eq = bal(coefX(a, 1, 'x'), sn(b));
    m = mk(sn(x), [sn(b - a), sn(b * a), sn(-x)], () => sn(x + nz(-3, 3)));
    ex = `${V('x')} is multiplied by ${sn(a)}, so divide both sides by ${sn(a)}: ${V('x')} = ${sn(b)} ÷ ${par(a)} = ${sn(x)}.${a < 0 ? ' A negative divided by a negative is positive, and a positive divided by a negative is negative.' : ''}`;
  } else if (form === 'xa') {
    a = pick([2, 3, 4, 5, 6, -2, -3, -4]);
    b = x;
    const X = a * x;
    eq = bal(`${a < 0 ? MINUS : ''}${frHTML(V('x'), Math.abs(a))}`, sn(b));
    m = mk(sn(X), [fv(b, a), sn(b + a), sn(-X)], () => sn(X + nz(-4, 4)));
    x = X;
    ex = `${V('x')} is divided by ${sn(a)}, so multiply both sides by ${sn(a)}: ${V('x')} = ${sn(b)} × ${par(a)} = ${sn(X)}.`;
  } else {
    b = -x;
    eq = bal(`${MINUS}${V('x')}`, sn(b));
    m = mk(sn(x), [sn(b), sn(Math.abs(b)), sn(b - 1)], () => sn(x + nz(-3, 3)));
    ex = `${MINUS}${V('x')} means −1 · ${V('x')}. Divide both sides by −1 (or multiply by −1): ${V('x')} = ${sn(x)}.`;
  }
  return {
    skill: 'One-step: multiply or divide',
    prompt: `Solve ${eq}.`,
    vis: card(
      'Inverse operations',
      'undo × with ÷, undo ÷ with ×',
      'Whatever you do to one side, do to the other.',
    ),
    ...m,
    explain: ex,
  };
}
function s11_frac() {
  const [p, q] = pick([
    [2, 3],
    [3, 4],
    [1, 2],
    [1, 3],
    [2, 5],
    [3, 5],
    [-2, 3],
    [-3, 4],
    [-1, 2],
    [5, 6],
    [-4, 5],
  ]);
  const k = nz(-6, 6),
    x = q * k,
    r = p * k;
  const m = mk(sn(x), [fv(r * p, q), fv(r, p * q), sn(-x)], () => sn(x + q * nz(-2, 2)));
  return {
    skill: 'Fraction coefficients',
    prompt: `Solve ${bal(coefX(p, q, 'x'), sn(r))}.`,
    vis: card(
      'Use the reciprocal',
      `${frHTML('<i>a</i>', '<i>b</i>')} · ${frHTML('<i>b</i>', '<i>a</i>')} = 1`,
      'Multiply both sides by the reciprocal of the coefficient.',
    ),
    ...m,
    explain: `Multiply both sides by the reciprocal of ${fracH(p, q)}, which is ${fracH(q, p)}: ${V('x')} = ${sn(r)} · ${fracH(q, p)} = ${sn(x)}. Check: ${fracH(p, q)} · ${par(x)} = ${sn(r)}. ✓`,
  };
}
function s11_prop() {
  const t = pick(['add', 'sub', 'mul', 'div']);
  const a = R(2, 9),
    b = R(-9, 15);
  const eq = {
    sub: bal(L(1, a), sn(b)),
    add: bal(L(1, -a), sn(b)),
    div: bal(coefX(a, 1, 'x'), sn(a * R(-5, 5))),
    mul: bal(frHTML(V('x'), a), sn(b)),
  }[t];
  const N = {
    add: 'Addition Property of Equality',
    sub: 'Subtraction Property of Equality',
    mul: 'Multiplication Property of Equality',
    div: 'Division Property of Equality',
  };
  const m = mk(N[t], Object.values(N), () => N.add);
  const why = {
    add: `${a} is subtracted from ${V('x')}, so you undo it by adding ${a} to both sides.`,
    sub: `${a} is added to ${V('x')}, so you undo it by subtracting ${a} from both sides.`,
    mul: `${V('x')} is divided by ${a}, so you undo it by multiplying both sides by ${a}.`,
    div: `${V('x')} is multiplied by ${a}, so you undo it by dividing both sides by ${a}.`,
  }[t];
  return {
    skill: 'Properties of equality',
    prompt: `Which property of equality would you use to solve ${eq} in one step?`,
    vis: card(
      'Inverse operations',
      '+ ↔ −   × ↔ ÷',
      'Use the opposite of the operation applied to x.',
    ),
    ...m,
    explain: `${why} That is the <b>${N[t]}</b>.`,
  };
}
const W11 = [
  () => {
    const a = pick([18, 24, 35, 42, 55]),
      b = R(10, 60);
    return {
      s: `After spending $${a} on a jacket, you have $${b} left. How much money did you have before you bought the jacket?`,
      eq: bal(L(1, -a), String(b)),
      x: a + b,
      fmt: (v) => `$${v}`,
      bad: [
        [bal(L(1, a), String(b)), b - a],
        [bal(L(1, -a), String(b)), b - a],
        [bal(`${a}${V('x')}`, String(b)), null],
      ],
      eqx: bal(L(1, -b), String(a)),
      why: `Let ${V('x')} be the starting amount. Spending $${a} means subtracting: ${bal(L(1, -a), String(b))}. Add ${a} to both sides: ${V('x')} = ${a + b}.`,
    };
  },
  () => {
    const a = R(6, 18),
      x = R(-12, 25),
      b = x + a;
    return {
      s: `The temperature rose ${a}°F since sunrise. It is now ${b}°F. What was the temperature at sunrise?`,
      eq: bal(L(1, a), String(b)),
      x,
      fmt: (v) => `${sn(v)}°F`,
      bad: [
        [bal(L(1, -a), String(b)), b + a],
        [bal(L(1, a), String(b)), b + a],
        [bal(`${a}${V('x')}`, String(b)), null],
      ],
      eqx: bal(L(1, b), String(a)),
      why: `Let ${V('x')} be the temperature at sunrise. Rising ${a}° means adding: ${bal(L(1, a), sn(b))}. Subtract ${a} from both sides: ${V('x')} = ${sn(x)}.`,
    };
  },
  () => {
    const n = pick([3, 4, 5, 6]),
      b = pick([12, 14, 15, 16, 18, 21]);
    return {
      s: `${n} friends split the cost of a meal equally. Each person pays $${b}. What was the total cost of the meal?`,
      eq: bal(frHTML(V('x'), n), String(b)),
      x: n * b,
      fmt: (v) => `$${v}`,
      bad: [
        [bal(`${n}${V('x')}`, String(b)), null],
        [bal(L(1, -n), String(b)), b + n],
        [bal(frHTML(V('x'), n), String(b)), b + n],
      ],
      eqx: bal(frHTML(V('x'), b), String(n)),
      why: `Let ${V('x')} be the total cost. Splitting equally means dividing by ${n}: ${bal(frHTML(V('x'), n), String(b))}. Multiply both sides by ${n}: ${V('x')} = ${n * b}.`,
    };
  },
  () => {
    const k = pick([12, 14, 15, 16, 18]),
      h = R(2, 6),
      D = k * h;
    return {
      s: `A cyclist rides at ${k} miles per hour. How many hours will it take to ride ${D} miles?`,
      eq: bal(`${k}${V('x')}`, String(D)),
      x: h,
      fmt: (v) => `${v} hours`,
      bad: [
        [bal(frHTML(V('x'), k), String(D)), null],
        [bal(L(1, k), String(D)), D - k],
        [bal(`${k}${V('x')}`, String(D)), D - k],
      ],
      eqx: bal(`${D}${V('x')}`, String(k)),
      why: `Distance = rate × time, so ${bal(`${k}${V('x')}`, String(D))}. Divide both sides by ${k}: ${V('x')} = ${h}.`,
    };
  },
  () => {
    const a = pick([40, 60, 75, 90, 120]),
      e = R(20, 200);
    return {
      s: `A submarine dives down ${a} feet and is now at an elevation of −${e} feet. What was its elevation before the dive?`,
      eq: bal(L(1, -a), sn(-e)),
      x: a - e,
      fmt: (v) => `${sn(v)} ft`,
      bad: [
        [bal(L(1, a), sn(-e)), -e - a],
        [bal(L(1, -a), sn(-e)), -e - a],
        [bal(`${MINUS}${a}${V('x')}`, sn(-e)), null],
      ],
      eqx: bal(L(1, a), String(e)),
      why: `Let ${V('x')} be the starting elevation. Diving down ${a} feet means subtracting ${a}: ${bal(L(1, -a), sn(-e))}. Add ${a} to both sides: ${V('x')} = ${sn(a - e)}.`,
    };
  },
];
function s11_word() {
  const c = pick(W11)();
  const ask = pick(['eq', 'val']);
  let m, prompt;
  if (ask === 'eq') {
    prompt = `${c.s} Which equation models this situation? (Let ${V('x')} be the unknown amount.)`;
    m = mk(c.eq, [...c.bad.map((b) => b[0]).filter((e) => e !== c.eq), c.eqx], () =>
      bal(L(1, nz(-20, 20)), sn(c.x)),
    );
  } else {
    prompt = c.s;
    m = mk(
      c.fmt(c.x),
      c.bad
        .map((b) => b[1])
        .filter((v) => v != null && v !== c.x)
        .map(c.fmt),
      () => c.fmt(c.x + nz(-9, 9)),
    );
  }
  return {
    skill: 'Modeling with one-step equations',
    prompt,
    vis: card(
      'Plan',
      'Words → equation → solve',
      'Name the unknown, write the equation, then undo the operation.',
    ),
    ...m,
    explain: c.why,
  };
}

/* ---------- 1.2 Multi-Step Equations ---------- */
function s12_twoStep() {
  const x = nz(-10, 10),
    form = Math.random() < 0.75 ? 'ax' : 'xa';
  let eq, m, ex;
  if (form === 'ax') {
    const a = pick([2, 3, 4, 5, 6, 7, -2, -3, -4, -5]),
      b = nz(-15, 15),
      c = a * x + b;
    eq = bal(L(a, b), sn(c));
    m = mk(sn(x), [fv(c + b, a), fv(c - a * b, a), sn(-x)], () => sn(x + nz(-3, 3)));
    ex = `Undo the ${b > 0 ? 'addition' : 'subtraction'} first: ${b > 0 ? 'subtract' : 'add'} ${Math.abs(b)} ${b > 0 ? 'from' : 'to'} both sides to get ${bal(coefX(a, 1, 'x'), sn(c - b))}. Then divide by ${sn(a)}: ${V('x')} = ${sn(x)}.`;
  } else {
    const a = pick([2, 3, 4, 5]),
      k = nz(-6, 6),
      X = a * k,
      b = nz(-9, 9),
      c = k + b;
    eq = bal(`${frHTML(V('x'), a)} ${b > 0 ? '+' : '−'} ${Math.abs(b)}`, sn(c));
    m = mk(sn(X), [sn((c + b) * a), fv(c - b, a), sn(c * a - b)], () => sn(X + a * nz(-2, 2)));
    ex = `${b > 0 ? 'Subtract' : 'Add'} ${Math.abs(b)} ${b > 0 ? 'from' : 'to'} both sides: ${bal(frHTML(V('x'), a), sn(c - b))}. Multiply both sides by ${a}: ${V('x')} = ${sn(X)}.`;
  }
  return {
    skill: 'Two-step equations',
    prompt: `Solve ${eq}.`,
    vis: card(
      'Order of undoing',
      'undo + or − first, then × or ÷',
      'Work backwards from the order of operations.',
    ),
    ...m,
    explain: ex,
  };
}
function s12_combine() {
  let a, c, b, x, d;
  do {
    a = nz(-5, 8);
    c = nz(-5, 8);
    b = nz(-12, 12);
    x = nz(-8, 8);
  } while (a + c === 0 || a === c || Math.abs(a + c) === 1);
  d = (a + c) * x + b;
  const lhs = `${coefX(a, 1, 'x')} ${b < 0 ? '−' : '+'} ${Math.abs(b)} ${c < 0 ? '−' : '+'} ${coefX(Math.abs(c), 1, 'x')}`;
  const m = mk(sn(x), [fv(d - b, a), fv(d - b, a - c), fv(d + b, a + c)], () => sn(x + nz(-3, 3)));
  return {
    skill: 'Combining like terms',
    prompt: `Solve ${bal(lhs, sn(d))}.`,
    vis: card(
      'First',
      'combine like terms',
      `${coefX(a, 1, 'x')} and ${c < 0 ? MINUS : ''}${coefX(Math.abs(c), 1, 'x')} are like terms.`,
    ),
    ...m,
    explain: `Combine the ${V('x')}-terms: ${sn(a)} ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${sn(a + c)}, so ${bal(L(a + c, b), sn(d))}. ${b > 0 ? 'Subtract' : 'Add'} ${Math.abs(b)}: ${bal(coefX(a + c, 1, 'x'), sn(d - b))}. Divide by ${sn(a + c)}: ${V('x')} = ${sn(x)}.`,
  };
}
function s12_dist() {
  let a, b, c, x, d;
  do {
    a = pick([2, 3, 4, 5, -2, -3, -4]);
    b = nz(-8, 8);
    c = Math.random() < 0.5 ? 0 : nz(-9, 9);
    x = nz(-8, 8);
    d = a * (x + b) + c;
  } while (Math.abs(d) > 80);
  const lhs = `${sn(a)}(${L(1, b)})${c ? ` ${c > 0 ? '+' : '−'} ${Math.abs(c)}` : ''}`;
  const m = mk(sn(x), [sn(d - c - b), fv(d - c - b, a), sn(-x)], () => sn(x + nz(-3, 3)));
  return {
    skill: 'Distributive property',
    prompt: `Solve ${bal(lhs, sn(d))}.`,
    vis: card(
      'First',
      'distribute',
      `${V('a')}(${V('x')} + ${V('b')}) = ${V('a')}${V('x')} + ${V('a')}${V('b')}`,
    ),
    ...m,
    explain: `Distribute ${sn(a)} to <b>both</b> terms: ${L(a, a * b)}${c ? ` ${c > 0 ? '+' : '−'} ${Math.abs(c)}` : ''} = ${sn(d)}${c ? `, which simplifies to ${bal(L(a, a * b + c), sn(d))}` : ''}. ${a * b + c > 0 ? 'Subtract' : 'Add'} ${Math.abs(a * b + c)}: ${bal(coefX(a, 1, 'x'), sn(d - a * b - c))}. Divide by ${sn(a)}: ${V('x')} = ${sn(x)}.`,
  };
}
const W12 = [
  () => {
    let q, x, p;
    do {
      q = pick([1, 2, 3]);
      x = R(15, 45);
      p = 180 - (2 + q) * x;
    } while (p < 5 || p > 70);
    const ask = pick(['x', 'big']);
    const angs = [x, x + p, q * x],
      big = Math.max(...angs);
    return {
      s: `The angles of a triangle measure ${V('x')}°, (${L(1, p)})°, and ${q === 1 ? '' : q}${V('x')}°.`,
      q:
        ask === 'x'
          ? `What is the value of ${V('x')}?`
          : 'What is the measure of the largest angle?',
      ans: ask === 'x' ? x : big,
      fmt: (v) => (ask === 'x' ? String(v) : `${v}°`),
      bad:
        ask === 'x'
          ? [Math.round((180 - p) / (1 + q)), Math.round((180 + p) / (2 + q)), x + p]
          : [x, 180 - big, Math.max(x, q * x) + p],
      why: `The angles of a triangle add to 180°: ${V('x')} + (${L(1, p)}) + ${q === 1 ? '' : q}${V('x')} = 180. Combine like terms: ${bal(L(2 + q, p), '180')}. Subtract ${p}: ${bal(`${2 + q}${V('x')}`, 180 - p)}. Divide by ${2 + q}: ${V('x')} = ${x}.${ask === 'big' ? ` The angles are ${angs.join('°, ')}°, so the largest is ${big}°.` : ''}`,
    };
  },
  () => {
    const w = R(3, 15),
      a = R(1, 6),
      P = 2 * (2 * w + a) + 2 * w;
    return {
      s: `The length of a rectangular garden is ${a} feet more than twice its width. The perimeter is ${P} feet.`,
      q: 'What is the width of the garden?',
      ans: w,
      fmt: (v) => `${v} ft`,
      bad: [
        2 * w + a,
        Math.round((P - a) / 4),
        Math.round(P / 6) !== w ? Math.round(P / 6) : w + 1,
      ],
      why: `Let ${V('w')} be the width, so the length is 2${V('w')} + ${a}. Perimeter: 2(2${V('w')} + ${a}) + 2${V('w')} = ${P}. Distribute and combine: 6${V('w')} + ${2 * a} = ${P}. Subtract ${2 * a}: 6${V('w')} = ${P - 2 * a}. Divide by 6: ${V('w')} = ${w} ft.`,
    };
  },
  () => {
    const n = R(-20, 40),
      ev = Math.random() < 0.4;
    const k = ev ? 2 * Math.round(n / 2) : n;
    const S = ev ? 3 * k + 6 : 3 * k + 3;
    return {
      s: `The sum of three consecutive ${ev ? 'even ' : ''}integers is ${S}.`,
      q: 'What is the smallest of the three integers?',
      ans: k,
      fmt: sn,
      bad: [k + 1, Math.round(S / 3), ev ? k + 2 : k - 1],
      why: `Let ${V('n')} be the smallest. The integers are ${V('n')}, ${V('n')} + ${ev ? 2 : 1}, and ${V('n')} + ${ev ? 4 : 2}. Their sum is 3${V('n')} + ${ev ? 6 : 3} = ${S}. Subtract ${ev ? 6 : 3}: 3${V('n')} = ${S - (ev ? 6 : 3)}. Divide by 3: ${V('n')} = ${sn(k)}.`,
    };
  },
  () => {
    const F = pick([30, 40, 50, 60]),
      M = pick([15, 20, 25, 35]),
      x = R(3, 12),
      T = F + M * x;
    return {
      s: `A music app charges a one-time fee of $${F} plus $${M} per month. So far you have paid $${T} in all.`,
      q: 'How many months have you had the app?',
      ans: x,
      fmt: (v) => `${v} months`,
      bad: [Math.round(T / M), Math.round((T + F) / M), x + 1],
      why: `${bal(`${F} + ${M}${V('x')}`, String(T))}. Subtract ${F}: ${M}${V('x')} = ${T - F}. Divide by ${M}: ${V('x')} = ${x} months.`,
    };
  },
  () => {
    let s, m, x;
    do {
      s = [R(70, 95), R(70, 95), R(70, 95)];
      m = R(78, 90);
      x = 4 * m - s[0] - s[1] - s[2];
    } while (x < 60 || x > 100);
    return {
      s: `Your first three test scores are ${s.join(', ')}.`,
      q: `What score do you need on the fourth test to have an average of exactly ${m}?`,
      ans: x,
      fmt: String,
      bad: [m, Math.round(3 * m - s[0] - s[1] - s[2] + m / 2), x + 4],
      why: `Average = sum ÷ 4, so ${frHTML(`${s.join(' + ')} + ${V('x')}`, 4)} = ${m}. Multiply by 4: ${s.reduce((a, b) => a + b)} + ${V('x')} = ${4 * m}. Subtract: ${V('x')} = ${x}.`,
    };
  },
];
function s12_word() {
  const c = pick(W12)();
  const m = mk(c.fmt(c.ans), c.bad.filter((v) => v !== c.ans).map(c.fmt), () =>
    c.fmt(c.ans + nz(-6, 6)),
  );
  return {
    skill: 'Multi-step word problems',
    prompt: `${c.s} ${c.q}`,
    vis: card(
      'Plan',
      'Define → write → solve → check',
      'Let a variable stand for the unknown, then write one equation.',
    ),
    ...m,
    explain: c.why,
  };
}

/* ---------- 1.3 Variables on Both Sides ---------- */
function s13_solve() {
  let a, c, b, x, d;
  do {
    a = nz(-6, 9);
    c = nz(-6, 9);
    b = nz(-12, 12);
    x = nz(-9, 9);
    d = (a - c) * x + b;
  } while (a === c || Math.abs(d) > 40);
  const m = mk(sn(x), [fv(d - b, a + c), fv(d + b, a - c), sn(-x)], () => sn(x + nz(-3, 3)));
  return {
    skill: 'Variables on both sides',
    prompt: `Solve ${bal(L(a, b), L(c, d))}.`,
    vis: card(
      'Goal',
      'get all x-terms on one side',
      'Then solve the two-step equation that is left.',
    ),
    ...m,
    explain: `${c > 0 ? 'Subtract' : 'Add'} ${coefX(Math.abs(c), 1, 'x')} ${c > 0 ? 'from' : 'to'} both sides: ${bal(L(a - c, b), sn(d))}. ${b > 0 ? 'Subtract' : 'Add'} ${Math.abs(b)}: ${bal(coefX(a - c, 1, 'x'), sn(d - b))}. Divide by ${sn(a - c)}: ${V('x')} = ${sn(x)}. Check: both sides equal ${sn(a * x + b)}.`,
  };
}
function s13_dist() {
  let a, b, c, x, d;
  do {
    a = pick([2, 3, 4, 5, -2, -3]);
    b = nz(-6, 6);
    c = nz(-5, 7);
    x = nz(-8, 8);
    d = a * (x + b) - c * x;
  } while (a === c || Math.abs(d) > 50);
  const m = mk(sn(x), [fv(d - b, a - c), fv(d - a * b, a + c), sn(-x)], () => sn(x + nz(-3, 3)));
  return {
    skill: 'Distribute, then solve',
    prompt: `Solve ${bal(`${sn(a)}(${L(1, b)})`, L(c, d))}.`,
    vis: card('Steps', 'distribute → collect x → solve', ''),
    ...m,
    explain: `Distribute: ${bal(L(a, a * b), L(c, d))}. Move the ${V('x')}-terms: ${bal(L(a - c, a * b), sn(d))}. Then ${bal(coefX(a - c, 1, 'x'), sn(d - a * b))}, so ${V('x')} = ${sn(x)}.`,
  };
}
function s13_special() {
  const kind = pick(['none', 'inf', 'one']);
  let a,
    b,
    c,
    e,
    k = 0,
    x0 = null;
  do {
    a = pick([2, 3, 4, -2, -3]);
    b = nz(-6, 6);
    c = nz(-4, 5);
  } while (a + c === 0);
  if (kind === 'none') e = nz(-7, 7);
  else if (kind === 'inf') e = 0;
  else {
    x0 = nz(-6, 6);
    k = nz(-3, 3);
    e = -k * x0;
    if (e === 0) {
      x0 = null;
    }
  }
  const isOne = kind === 'one' && x0 !== null;
  if (kind === 'one' && !isOne) e = 0;
  const lhs = `${sn(a)}(${L(1, b)}) ${c < 0 ? '−' : '+'} ${coefX(Math.abs(c), 1, 'x')}`,
    rhs = L(a + c + (isOne ? k : 0), a * b + e);
  const ONE = (v) => `One solution: ${xs(v)}`;
  const right = isOne ? ONE(x0) : kind === 'none' ? 'No solution' : 'Infinitely many solutions';
  const m = mk(
    right,
    ['No solution', 'Infinitely many solutions', ONE(0), isOne ? ONE(-x0) : ONE(a * b)],
    () => ONE(nz(-9, 9)),
  );
  const simp = `Distribute and combine: the left side is ${L(a + c, a * b)}.`;
  const ex = isOne
    ? `${simp} So ${bal(L(a + c, a * b), rhs)}. The ${V('x')}-terms do not cancel: ${bal(coefX(-k, 1, 'x'), sn(e))}, so ${V('x')} = ${sn(x0)}.`
    : kind === 'none'
      ? `${simp} The right side is ${rhs}. Subtracting ${coefX(a + c, 1, 'x')} from both sides leaves ${sn(a * b)} = ${sn(a * b + e)}, which is <b>never true</b>. So there is no solution.`
      : `${simp} That is exactly the right side, ${rhs}. Subtracting gives ${sn(a * b)} = ${sn(a * b)}, which is <b>always true</b>. So every value of ${V('x')} works: infinitely many solutions.`;
  return {
    skill: 'No solution or infinitely many',
    prompt: `How many solutions does ${bal(lhs, rhs)} have?`,
    vis: card(
      'Watch for',
      'x-terms that cancel',
      'If x disappears, check whether the statement left is true or false.',
    ),
    ...m,
    explain: ex,
  };
}
const PLANS = [
  {
    s: (a, b, c, d) =>
      `Gym A charges a $${a} sign-up fee plus $${b} per month. Gym B charges a $${c} sign-up fee plus $${d} per month.`,
    u: 'months',
    q1: 'After how many months will the total costs be the same?',
    q2: 'What is the total cost at either gym when the costs are the same?',
  },
  {
    s: (a, b, c, d) =>
      `Taxi company A charges $${a} plus $${b} per mile. Taxi company B charges $${c} plus $${d} per mile.`,
    u: 'miles',
    q1: 'For how many miles do the two taxis cost the same?',
    q2: 'What is the cost of the ride when the two companies charge the same amount?',
  },
  {
    s: (a, b, c, d) =>
      `Your savings account has $${a} and you add $${b} each week. Your friend’s account has $${c} and she adds $${d} each week.`,
    u: 'weeks',
    q1: 'After how many weeks will you have the same amount of money?',
    q2: 'How much will each of you have at that time?',
  },
  {
    s: (a, b, c, d) =>
      `A tutoring center charges $${a} to register plus $${b} per session. A second center charges $${c} to register plus $${d} per session.`,
    u: 'sessions',
    q1: 'After how many sessions is the total cost the same?',
    q2: 'What is the total cost at that point?',
  },
];
function s13_word() {
  const c = pick(PLANS);
  let a, b, cc, d, x;
  do {
    b = pick([4, 5, 6, 8, 10, 12, 15, 20]);
    d = pick([2, 3, 4, 5, 6, 8, 10]);
    x = R(3, 12);
    a = 5 * R(1, 8);
    cc = a + (b - d) * x;
  } while (b <= d || cc > 200);
  const T = a + b * x,
    ask = pick(['x', 'T']);
  const m =
    ask === 'x'
      ? mk(
          `${x} ${c.u}`,
          [
            `${Math.round((cc + a) / (b + d))} ${c.u}`,
            `${Math.round(cc / d)} ${c.u}`,
            `${x + 1} ${c.u}`,
          ],
          () => `${x + nz(-3, 3)} ${c.u}`,
        )
      : mk(`$${T}`, [`$${cc + d}`, `$${a + b}`, `$${T + b}`], () => `$${T + nz(1, 5) * 5}`);
  return {
    skill: 'Comparing two plans',
    prompt: `${c.s(a, b, cc, d)} ${ask === 'x' ? c.q1 : c.q2}`,
    vis: {
      type: 'graph',
      win: [0, Math.max(14, x + 2), 0, niceCeil((cc + d * Math.max(14, x + 2)) * 1.1)],
      xTitle: c.u,
      yTitle: 'total ($)',
      items: [Gfn((t) => a + b * t, 'curve', 0, 20), Gfn((t) => cc + d * t, 'curve2', 0, 20)],
      reveal: [Gpt(x, T, `(${x}, ${T})`, 'pdot', { anchor: 'end', dx: -8, dy: -10 })],
    },
    ...m,
    explain: `Set the totals equal: ${bal(`${a} + ${b}${V('x')}`, `${cc} + ${d}${V('x')}`)}. Subtract ${d}${V('x')}: ${bal(`${a} + ${b - d}${V('x')}`, cc)}. Subtract ${a}: ${b - d}${V('x')} = ${cc - a}, so ${V('x')} = ${x}. The total then is ${a} + ${b}(${x}) = $${T}. On the graph, this is where the two lines cross.`,
  };
}

/* ---------- 1.4 Absolute Value Equations ---------- */
const ABS = (e) => `|${e}|`;
function s14_basic() {
  const b = nz(-9, 9),
    r = Math.random(),
    c = r < 0.72 ? R(1, 10) : r < 0.86 ? 0 : -R(1, 8);
  const sols = c > 0 ? [-b - c, -b + c] : c === 0 ? [-b] : [];
  const m = mk(
    solsH(sols),
    [
      solsH([b - c, b + c].filter((v, i, a) => c !== 0 || i === 0)),
      solsH([Math.abs(c) - b]),
      c < 0 ? solsH([-b - Math.abs(c), -b + Math.abs(c)]) : 'No solution',
      solsH([c - b, -c - b].length ? [c - b] : []),
    ],
    () => solsH([-b + c + nz(1, 3)]),
  );
  const ex =
    c < 0
      ? `An absolute value is a distance, so it is never negative. |${L(1, b)}| = ${sn(c)} has <b>no solution</b>.`
      : c === 0
        ? `Only 0 has an absolute value of 0, so ${bal(L(1, b), '0')} and ${V('x')} = ${sn(-b)}.`
        : `Write two equations: ${bal(L(1, b), sn(c))} or ${bal(L(1, b), sn(-c))}. So ${V('x')} = ${sn(-b + c)} or ${V('x')} = ${sn(-b - c)}. Both are ${c} units from ${sn(-b)} on a number line.`;
  return {
    skill: 'Absolute value equations',
    prompt: `Solve ${bal(ABS(L(1, b)), sn(c))}.`,
    vis: card(
      'Absolute value = distance',
      `|${V('a')}| = ${V('c')} → ${V('a')} = ${V('c')} or ${V('a')} = −${V('c')}`,
      'If c is negative, there is no solution.',
    ),
    rvis: {
      type: 'nline',
      lo: -b - 12,
      hi: -b + 12,
      parts: sols.map((s) => ({ a: s, b: s })),
      note: sols.length === 2 ? `Both solutions are ${c} units from ${sn(-b)}.` : '',
    },
    ...m,
    explain: ex,
  };
}
function s14_isolate() {
  let a, b, k, mm, c;
  do {
    a = pick([2, 3, 4, 5, -2, -3]);
    b = nz(-8, 8);
    k = nz(-9, 9);
    mm = Math.random() < 0.82 ? R(1, 8) : -R(1, 6);
    c = a * mm + k;
  } while (Math.abs(c) > 60);
  const sols = mm > 0 ? [-b - mm, -b + mm] : [];
  const lhs = `${sn(a)}${ABS(L(1, b))} ${k > 0 ? '+' : '−'} ${Math.abs(k)}`;
  const w = c - k;
  const m = mk(
    solsH(sols),
    [
      solsH([-b - Math.abs(w), -b + Math.abs(w)]),
      mm > 0 ? 'No solution' : solsH([-b - Math.abs(mm), -b + Math.abs(mm)]),
      solsH([b - Math.abs(mm), b + Math.abs(mm)]),
      solsH([-b + mm]),
    ],
    () => solsH([-b + R(1, 9)]),
  );
  return {
    skill: 'Isolate the absolute value',
    prompt: `Solve ${bal(lhs, sn(c))}.`,
    vis: card(
      'First',
      'isolate |…|',
      'Undo the addition or subtraction, then the multiplication, before you split into two equations.',
    ),
    ...m,
    explain: `${k > 0 ? 'Subtract' : 'Add'} ${Math.abs(k)}: ${bal(`${sn(a)}${ABS(L(1, b))}`, sn(w))}. Divide by ${sn(a)}: ${bal(ABS(L(1, b)), sn(mm))}. ${mm > 0 ? `So ${L(1, b)} = ${mm} or ${L(1, b)} = −${mm}, giving ${solsH(sols)}.` : `An absolute value cannot equal a negative number, so there is <b>no solution</b>.`}`,
  };
}
function s14_linear() {
  let a, k, s1, c, b, s2;
  do {
    a = pick([2, 3, 4, -2, -3]);
    k = R(1, 4);
    c = Math.abs(a) * k;
    s1 = nz(-6, 6);
    b = c - a * s1;
    s2 = s1 - (2 * c) / a;
  } while (Math.abs(b) > 20 || s1 === s2);
  const m = mk(
    solsH([s1, s2]),
    [solsH([s1]), solsH([-s1, -s2]), solsH([c - b, -c - b]), solsH([s1, -s2])],
    () => solsH([s1, s2 + nz(1, 3)]),
  );
  return {
    skill: '|ax + b| = c',
    prompt: `Solve ${bal(ABS(L(a, b)), String(c))}.`,
    vis: card(
      'Two cases',
      `${V('a')}${V('x')} + ${V('b')} = ${V('c')} &nbsp;or&nbsp; ${V('a')}${V('x')} + ${V('b')} = −${V('c')}`,
      'Solve each case for x.',
    ),
    ...m,
    explain: `Case 1: ${bal(L(a, b), String(c))} → ${bal(coefX(a, 1, 'x'), sn(c - b))} → ${V('x')} = ${sn((c - b) / a)}. Case 2: ${bal(L(a, b), sn(-c))} → ${bal(coefX(a, 1, 'x'), sn(-c - b))} → ${V('x')} = ${sn((-c - b) / a)}. Both check, so the solutions are ${solsH([s1, s2])}.`,
  };
}
function s14_extr() {
  const c = pick([2, 3]),
    k = nz(-4, 4),
    a = (c === 2 ? 3 : 4) * k;
  const x1 = a / (c - 1),
    x2 = -a / (c + 1);
  const good = a > 0 ? x1 : x2,
    bad = a > 0 ? x2 : x1;
  const m = mk(solsH([good]), [solsH([bad]), solsH([x1, x2]), 'No solution'], () =>
    solsH([good + 1]),
  );
  return {
    skill: 'Extraneous solutions',
    prompt: `Solve ${bal(ABS(L(1, a)), `${c}${V('x')}`)}. Check for extraneous solutions.`,
    vis: card(
      'Careful',
      'check every answer',
      'The right side must not be negative, because an absolute value never is.',
    ),
    ...m,
    explain: `Case 1: ${bal(L(1, a), `${c}${V('x')}`)} gives ${V('x')} = ${sn(x1)}. Case 2: ${bal(L(1, a), `−${c}${V('x')}`)} gives ${V('x')} = ${sn(x2)}. Check: ${V('x')} = ${sn(bad)} makes the right side ${sn(c * bad)}, which is negative, so it is <b>extraneous</b>. Only ${xs(good)} works: |${sn(good + a)}| = ${sn(c * good)}.`,
  };
}
function s14_two() {
  let p, r, x1, x2, u, w, s, q;
  do {
    p = pick([1, 2, 3]);
    r = pick([1, 2, 3, 4]);
    x1 = nz(-6, 6);
    x2 = nz(-6, 6);
    u = (p - r) * x1;
    w = (p + r) * x2;
    s = (u - w) / 2;
    q = (-u - w) / 2;
  } while (
    p === r ||
    x1 === x2 ||
    !isInt(s) ||
    !isInt(q) ||
    Math.abs(q) > 15 ||
    Math.abs(s) > 15 ||
    q === s
  );
  const m = mk(solsH([x1, x2]), [solsH([x1]), solsH([x2]), solsH([-x1, -x2])], () =>
    solsH([x1, x2 + 1]),
  );
  return {
    skill: 'Two absolute values',
    prompt: `Solve ${bal(ABS(L(p, q)), ABS(L(r, s)))}.`,
    vis: card(
      'Two cases',
      'inside = inside &nbsp;or&nbsp; inside = −(inside)',
      'Solve both equations.',
    ),
    ...m,
    explain: `Case 1: ${bal(L(p, q), L(r, s))} gives ${V('x')} = ${sn(x1)}. Case 2: ${bal(L(p, q), `−(${L(r, s)})`)} gives ${bal(L(p, q), L(-r, -s))}, so ${V('x')} = ${sn(x2)}. The solutions are ${solsH([x1, x2])}.`,
  };
}
const TOL = [
  {
    s: (t, d) =>
      `A machine fills juice bottles with ${t} milliliters of juice. The actual amount can differ from ${t} mL by up to ${d} mL.`,
    t: () => pick([355, 450, 500]),
    d: () => R(3, 9),
    u: 'mL',
    what: 'the least and greatest amounts of juice in a bottle',
  },
  {
    s: (t, d) =>
      `A heater keeps a fish tank at ${t}°F. The temperature can differ from ${t}°F by at most ${d}°F.`,
    t: () => pick([74, 76, 78]),
    d: () => R(1, 3),
    u: '°F',
    what: 'the lowest and highest temperatures of the tank',
  },
  {
    s: (t, d) =>
      `A bowler’s average score is ${t}. This season, her scores differ from her average by at most ${d} points.`,
    t: () => R(140, 190),
    d: () => R(10, 25),
    u: 'points',
    what: 'her lowest and highest scores',
  },
  {
    s: (t, d) => `A survey says ${t}% of students walk to school, with a margin of error of ${d}%.`,
    t: () => R(30, 60),
    d: () => R(2, 5),
    u: '%',
    what: 'the least and greatest percents of students who walk to school',
  },
];
function s14_word() {
  const c = pick(TOL),
    t = c.t(),
    d = c.d();
  const u = (v) => `${sn(v)}${c.u.startsWith('°') || c.u === '%' ? '' : ' '}${c.u}`;
  const opt = (e, a, b) => `${e}; &nbsp;${u(a)} and ${u(b)}`;
  const m = mk(
    opt(bal(ABS(`${V('x')} − ${t}`), d), t - d, t + d),
    [
      opt(bal(ABS(`${V('x')} + ${t}`), d), -t - d, -t + d),
      opt(bal(ABS(`${V('x')} − ${t}`), d), t, t + d),
      opt(bal(ABS(`${V('x')} − ${d}`), t), d - t, d + t),
    ],
    () => opt(bal(ABS(`${V('x')} − ${t}`), d), t - 2 * d, t + 2 * d),
  );
  return {
    skill: 'Absolute value in context',
    prompt: `${c.s(t, d)} Which absolute value equation and solutions give ${c.what}?`,
    vis: card(
      'Distance from the target',
      `|actual − target| = allowed difference`,
      'The two solutions are the extremes.',
    ),
    rvis: {
      type: 'nline',
      lo: t - d - 3,
      hi: t + d + 3,
      parts: [
        { a: t - d, b: t - d },
        { a: t + d, b: t + d },
      ],
      note: `Both are ${d} away from ${t}.`,
    },
    ...m,
    explain: `The amount ${V('x')} is at most ${d} away from ${t}, so the extremes satisfy ${bal(ABS(`${V('x')} − ${t}`), d)}. Then ${V('x')} − ${t} = ${d} gives ${t + d}, and ${V('x')} − ${t} = −${d} gives ${t - d}.`,
  };
}

/* ---------- 1.5 Rewriting Equations and Formulas ---------- */
function s15_solveY() {
  let A, B, k;
  do {
    A = nz(-6, 6);
    B = pick([2, 3, 4, 5, -2, -3, -4, -1]);
    k = nz(-6, 6);
  } while (Math.abs(A) === Math.abs(B));
  const C = B * k;
  const m = mk(yEq(-A, B, k), [yEq(A, B, k), yEq(-A, 1, k), yEq(-A, B, C), yEq(-A, B, -k)], () =>
    yEq(-A, B, k + nz(1, 3)),
  );
  return {
    skill: 'Solve for y',
    prompt: `Solve ${stdH(A, B, C)} for ${V('y')}.`,
    vis: card(
      'Goal',
      `${V('y')} = …`,
      'Move the x-term to the other side, then divide every term by the coefficient of y.',
    ),
    ...m,
    explain: `${A > 0 ? 'Subtract' : 'Add'} ${coefX(Math.abs(A), 1, 'x')} ${A > 0 ? 'from' : 'to'} both sides: ${bal(coefX(B, 1, 'y'), `${sn(C)} ${A > 0 ? '−' : '+'} ${coefX(Math.abs(A), 1, 'x')}`)}. Divide <b>every</b> term by ${sn(B)}: ${yEq(-A, B, k)}.`,
  };
}
const v = V,
  fr = frHTML;
const FORM = [
  {
    f: `${v('A')} = ${fr(1, 2)}${v('b')}${v('h')}`,
    n: 'area of a triangle',
    for: 'h',
    ans: `${v('h')} = ${fr(`2${v('A')}`, v('b'))}`,
    w: [
      `${v('h')} = ${fr(v('A'), `2${v('b')}`)}`,
      `${v('h')} = ${fr(`2${v('b')}`, v('A'))}`,
      `${v('h')} = 2${v('A')} − ${v('b')}`,
    ],
    why: `Multiply both sides by 2: 2${v('A')} = ${v('b')}${v('h')}. Divide by ${v('b')}: ${v('h')} = ${fr(`2${v('A')}`, v('b'))}.`,
  },
  {
    f: `${v('P')} = 2${v('ℓ')} + 2${v('w')}`,
    n: 'perimeter of a rectangle',
    for: 'w',
    ans: `${v('w')} = ${fr(`${v('P')} − 2${v('ℓ')}`, 2)}`,
    w: [
      `${v('w')} = ${fr(`${v('P')} + 2${v('ℓ')}`, 2)}`,
      `${v('w')} = ${fr(v('P'), 2)} − 2${v('ℓ')}`,
      `${v('w')} = ${v('P')} − ${v('ℓ')}`,
    ],
    why: `Subtract 2${v('ℓ')}: ${v('P')} − 2${v('ℓ')} = 2${v('w')}. Divide by 2: ${v('w')} = ${fr(`${v('P')} − 2${v('ℓ')}`, 2)}.`,
  },
  {
    f: `${v('d')} = ${v('r')}${v('t')}`,
    n: 'distance',
    for: 't',
    ans: `${v('t')} = ${fr(v('d'), v('r'))}`,
    w: [
      `${v('t')} = ${v('d')}${v('r')}`,
      `${v('t')} = ${fr(v('r'), v('d'))}`,
      `${v('t')} = ${v('d')} − ${v('r')}`,
    ],
    why: `${v('t')} is multiplied by ${v('r')}, so divide both sides by ${v('r')}: ${v('t')} = ${fr(v('d'), v('r'))}.`,
  },
  {
    f: `${v('I')} = ${v('P')}${v('r')}${v('t')}`,
    n: 'simple interest',
    for: 't',
    ans: `${v('t')} = ${fr(v('I'), `${v('P')}${v('r')}`)}`,
    w: [
      `${v('t')} = ${v('I')}${v('P')}${v('r')}`,
      `${v('t')} = ${fr(`${v('P')}${v('r')}`, v('I'))}`,
      `${v('t')} = ${v('I')} − ${v('P')}${v('r')}`,
    ],
    why: `${v('t')} is multiplied by ${v('P')}${v('r')}, so divide both sides by ${v('P')}${v('r')}: ${v('t')} = ${fr(v('I'), `${v('P')}${v('r')}`)}.`,
  },
  {
    f: `${v('V')} = ${v('ℓ')}${v('w')}${v('h')}`,
    n: 'volume of a box',
    for: 'h',
    ans: `${v('h')} = ${fr(v('V'), `${v('ℓ')}${v('w')}`)}`,
    w: [
      `${v('h')} = ${v('V')}${v('ℓ')}${v('w')}`,
      `${v('h')} = ${fr(`${v('ℓ')}${v('w')}`, v('V'))}`,
      `${v('h')} = ${v('V')} − ${v('ℓ')}${v('w')}`,
    ],
    why: `Divide both sides by ${v('ℓ')}${v('w')}: ${v('h')} = ${fr(v('V'), `${v('ℓ')}${v('w')}`)}.`,
  },
  {
    f: `${v('C')} = 2π${v('r')}`,
    n: 'circumference',
    for: 'r',
    ans: `${v('r')} = ${fr(v('C'), '2π')}`,
    w: [`${v('r')} = 2π${v('C')}`, `${v('r')} = ${v('C')} − 2π`, `${v('r')} = ${fr('2π', v('C'))}`],
    why: `Divide both sides by 2π: ${v('r')} = ${fr(v('C'), '2π')}.`,
  },
  {
    f: `${v('F')} = ${fr(9, 5)}${v('C')} + 32`,
    n: 'temperature conversion',
    for: 'C',
    ans: `${v('C')} = ${fr(5, 9)}(${v('F')} − 32)`,
    w: [
      `${v('C')} = ${fr(9, 5)}(${v('F')} − 32)`,
      `${v('C')} = ${fr(5, 9)}${v('F')} − 32`,
      `${v('C')} = ${fr(5, 9)}(${v('F')} + 32)`,
    ],
    why: `Subtract 32: ${v('F')} − 32 = ${fr(9, 5)}${v('C')}. Multiply by the reciprocal ${fr(5, 9)}: ${v('C')} = ${fr(5, 9)}(${v('F')} − 32).`,
  },
  {
    f: `${v('y')} = ${v('m')}${v('x')} + ${v('b')}`,
    n: 'slope-intercept form',
    for: 'x',
    ans: `${v('x')} = ${fr(`${v('y')} − ${v('b')}`, v('m'))}`,
    w: [
      `${v('x')} = ${fr(`${v('y')} + ${v('b')}`, v('m'))}`,
      `${v('x')} = ${fr(v('y'), v('m'))} − ${v('b')}`,
      `${v('x')} = ${v('m')}(${v('y')} − ${v('b')})`,
    ],
    why: `Subtract ${v('b')}: ${v('y')} − ${v('b')} = ${v('m')}${v('x')}. Divide by ${v('m')}: ${v('x')} = ${fr(`${v('y')} − ${v('b')}`, v('m'))}.`,
  },
  {
    f: `${v('A')} = ${fr(1, 2)}${v('h')}(${v('b')}<sub>1</sub> + ${v('b')}<sub>2</sub>)`,
    n: 'area of a trapezoid',
    for: 'h',
    ans: `${v('h')} = ${fr(`2${v('A')}`, `${v('b')}<sub>1</sub> + ${v('b')}<sub>2</sub>`)}`,
    w: [
      `${v('h')} = ${fr(v('A'), `2(${v('b')}<sub>1</sub> + ${v('b')}<sub>2</sub>)`)}`,
      `${v('h')} = 2${v('A')} − (${v('b')}<sub>1</sub> + ${v('b')}<sub>2</sub>)`,
      `${v('h')} = ${fr(`${v('b')}<sub>1</sub> + ${v('b')}<sub>2</sub>`, `2${v('A')}`)}`,
    ],
    why: `Multiply by 2: 2${v('A')} = ${v('h')}(${v('b')}<sub>1</sub> + ${v('b')}<sub>2</sub>). Divide by (${v('b')}<sub>1</sub> + ${v('b')}<sub>2</sub>).`,
  },
  {
    f: `${v('a')}${v('x')} + ${v('b')} = ${v('c')}`,
    n: 'a literal equation',
    for: 'x',
    ans: `${v('x')} = ${fr(`${v('c')} − ${v('b')}`, v('a'))}`,
    w: [
      `${v('x')} = ${fr(`${v('c')} + ${v('b')}`, v('a'))}`,
      `${v('x')} = ${fr(v('c'), v('a'))} − ${v('b')}`,
      `${v('x')} = ${v('a')}(${v('c')} − ${v('b')})`,
    ],
    why: `Subtract ${v('b')}: ${v('a')}${v('x')} = ${v('c')} − ${v('b')}. Divide by ${v('a')}: ${v('x')} = ${fr(`${v('c')} − ${v('b')}`, v('a'))}.`,
  },
  {
    f: `${v('a')}${v('x')} − ${v('b')}${v('x')} = ${v('c')}`,
    n: 'a literal equation',
    for: 'x',
    ans: `${v('x')} = ${fr(v('c'), `${v('a')} − ${v('b')}`)}`,
    w: [
      `${v('x')} = ${fr(v('c'), `${v('a')}${v('b')}`)}`,
      `${v('x')} = ${fr(v('c'), v('a'))} − ${v('b')}`,
      `${v('x')} = ${v('c')}(${v('a')} − ${v('b')})`,
    ],
    why: `Factor out ${v('x')}: ${v('x')}(${v('a')} − ${v('b')}) = ${v('c')}. Divide by (${v('a')} − ${v('b')}).`,
  },
  {
    f: `${v('S')} = 180(${v('n')} − 2)`,
    n: 'sum of a polygon’s angles',
    for: 'n',
    ans: `${v('n')} = ${fr(v('S'), 180)} + 2`,
    w: [
      `${v('n')} = ${fr(v('S'), 180)} − 2`,
      `${v('n')} = ${fr(`${v('S')} − 2`, 180)}`,
      `${v('n')} = 180${v('S')} + 2`,
    ],
    why: `Divide by 180: ${fr(v('S'), 180)} = ${v('n')} − 2. Add 2: ${v('n')} = ${fr(v('S'), 180)} + 2.`,
  },
];
function s15_formula() {
  const c = pick(FORM);
  const m = mk(c.ans, c.w, () => c.w[0]);
  return {
    skill: 'Rewriting formulas',
    prompt: `The formula for ${c.n} is ${c.f}. Solve for ${V(c.for)}.`,
    vis: card(
      'Treat letters like numbers',
      `solve for ${V(c.for)}`,
      'Undo the operations around that variable, in reverse order.',
    ),
    ...m,
    explain: c.why,
  };
}
const USEF = [
  () => {
    const r = pick([40, 45, 50, 55, 60, 65]),
      t = R(2, 6),
      d = r * t;
    return {
      s: `A train travels ${d} miles at an average speed of ${r} miles per hour.`,
      q: 'How long does the trip take?',
      ans: t,
      fmt: (v) => `${v} hours`,
      bad: [d * r, r - t > 0 ? Math.round(d / (r + 10)) : t + 1, d - r].filter((v) => v > 0),
      f: `${v('d')} = ${v('r')}${v('t')}`,
      why: `Solve ${v('d')} = ${v('r')}${v('t')} for ${v('t')}: ${v('t')} = ${fr(v('d'), v('r'))} = ${fr(d, r)} = ${t} hours.`,
    };
  },
  () => {
    const k = R(-3, 10),
      F = 32 + 9 * k,
      C = 5 * k;
    return {
      s: `The temperature is ${F}°F.`,
      q: 'What is the temperature in degrees Celsius? Use F = (9/5)C + 32.',
      ans: C,
      fmt: (v) => `${sn(v)}°C`,
      bad: [
        Math.round((5 / 9) * F - 32),
        Math.round((5 / 9) * (F + 32)),
        Math.round((9 / 5) * (F - 32)),
      ],
      f: `${v('F')} = ${fr(9, 5)}${v('C')} + 32`,
      why: `Solve for ${v('C')}: ${v('C')} = ${fr(5, 9)}(${v('F')} − 32) = ${fr(5, 9)}(${F} − 32) = ${fr(5, 9)}(${F - 32}) = ${sn(C)}°C.`,
    };
  },
  () => {
    const l = R(8, 25),
      w = R(3, l - 1),
      P = 2 * l + 2 * w;
    return {
      s: `A rectangular garden has a perimeter of ${P} feet and a length of ${l} feet.`,
      q: 'What is its width?',
      ans: w,
      fmt: (v) => `${v} ft`,
      bad: [
        P - l,
        Math.round(P / 2 - 2 * l) > 0 ? Math.round(P / 2 - 2 * l) : w + 3,
        Math.round((P + 2 * l) / 2),
      ],
      f: `${v('P')} = 2${v('ℓ')} + 2${v('w')}`,
      why: `Solve for ${v('w')}: ${v('w')} = ${fr(`${v('P')} − 2${v('ℓ')}`, 2)} = ${fr(`${P} − ${2 * l}`, 2)} = ${w} ft.`,
    };
  },
  () => {
    const P = pick([500, 800, 1000, 1200, 2000]),
      r = pick([2, 3, 4, 5, 6]),
      t = R(2, 5),
      I = ((P * r) / 100) * t;
    return {
      s: `You deposit $${P} in an account that earns simple interest. After ${t} years, you have earned $${I} in interest.`,
      q: 'What is the annual interest rate?',
      ans: r,
      fmt: (v) => `${v}%`,
      bad: [r * t, Math.round((I / P) * 100), r + 1],
      f: `${v('I')} = ${v('P')}${v('r')}${v('t')}`,
      why: `Solve for ${v('r')}: ${v('r')} = ${fr(v('I'), `${v('P')}${v('t')}`)} = ${fr(I, `${P}(${t})`)} = ${r / 100}, which is ${r}%.`,
    };
  },
  () => {
    const b = pick([4, 6, 8, 10, 12]),
      h = R(3, 15),
      A = (b * h) / 2;
    return {
      s: `A triangular sail has an area of ${A} square feet and a base of ${b} feet.`,
      q: 'What is the height of the sail?',
      ans: h,
      fmt: (v) => `${v} ft`,
      bad: [A / b, A * 2, A - b].map((v) => Math.round(v)),
      f: `${v('A')} = ${fr(1, 2)}${v('b')}${v('h')}`,
      why: `Solve for ${v('h')}: ${v('h')} = ${fr(`2${v('A')}`, v('b'))} = ${fr(2 * A, b)} = ${h} ft.`,
    };
  },
];
function s15_word() {
  const c = pick(USEF)();
  const m = mk(c.fmt(c.ans), c.bad.filter((x) => x !== c.ans && isFinite(x)).map(c.fmt), () =>
    c.fmt(c.ans + nz(1, 4)),
  );
  return {
    skill: 'Using formulas',
    prompt: `${c.s} ${c.q}`,
    vis: card('Formula', c.f, 'Solve the formula for the unknown first, then substitute.'),
    ...m,
    explain: c.why,
  };
}

export default {
  1.1: {
    name: 'Solving Simple Equations',
    skills: 'One-step equations with addition, subtraction, multiplication and division',
    color: 'var(--s1)',
    gens: [s11_addsub, s11_muldiv, s11_frac, s11_prop],
    word: [s11_word],
  },
  1.2: {
    name: 'Solving Multi-Step Equations',
    skills: 'Two-step equations, like terms, the distributive property',
    color: 'var(--s2)',
    gens: [s12_twoStep, s12_combine, s12_dist],
    word: [s12_word],
  },
  1.3: {
    name: 'Variables on Both Sides',
    skills: 'Collect x-terms, no solution, infinitely many solutions',
    color: 'var(--s3)',
    gens: [s13_solve, s13_dist, s13_special],
    word: [s13_word],
  },
  1.4: {
    name: 'Absolute Value Equations',
    skills: 'Two cases, isolating |…|, no solution, extraneous solutions',
    color: 'var(--s4)',
    gens: [s14_basic, s14_isolate, s14_linear, s14_extr, s14_two],
    word: [s14_word],
  },
  1.5: {
    name: 'Rewriting Equations & Formulas',
    skills: 'Solve for y, rewrite formulas, use formulas',
    color: 'var(--s5)',
    gens: [s15_solveY, s15_formula],
    word: [s15_word],
  },
};
