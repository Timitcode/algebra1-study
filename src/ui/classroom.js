/**
 * Class features: join with a code and nickname, save scores, show the leaderboard.
 * Everything here is optional. Without a class, the game works as before.
 *
 * Nicknames come from other people, so they are only ever put on the page with
 * textContent, never innerHTML. That way a nickname can't run as code (XSS).
 */
import { CHAPTERS, PRESETS } from '../chapters/index.js';
import { getLeaderboard, joinClass, leaveClass, submitScore } from '../online/api.js';
import { $ } from './dom.js';
import { curChap } from './setup.js';
import { store } from './storage.js';

const KEY = 'as-class';
let me = null; // { token, nickname, className } once joined

function load() {
  try {
    return JSON.parse(store.get(KEY));
  } catch {
    return null;
  }
}
function setMe(player) {
  me = player;
  store.set(KEY, JSON.stringify(player));
  renderClass();
}
const chapterName = (id) =>
  PRESETS.find((p) => p.id === id)?.num ?? `Chapter ${CHAPTERS.find((c) => c.id === id).id}`;

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function boardTable(rows) {
  const table = el('table', undefined, 'board');
  const head = table.createTHead().insertRow();
  for (const h of ['Place', 'Nickname', 'Best score', 'Accuracy', 'Rounds']) {
    const th = el('th', h);
    th.scope = 'col';
    head.append(th);
  }
  const body = table.createTBody();
  for (const r of rows) {
    const tr = body.insertRow();
    if (r.is_me) tr.className = 'me';
    const name = r.is_me ? `${r.nickname} (you)` : r.nickname;
    for (const v of [r.place, name, r.best, `${r.accuracy}%`, r.rounds]) tr.append(el('td', v));
  }
  return table;
}

/** If the teacher removed this player, forget them and show the join form again. */
function forgetIfRemoved(err) {
  if (err.code !== 'not_joined') return;
  setMe(null);
  $('#classMsg').textContent = err.message;
}

// Changing chapters quickly starts several requests, and an old one can finish
// last. Each box remembers its newest request and ignores the others.
const newest = new Map();
async function showBoard(box, chapter) {
  const request = Symbol();
  newest.set(box, request);
  box.replaceChildren(el('p', 'Loading…', 'best'));
  let content;
  try {
    const rows = await getLeaderboard(me.token, chapter);
    content = rows.length
      ? boardTable(rows)
      : el('p', 'No scores yet for this chapter. Be the first!', 'best');
  } catch (err) {
    content = el('p', err.message, 'best');
    if (newest.get(box) === request) forgetIfRemoved(err);
  }
  if (newest.get(box) === request) box.replaceChildren(content);
}

/** Refresh the start screen's class bar and leaderboard. */
export function renderClass() {
  $('#joinForm').hidden = !!me;
  $('#classInfo').hidden = !me;
  $('#classBoard').hidden = !me;
  $('#endClass').hidden = true;
  $('#classMsg').textContent = '';
  resetLeave();
  if (!me) return;
  $('#classNick').textContent = me.nickname;
  $('#className').textContent = me.className;
  $('#boardTitle').textContent = `Class leaderboard: ${chapterName(curChap())}`;
  showBoard($('#boardBox'), curChap());
}

/** Save a finished round, then show the updated leaderboard on the results screen. */
export async function saveRound(round) {
  $('#endClass').hidden = !me;
  if (!me) return;
  const msg = $('#endMsg'),
    retry = $('#endRetry'),
    box = $('#endBoard');
  $('#endTitle').textContent = `Class leaderboard: ${chapterName(round.chapter)}`;
  retry.hidden = true;
  box.replaceChildren();
  msg.textContent = 'Saving your score…';
  const request = Symbol();
  newest.set(box, request);
  try {
    await submitScore(me.token, round);
  } catch (err) {
    if (newest.get(box) !== request) return;
    forgetIfRemoved(err);
    $('#endClass').hidden = false;
    msg.textContent = err.code === 'offline' ? "Your score wasn't saved." : err.message;
    retry.hidden = err.code !== 'offline';
    retry.onclick = () => saveRound(round);
    return;
  }
  if (newest.get(box) !== request || !me) return;
  msg.textContent = 'Score saved.';
  showBoard(box, round.chapter);
}

let leaveArmed = false;
function resetLeave() {
  leaveArmed = false;
  $('#leaveBtn').textContent = 'Leave class';
}

export function initClassroom() {
  me = load();
  renderClass();
  document
    .querySelectorAll('input[name=chap]')
    .forEach((i) => i.addEventListener('change', renderClass));

  $('#joinForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#joinBtn');
    btn.disabled = true;
    $('#classMsg').textContent = '';
    try {
      setMe(await joinClass($('#joinCode').value, $('#joinNick').value));
      e.target.reset();
    } catch (err) {
      $('#classMsg').textContent = err.message;
    } finally {
      btn.disabled = false;
    }
  });

  $('#leaveBtn').addEventListener('click', async () => {
    if (!leaveArmed) {
      leaveArmed = true;
      $('#leaveBtn').textContent = 'Click again to leave (deletes your scores)';
      return;
    }
    try {
      await leaveClass(me.token);
      setMe(null);
    } catch (err) {
      resetLeave();
      $('#classMsg').textContent = err.message;
      forgetIfRemoved(err);
    }
  });
}
