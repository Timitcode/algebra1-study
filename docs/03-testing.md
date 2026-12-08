# Lesson 3: Testing random code

## The idea

A test is code that checks other code and fails loudly when something is
wrong. Tests are what let you change code without fear: you make a change,
run `npm test`, and in 5 seconds you know whether you broke anything you
cared enough to test.

This project has two kinds of tests.

### 1. Unit tests: exact answers (`tests/format.test.js`)

A unit test calls one function with a known input and checks the exact output:

```js
test('sn uses a real minus sign and rounds away float noise', () => {
  assert.equal(sn(-3), '−3'); // U+2212, not a hyphen
  assert.equal(sn(0.1 + 0.2), '0.3'); // not 0.30000000000000004
});
```

Use unit tests for small helpers whose correct output you can write down.

### 2. Property tests: rules that must always hold (`tests/generators.test.js`)

Generators are random, so you can't write down "the" expected output. Instead
you check **properties** that must be true for every question:

- there are 3 or 4 choices, all different;
- `answer` points at one of them;
- no text contains `NaN`, `undefined`, `null` or `[object …]`;
- no long decimals like `0.30000000000000004` appear;
- the visual renders before and after answering.

Then you run each generator many times. One run proves little; 300 runs for
each of the 155 generators (46,500 questions) find the rare combinations that
break things, like a slope that happens to be 0 or two mistakes that produce
the same number.

### Seeds: making randomness repeatable

A failing random test is useless if you can't reproduce it. So every random
number in the app goes through one function, `rand()` in `src/engine/random.js`.
In the browser it calls `Math.random()`. In tests, `seed(n)` swaps in a small
**seeded** generator: the same seed always produces the same sequence, and
therefore the same question.

When a property test fails, it tells you the seed:

```
not ok 8 - 1.1 s11_addsub
  1.1 s11_addsub, seed 17
  + 'two choices are identical'
```

To debug, reproduce exactly that question:

```js
// scratch.js (run with: node scratch.js)
import { seed } from './src/engine/random.js';
import CH1 from './src/chapters/ch1.js';
seed(17);
console.log(CH1['1.1'].gens[0]());
```

This is the general pattern for testing anything random: **inject the
randomness** so tests can control it.

### Prove that a test can fail

A test you have never seen fail might be testing nothing. When these tests
were written, the de-duplication in `mk()` was deliberately broken to make sure
they noticed:

```js
// in mk(): remove the duplicate check
if (d != null) out.push(d); // was: if (d != null && !out.includes(d))
```

Result: the `mk` unit test and dozens of generator tests failed with
"two choices are identical". After restoring the line, everything passed again.
That is a tiny version of **mutation testing**: break the code on purpose and
confirm the tests notice.

### Two real stories from building these tests

1. **The first test run took 65 seconds.** The check for `NaN` used a regex like
   `/.{0,40}NaN/` to capture surrounding text, and that pattern is retried at
   every position of a long SVG string. Checking first with a plain `/NaN/` and
   only then slicing out the context cut the run to 5 seconds. Slow tests don't
   get run, so test speed is a feature.
2. **A latent bug was caught.** Prettier unquoted section keys like `'1.1'`.
   That works for `1.1`, but an unquoted `6.10` is the number `6.1` and would
   replace section 6.1. The quotes are back, Prettier is told to keep them, and a
   test now checks every section id belongs to its chapter.

### What these tests do NOT check

They check that each question is **well formed**, not that the marked answer
is **mathematically correct**. A generator that marks the wrong choice as
correct would still pass. The answers were checked by hand and by reading
samples, but a stronger test would be an **oracle**: independently solve the
problem and compare. For example, for a system of equations, substitute the
marked answer into both equations. Writing oracle tests for the most
important sections is a great next step.

## Do it

```bash
npm test                     # about 5 seconds, 300 seeds per generator
STRESS=3000 npm test         # 10× more seeds (macOS/Linux)
$env:STRESS=3000; npm test   # same, in Windows PowerShell
```

Then try the mutation exercise above yourself: break `mk()`, run `npm test`,
read the failures, and undo it.

## Check

- Why can't you assert an exact prompt for `s11_addsub`?
- What would happen to reproducibility if one generator still called
  `Math.random()` directly? (Try `grep -rn "Math.random" src`: only
  `random.js` should mention it.)
- What kind of bug would the property tests miss?

## Go deeper

- **End-to-end (e2e) tests** drive a real browser: open the page, click
  Start, answer questions, check the results screen. During this rebuild that
  was done with [Playwright](https://playwright.dev) after every step.
  Adding it to the repo (`npm install -D @playwright/test`) is a good project.
- Read about property-based testing libraries such as `fast-check`.
