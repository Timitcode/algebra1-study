# Lesson 2: How the code is organized

## The idea

### Modules

A **module** is a file with its own private scope. Nothing inside it is visible
to other files unless it is `export`ed, and a file can only use what it
`import`s:

```js
// src/engine/format.js
export const sn = (n) => { ... };        // shared with other files

// src/chapters/ch1.js
import { sn } from '../engine/format.js'; // asks for exactly what it needs
```

Why this matters:

- **No name collisions.** Chapters 3 and 4 each define their own `slopeTri`
  helper. In the single-file prototype that only worked because each chapter
  was wrapped in a function to hide its names. Modules give that for free.
- **Dependencies you can see.** The imports at the top of a file tell you
  everything it depends on. ESLint's `no-undef` rule checks that there are no
  hidden dependencies: if a file uses a name it never imported, lint fails.
- **Testable pieces.** A test can import one function and check it alone (Lesson 3).

### Layers

The code is split into four layers. Each layer may only import from the layers
**below** it:

```
ui/         the page: buttons, timer, scoring, results          (uses the DOM)
  ↓
chapters/   question generators, one file per chapter
  ↓
render/     turn a description of a visual into an SVG/HTML string
  ↓
engine/     random numbers, math, text formatting, answer choices
```

The bottom three layers never touch the page (`document`). They take data in
and return strings. Functions like that are called **pure**, and they are the easy
kind to test: same input, same output, no setup. Only `ui/` deals with the
browser. This is the most useful idea in this lesson: **keep the logic away
from the page, and keep the page code thin.**

### Folder map

```
index.html              the page skeleton; loads src/styles/main.css and src/main.js
src/main.js             entry point: starts the hero, the start screen and the game
src/engine/
  random.js             rand(), R(a,b), pick, nz, shuffle, plus seed() for tests
  math.js               gcd, lcm, frac, isInt
  format.js             numbers and expressions as HTML: sn(-3) → "−3", fractions, …
  choices.js            mk(): build 4 unique choices and record the correct index
src/render/
  graph.js              coordinate graphs (lines, points, shaded regions)
  numberLine.js         number lines for inequalities
  table.js, mapping.js  x/y tables and mapping diagrams
  visual.js             renderVisual(): picks the right renderer for a question
src/chapters/
  ch1.js … ch5.js       the generators, grouped by section
  index.js              CHAPTERS (the list shown on screen) and PRESETS (final review, mixed)
src/ui/
  setup.js              chapter cards and section checkboxes
  game.js               the quiz loop: plan → show → answer → score → results
  hero.js               the animated graph on the start screen
  storage.js, dom.js    small helpers
tests/                  automated tests (Lesson 3)
scripts/                dev server and build script
```

### The contract: what a generator returns

Every question in the game comes from a **generator**: a function with no
arguments that returns a plain object. Here is a real one, from
`src/chapters/ch1.js`:

```js
function s11_addsub() {
  const x = nz(-15, 20),            // the answer, chosen FIRST so it is always an integer
    a = nz(-12, 12),
    form = pick(['xa', 'ax']),
    swap = rand() < 0.3;
  const b = x + a;                   // build the equation backwards from the answer
  const lhs = form === 'xa' ? L(1, a) : `${sn(a)} + ${V('x')}`;
  const eq = swap ? bal(sn(b), lhs) : bal(lhs, sn(b));
  const m = mk(sn(x), [sn(b + a), sn(-x), sn(b)], () => sn(x + nz(-4, 4)));
  return {
    skill: 'One-step: add or subtract',          // shown on the chip and in "skills to review"
    prompt: `Solve ${eq}.`,                       // HTML
    vis: card('Inverse operations', ...),         // what to draw beside the question
    ...m,                                          // choices: [...4 strings], answer: index
    explain: `Subtract ${amt} from both sides …`, // shown after answering
  };
}
```

Two ideas carry the whole question bank:

1. **Work backwards from the answer.** Pick `x` first, then build `b = x + a`.
   The answer is then always a clean integer. Picking `a` and `b` first and
   solving would sometimes produce `x = 3.333…`.
2. **Distractors are real mistakes.** `b + a` is what a student gets by adding
   instead of subtracting, and `-x` is a sign error. `mk()` removes duplicates
   (two mistakes can give the same number) and uses the last argument, a
   "filler" function, to top the list back up to four.

Every generator follows the same contract:

| Field               | Required | Meaning                                                                          |
| ------------------- | -------- | -------------------------------------------------------------------------------- |
| `skill`             | yes      | Short skill name                                                                 |
| `prompt`            | yes      | The question, as HTML                                                            |
| `choices`, `answer` | yes      | Usually from `mk()`: 3–4 unique strings and the index of the correct one         |
| `explain`           | yes      | The worked explanation, as HTML                                                  |
| `vis`               | yes      | Visual spec: `{ type: 'graph' \| 'nline' \| 'table' \| 'card' \| 'mapping', … }` |
| `rvis`              | no       | A different visual to show after answering ("reveal")                            |

The UI never needs to know which chapter a question came from. It only reads
these fields. That separation is why adding Chapter 5 never required touching
`game.js`.

### Sections and chapters

At the bottom of each chapter file, generators are registered by section:

```js
export default {
  '1.1': {
    name: 'Solving Simple Equations',
    skills: 'One-step equations with …',
    color: 'var(--s1)',
    gens: [s11_addsub, s11_muldiv, s11_frac, s11_prop],  // regular questions
    word: [s11_word],                                     // word problems
  },
  ...
};
```

`src/chapters/index.js` lists the chapters and presets. To add Chapter 6 you
write `ch6.js`, import it there, and add one line to `CHAPTERS`.

**Section ids must be quoted strings.** `'6.10'` and `6.10` are different: the
unquoted number 6.10 is just 6.1, so it would silently replace section 6.1.
Prettier is set to keep the quotes (`quoteProps: "preserve"`), and ESLint's
`no-dupe-keys` rule would report the collision.

### How a round is planned (`ui/game.js`, `buildPlan`)

1. About 30% of the slots (at least 2) are marked as word problems.
2. The chosen sections are shuffled and repeated to fill the round, so every
   section appears about equally often.
3. For each section, generators are drawn from a shuffled "bag" without
   replacement, so you don't see the same type twice before seeing the others.

## Do it

1. Open `src/chapters/ch1.js` and find `s11_addsub`. Change `nz(-15, 20)` to
   `nz(1, 9)` so answers are small positive numbers. Run `npm run dev` and play
   section 1.1. Then undo the change.
2. Find where a graph question builds its `vis` (search `type: 'graph'` in
   `ch5.js`). Compare `items` (drawn before answering) and `reveal` (added after).
3. Open `src/render/visual.js`. It is a dispatcher: one `if` per visual type.

## Check

- Why can't `render/graph.js` import from `ui/game.js`?
- Why is the answer chosen before the equation is built?
- What would break if a generator returned `answer: 4` with only 4 choices?
  (Hint: indexes start at 0.)

## Go deeper

- Read `mk()` in `src/engine/choices.js` (14 lines). Why does the loop stop
  after 80 tries?
- The layering rule could be enforced automatically with ESLint's
  `no-restricted-imports`. Try adding it for `src/engine/**`.
