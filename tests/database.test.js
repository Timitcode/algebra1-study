// Database tests: run supabase/setup.sql in a real Postgres (PGlite, which runs
// inside Node) and check the rules from the website's point of view.
import { test, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const db = new PGlite();
let code;

// Run something as "anon", the role Supabase gives to website visitors.
async function asVisitor(sql, params) {
  await db.exec('set role anon');
  try {
    return (await db.query(sql, params)).rows;
  } finally {
    await db.exec('reset role');
  }
}
const join = async (nickname, classCode = code) =>
  (await asVisitor('select join_class($1, $2) as r', [classCode, nickname]))[0].r;
const submit = (token, { chapter = '1', questions = 10, limit = 60, correct = 8, score = 1000 }) =>
  asVisitor('select submit_score($1, $2, $3, $4, $5, $6)', [
    token,
    chapter,
    questions,
    limit,
    correct,
    score,
  ]);
const board = (token, chapter = '1') =>
  asVisitor('select * from get_leaderboard($1, $2)', [token, chapter]);
const newClass = async (name) => (await db.query('select create_class($1) as c', [name])).rows[0].c;

before(async () => {
  // Copy Supabase's starting point: two visitor roles that get access to
  // everything new by default. setup.sql has to take that access away.
  await db.exec(`
    create role anon; create role authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant execute on functions to anon, authenticated;
  `);
  const sql = await readFile(new URL('../supabase/setup.sql', import.meta.url), 'utf8');
  await db.exec(sql);
  await db.exec(sql); // running it twice must be harmless
});
beforeEach(async () => {
  await db.exec('delete from classes');
  code = await newClass('Period 3');
});

test('class codes look like ABCD-2345 and can be typed loosely', async () => {
  assert.match(code, /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
  const me = await join('  Blue   Fox ', ` ${code.toLowerCase().replace('-', ' ')} `);
  assert.equal(me.nickname, 'Blue Fox');
  assert.equal(me.className, 'Period 3');
});

test('joining rejects wrong codes, taken nicknames and unsafe nicknames', async () => {
  await join('BlueFox');
  await assert.rejects(join('Other', 'WRONG'), /class_not_found/);
  await assert.rejects(join('bluefox'), /nickname_taken/);
  for (const bad of ['', 'x', 'a'.repeat(17), '<b>hi</b>', 'me@x.com', null])
    await assert.rejects(join(bad), /bad_nickname/, String(bad));
});

test('a class stops accepting players at 100', async () => {
  await db.exec(`insert into players (class_id, nickname, token_hash)
    select c.id, 'P' || n, 'h' || n from classes c, generate_series(10, 109) n`);
  await assert.rejects(join('OneMore'), /class_full/);
});

test('the leaderboard ranks best rounds and averages accuracy', async () => {
  const fox = await join('Fox');
  const owl = await join('Owl');
  await submit(fox.token, { correct: 10, score: 1400 });
  await submit(fox.token, { correct: 5, score: 600 });
  await submit(owl.token, { correct: 10, score: 1450 });
  await submit(owl.token, { chapter: 'mix', correct: 1, score: 100 });
  assert.deepEqual(await board(fox.token), [
    { place: 1, nickname: 'Owl', best: 1450, accuracy: 100, rounds: 1, is_me: false },
    { place: 2, nickname: 'Fox', best: 1400, accuracy: 75, rounds: 2, is_me: true },
  ]);
});

test('students only see their own class', async () => {
  const mine = await join('Fox');
  const other = await join('Owl', await newClass('Period 5'));
  await submit(other.token, {});
  assert.deepEqual(await board(mine.token), []);
});

test('impossible scores are rejected', async () => {
  const { token } = await join('Fox');
  await submit(token, { correct: 10, score: 1500 }); // the true maximum is fine
  for (const bad of [
    { score: 99999 },
    { correct: 11, score: 1100 },
    { correct: 10, score: 999 },
    { limit: 0, correct: 10, score: 1001 }, // no speed bonus without a timer
    { questions: 1000 },
    { limit: 7 },
    { score: null },
    { chapter: '<img>' },
  ])
    await assert.rejects(submit(token, bad), /bad_score/, JSON.stringify(bad));
});

test('a player can save at most 200 rounds a day', async () => {
  const { token } = await join('Fox');
  await db.exec(`insert into scores (player_id, chapter, questions, time_limit, correct, score)
    select id, '1', 5, 0, 1, 100 from players, generate_series(1, 200)`);
  await assert.rejects(submit(token, {}), /too_many_rounds/);
});

test('leaving deletes the player and their scores', async () => {
  const { token } = await join('Fox');
  await submit(token, {});
  await asVisitor('select leave_class($1)', [token]);
  assert.equal((await db.query('select * from scores')).rows.length, 0);
  await assert.rejects(board(token), /not_joined/);
  await assert.rejects(board(null), /not_joined/);
});

test('visitors cannot touch tables or teacher functions', async () => {
  for (const t of ['classes', 'players', 'scores']) {
    await assert.rejects(asVisitor(`select * from ${t}`), /permission denied/);
    await assert.rejects(asVisitor(`delete from ${t}`), /permission denied/);
  }
  await assert.rejects(asVisitor("select create_class('x')"), /permission denied/);
  await assert.rejects(asVisitor("select player_for_token('x')"), /permission denied/);
});

test('secret tokens are never stored', async () => {
  const { token } = await join('Fox');
  const { rows } = await db.query('select token_hash from players');
  assert.equal(token.length, 64);
  assert.notEqual(rows[0].token_hash, token);
});
