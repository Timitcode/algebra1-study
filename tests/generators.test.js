// Property tests: every question generator must always produce a valid question.
//
// The generators are random, so one run proves little. Instead we run each one
// many times with different seeds and check rules ("properties") that must hold
// for EVERY question: there is a correct answer, the choices are unique, nothing
// prints "NaN", the visual renders, and so on.
//
// Run with: npm test               (300 seeds per generator)
//           STRESS=3000 npm test   (more seeds, slower, finds rarer bugs)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CHAPTERS } from '../src/chapters/index.js';
import { renderVisual } from '../src/render/visual.js';
import { seed, unseed } from '../src/engine/random.js';

const RUNS = Number(process.env.STRESS ?? 300);

function check(q) {
  const problems = [];
  for (const key of ['skill', 'prompt', 'explain', 'vis'])
    if (!q[key]) problems.push(`missing ${key}`);
  if (!Array.isArray(q.choices) || q.choices.length < 3 || q.choices.length > 4)
    problems.push(`has ${q.choices?.length} choices (expected 3 or 4)`);
  else {
    if (!(q.answer >= 0 && q.answer < q.choices.length))
      problems.push(`answer index ${q.answer} is out of range`);
    if (new Set(q.choices).size !== q.choices.length) problems.push('two choices are identical');
  }
  let html = '';
  try {
    html = renderVisual(q, false) + renderVisual(q, true);
    if (!html) problems.push('visual rendered as empty');
  } catch (err) {
    problems.push(`visual threw: ${err.message}`);
  }
  const text = [q.prompt, q.explain, ...(q.choices ?? []), html].join(' ');
  // Cheap test first; only extract surrounding context when something is wrong.
  // (A regex like /.{0,40}NaN/ retries at every position of a long SVG string, which is slow.)
  const badWord = text.match(/NaN|undefined|Infinity|null|\[object/);
  if (badWord) {
    const at = badWord.index;
    problems.push(`prints "${badWord[0]}": …${text.slice(Math.max(0, at - 40), at + 20)}…`);
  }
  // Long decimals like 0.30000000000000004 in student-facing text (SVG coordinates are fine).
  const words = [q.prompt, q.explain, ...(q.choices ?? [])]
    .join(' ')
    .replace(/<svg[\s\S]*?<\/svg>/g, '');
  const dec = words.match(/\d\.\d{4,}/);
  if (dec)
    problems.push(
      `shows a long decimal: …${words.slice(Math.max(0, dec.index - 30), dec.index + 20)}…`,
    );
  return problems;
}

for (const chapter of CHAPTERS) {
  for (const [id, section] of Object.entries(chapter.sec)) {
    for (const kind of ['gens', 'word']) {
      for (const gen of section[kind]) {
        test(`${id} ${gen.name}`, () => {
          try {
            for (let s = 1; s <= RUNS; s++) {
              seed(s);
              let q;
              try {
                q = gen();
              } catch (err) {
                assert.fail(`${id} ${gen.name} threw with seed ${s}: ${err.stack}`);
              }
              const problems = check(q);
              assert.deepEqual(problems, [], `${id} ${gen.name}, seed ${s}`);
            }
          } finally {
            unseed();
          }
        });
      }
    }
  }
}

test('section ids belong to their chapter and are unique', () => {
  // Catches a section filed under the wrong chapter or repeated across chapters.
  // (Section keys must be quoted strings: an unquoted 6.10 is the number 6.1.
  // ESLint's no-dupe-keys rule reports that collision inside one file.)
  const seen = new Set();
  for (const chapter of CHAPTERS)
    for (const id of Object.keys(chapter.sec)) {
      assert.match(
        id,
        new RegExp(`^${chapter.id}\\.\\d+$`),
        `section ${id} is in chapter ${chapter.id}`,
      );
      assert.ok(!seen.has(id), `section ${id} appears twice`);
      seen.add(id);
    }
});

test('every chapter section has at least one regular and one word-problem generator', () => {
  for (const chapter of CHAPTERS)
    for (const [id, s] of Object.entries(chapter.sec)) {
      assert.ok(s.gens.length > 0, `${id} has no generators`);
      assert.ok(s.word.length > 0, `${id} has no word problems`);
    }
});
