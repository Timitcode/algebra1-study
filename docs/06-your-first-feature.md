# Lesson 6: Your first feature

You'll add a new question type to section 1.1, "Which value of _x_ makes
_x_ + _a_ = _b_ true?", and take it all the way to the live site the way a
professional team would: branch → code → test → pull request → CI → merge →
automatic deploy.

This exact code was tested while writing this lesson: it passes all 300 seeds.

## 1. Branch

```bash
git switch main
git pull                       # start from the latest main
git switch -c add-check-solution-question
```

## 2. Write the generator

Open `src/chapters/ch1.js`. Just after the `s11_addsub` function, add:

```js
function s11_check() {
  // 1. Pick the numbers. The solution x is chosen first, so it is always an integer.
  const x = nz(-10, 10);
  const a = nz(-9, 9);
  const b = x + a;
  const eq = bal(L(1, a), sn(b)); // renders as "x + a = b"

  // 2. Build the choices: the right answer plus typical mistakes.
  const m = mk(
    `${V('x')} = ${sn(x)}`, // correct
    [
      `${V('x')} = ${sn(b + a)}`, // added instead of subtracting
      `${V('x')} = ${sn(-x)}`, // sign error
      `${V('x')} = ${sn(b)}`, // forgot to undo anything
    ],
    () => `${V('x')} = ${sn(x + nz(-3, 3))}`, // filler if two mistakes coincide
  );

  // 3. Return a question object (see Lesson 2 for the contract).
  return {
    skill: 'Checking a solution',
    prompt: `Which value of ${V('x')} makes ${eq} true?`,
    vis: card('Check it', 'substitute, then compare', 'A solution makes both sides equal.'),
    ...m,
    explain: `Substitute ${V('x')} = ${sn(x)}: ${sn(x)} ${a > 0 ? '+' : '−'} ${Math.abs(a)} = ${sn(b)}. ✓ The other values give different results.`,
  };
}
```

Everything it uses (`nz`, `mk`, `sn`, `V`, `bal`, `L`, `card`) is already
imported or defined at the top of `ch1.js`.

## 3. Register it

At the bottom of the same file, add it to section 1.1's list:

```js
  '1.1': {
    ...
    gens: [s11_addsub, s11_muldiv, s11_frac, s11_prop, s11_check],
```

## 4. Check it

```bash
npm run check
```

You should see a new line: `ok … - 1.1 s11_check`. Your generator just ran 300
times with different seeds and every question was well formed. You didn't
write a test for it: the property test discovers every registered generator
automatically. That's the payoff of having one contract for all generators.

Now play it: `npm run dev`, choose Chapter 1, clear all sections except 1.1,
and start a 20-question round. About one in five questions will be yours.

### Make it fail on purpose

Temporarily change the `mk(...)` call so there are no mistakes and the filler
can only return the correct answer, which `mk()` rejects as a duplicate:

```js
const m = mk(`${V('x')} = ${sn(x)}`, [], () => `${V('x')} = ${sn(x)}`);
```

Run `npm test`. The generator now produces a single choice, and the failure
says `has 1 choices (expected 3 or 4)` and names the seed. Undo the change.

## 5. Commit, push, pull request

```bash
git add src/chapters/ch1.js
git commit -m "Add 'check a solution' questions to section 1.1

Students choose which value makes x + a = b true. Distractors model
common mistakes: adding instead of subtracting, a sign error, and not
undoing the operation."
git push -u origin add-check-solution-question
```

GitHub prints a link to open a pull request. Open it and watch the `check` job
run. When it's green, click **Merge pull request**. The push to `main` triggers
the deploy, and a minute or two later the new question is live.

Clean up:

```bash
git switch main
git pull
git branch -d add-check-solution-question
```

## 6. Your turn

Pick one, using the same branch → check → PR loop:

- **Easy:** add a new word-problem context to `W11` in `ch1.js` (copy an
  existing entry and change the story and numbers).
- **Medium:** add a "Which value is NOT a solution?" variant to `s21_check` in
  `ch2.js`.
- **Harder:** write an **oracle test** (Lesson 3) for section 5.2. Have the
  generator also return the system's coefficients (for example a `check` field
  with `{ A1, B1, C1, A2, B2, C2, x, y }`), then write a test that, for every
  seed, confirms the marked answer satisfies both equations. Don't parse the
  HTML. Returning the raw numbers is far more reliable.
