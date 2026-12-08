/**
 * Build the four answer choices for a question.
 */
import { shuffle } from './random.js';

export function mk(correct, ds, filler) {
  const out = [correct];
  for (const d of ds) {
    if (d != null && !out.includes(d)) out.push(d);
    if (out.length === 4) break;
  }
  let g = 0;
  while (out.length < 4 && g++ < 80) {
    const d = filler();
    if (!out.includes(d)) out.push(d);
  }
  const sh = shuffle(out.slice());
  return { choices: sh, answer: sh.indexOf(correct) };
}
