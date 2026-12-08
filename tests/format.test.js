// Unit tests: small, exact checks of individual helper functions.
// Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { sn, par, fracH, coefX, linE } from '../src/engine/format.js';
import { gcd, frac, isInt } from '../src/engine/math.js';
import { mk } from '../src/engine/choices.js';
import { seed, unseed, R, rand } from '../src/engine/random.js';

test('sn uses a real minus sign and rounds away float noise', () => {
  assert.equal(sn(5), '5');
  assert.equal(sn(-3), '−3'); // U+2212, not a hyphen
  assert.equal(sn(0.1 + 0.2), '0.3');
});

test('par wraps negatives in parentheses', () => {
  assert.equal(par(4), '4');
  assert.equal(par(-4), '(−4)');
});

test('gcd and frac reduce fractions and move the sign to the numerator', () => {
  assert.equal(gcd(12, -18), 6);
  assert.deepEqual(frac(4, -6), [-2, 3]);
  assert.ok(isInt(3.0000000001));
});

test('fracH prints whole numbers plainly and fractions as stacked HTML', () => {
  assert.equal(fracH(6, 3), '2');
  assert.match(fracH(-2, 4), /^−<span class="fr"><span>1<\/span><span>2<\/span><\/span>$/);
});

test('coefX and linE hide 1s and 0s the way a textbook would', () => {
  assert.equal(coefX(1, 1, 'x'), '<i>x</i>');
  assert.equal(coefX(-1, 1, 'x'), '−<i>x</i>');
  assert.equal(linE(2, 1, -5), '2<i>x</i> − 5');
  assert.equal(linE(0, 1, 7), '7');
});

test('mk returns 4 unique choices and points at the correct one', () => {
  const { choices, answer } = mk('right', ['a', 'b', 'a', null, 'c'], () => 'd');
  assert.equal(choices.length, 4);
  assert.equal(new Set(choices).size, 4);
  assert.equal(choices[answer], 'right');
});

test('seed makes rand repeatable', () => {
  seed(42);
  const first = [rand(), R(1, 100), R(1, 100)];
  seed(42);
  assert.deepEqual([rand(), R(1, 100), R(1, 100)], first);
  unseed();
});
