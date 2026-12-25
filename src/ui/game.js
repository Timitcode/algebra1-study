/**
 * The quiz loop: build a plan of questions, show them, score answers, show results.
 */
import { SEC, SEC_IDS } from '../chapters/index.js';
import { R, shuffle } from '../engine/random.js';
import { tableHTML } from '../render/table.js';
import { renderVisual } from '../render/visual.js';
import { renderClass, saveRound } from './classroom.js';
import { $ } from './dom.js';
import { startHero, stopHero } from './hero.js';
import { bestKey, curChap, renderSecs } from './setup.js';
import { store } from './storage.js';

const CIRC = 113.1;
let settings = { mode: 'practice', secs: SEC_IDS.slice(), count: 10, limit: 60 };
let game = null,
  tick = null;
const fmtClock = (ms) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const fmtLong = (ms) => {
  const s = Math.round(ms / 1000),
    m = Math.floor(s / 60),
    r = s % 60;
  return m ? `${m} min ${r} s` : `${r} s`;
};
const quizMode = () => settings.mode === 'quiz';

function show(id) {
  for (const s of ['start', 'quiz', 'end']) $('#' + s).hidden = s !== id;
  window.scrollTo({ top: 0 });
}
function readSettings() {
  settings.mode = document.querySelector('input[name=mode]:checked').value;
  settings.secs = [...document.querySelectorAll('#secGrid input:checked')].map((i) => i.value);
  settings.count = +document.querySelector('input[name=count]:checked').value;
  settings.limit = +document.querySelector('input[name=limit]:checked').value;
}
function buildPlan() {
  const N = settings.count;
  const nWord = Math.min(N, Math.max(2, Math.round(N * 0.3)));
  const wordSlots = new Set(shuffle([...Array(N).keys()]).slice(0, nWord));
  const seq = [];
  while (seq.length < N) seq.push(...shuffle(settings.secs.slice()));
  seq.length = N;
  const bags = {};
  const draw = (key, arr) => {
    if (!bags[key] || !bags[key].length) bags[key] = shuffle(arr.map((_, i) => i));
    return bags[key].pop();
  };
  return seq.map((sid, i) => {
    const w = wordSlots.has(i);
    return { sid, w, g: draw(sid + (w ? 'w' : 'g'), w ? SEC[sid].word : SEC[sid].gens) };
  });
}
function startGame() {
  game = {
    i: 0,
    score: 0,
    streak: 0,
    best: 0,
    results: [],
    plan: buildPlan(),
    t0: performance.now(),
    q: null,
    answered: false,
    qt0: 0,
    pick: null,
  };
  $('#qScoreLab').textContent = quizMode() ? 'Answered' : 'Score';
  $('#qScore').textContent = '0';
  show('quiz');
  loadQ();
  clearInterval(tick);
  tick = setInterval(onTick, 100);
}
function loadQ() {
  const p = game.plan[game.i];
  const s = SEC[p.sid];
  const list = p.w ? s.word : s.gens;
  let q;
  for (let tries = 0; tries < 6; tries++) {
    try {
      q = list[p.g]();
      break;
    } catch (e) {
      console.error(e);
      p.g = R(0, list.length - 1);
    }
  }
  q.sid = p.sid;
  q.word = p.w;
  game.q = q;
  game.answered = false;
  game.pick = null;
  game.qt0 = performance.now();
  const chip = $('#qTopic');
  chip.style.setProperty('--tc', s.color);
  chip.innerHTML = `${p.sid} ${s.name} <span class="sk">${q.skill}</span>`;
  $('#qWord').hidden = !p.w;
  $('#qCount').textContent = `Question ${game.i + 1} of ${settings.count}`;
  $('#qProg').style.width = `${(game.i / settings.count) * 100}%`;
  $('#prompt').innerHTML = q.prompt;
  $('#visual').innerHTML = renderVisual(q, false);
  $('#choices').innerHTML = q.choices
    .map(
      (c, i) =>
        `<button type="button" class="choice" data-i="${i}" id="ch${i}"><span class="key">${i + 1}</span><span>${c}</span><span class="tag"></span></button>`,
    )
    .join('');
  $('#feedback').hidden = true;
  $('#nextBtn').hidden = true;
  $('#timer').hidden = !settings.limit;
  updateTimer(settings.limit * 1000);
  resetQuit();
}
function updateTimer(remain) {
  if (!settings.limit) return;
  const frac = Math.max(0, remain) / (settings.limit * 1000);
  $('#tRing').style.strokeDashoffset = (CIRC * (1 - frac)).toFixed(2);
  $('#tNum').textContent = Math.ceil(Math.max(0, remain) / 1000);
  $('#timer').classList.toggle('low', remain <= 5000);
}
function onTick() {
  if (!game) return;
  const now = performance.now();
  $('#qClock').textContent = fmtClock(now - game.t0);
  if (!game.answered && settings.limit) {
    const remain = settings.limit * 1000 - (now - game.qt0);
    updateTimer(remain);
    if (remain <= 0) {
      quizMode() ? submitQuiz() : answer(-1);
    }
  }
}
function record(idx) {
  const q = game.q,
    used = (performance.now() - game.qt0) / 1000,
    ok = idx === q.answer;
  let pts = 0;
  if (ok) {
    pts =
      100 +
      (settings.limit ? Math.round((50 * Math.max(0, settings.limit - used)) / settings.limit) : 0);
    game.score += pts;
    game.streak++;
    game.best = Math.max(game.best, game.streak);
  } else game.streak = 0;
  game.results.push({
    sid: q.sid,
    skill: q.skill,
    word: q.word,
    ok,
    idx,
    used: settings.limit ? Math.min(used, settings.limit) : used,
    q,
  });
  return { ok, pts };
}
function choose(i) {
  if (!game || game.answered) return;
  if (!quizMode()) {
    answer(i);
    return;
  }
  game.pick = i;
  document.querySelectorAll('.choice').forEach((b, j) => b.classList.toggle('picked', j === i));
  const nb = $('#nextBtn');
  nb.innerHTML =
    (game.i + 1 >= settings.count ? 'Finish quiz' : 'Lock in and continue') +
    ' <span class="kbd">Enter</span>';
  nb.hidden = false;
}
function submitQuiz() {
  if (!game || game.answered) return;
  game.answered = true;
  record(game.pick ?? -1);
  $('#qScore').textContent = game.results.length;
  if (game.i + 1 >= settings.count) finish();
  else {
    game.i++;
    loadQ();
  }
}
function answer(idx) {
  if (!game || game.answered) return;
  game.answered = true;
  const q = game.q;
  const { ok, pts } = record(idx);
  $('#qScore').textContent = game.score;
  if (ok) {
    const p = $('#pop');
    p.textContent = '+' + pts;
    p.classList.remove('go');
    void p.offsetWidth;
    p.classList.add('go');
  }
  document.querySelectorAll('.choice').forEach((b, i) => {
    b.disabled = true;
    if (i === q.answer) {
      b.classList.add('correct');
      b.querySelector('.tag').textContent = 'Answer';
    } else if (i === idx) {
      b.classList.add('wrong');
      b.querySelector('.tag').textContent = 'Your pick';
    } else b.classList.add('dim');
  });
  const fb = $('#feedback');
  fb.className = 'feedback ' + (ok ? 'ok' : 'no');
  const head = ok
    ? game.streak >= 3
      ? `Correct! ${game.streak} in a row`
      : 'Correct!'
    : idx < 0
      ? "Time's up"
      : 'Not quite';
  fb.innerHTML = `<div class="head">${head}${ok ? ` <span class="mono" style="font-size:15px">+${pts}</span>` : ''}</div><div class="why">${q.explain}</div>`;
  fb.hidden = false;
  $('#visual').innerHTML = renderVisual(q, true);
  $('#qProg').style.width = `${((game.i + 1) / settings.count) * 100}%`;
  const nb = $('#nextBtn');
  nb.innerHTML =
    (game.i + 1 >= settings.count ? 'See results' : 'Next question') +
    ' <span class="kbd">Enter</span>';
  nb.hidden = false;
  nb.focus({ preventScroll: true });
}
function next() {
  if (!game || !game.answered) return;
  if (game.i + 1 >= settings.count) finish();
  else {
    game.i++;
    loadQ();
  }
}
function finish() {
  clearInterval(tick);
  const total = performance.now() - game.t0;
  const r = game.results;
  const n = r.length;
  const quiz = quizMode();
  const correct = r.filter((x) => x.ok).length,
    acc = n ? Math.round((correct / n) * 100) : 0;
  const avg = n ? r.reduce((s, x) => s + x.used, 0) / n : 0;
  const tos = r.filter((x) => x.idx < 0).length;
  const words = r.filter((x) => x.word),
    wordOk = words.filter((x) => x.ok).length;
  const prevBest = +(store.get(bestKey()) || 0);
  const isBest = game.score > prevBest;
  if (isBest) store.set(bestKey(), String(game.score));
  $('#rMode').textContent = quiz ? 'Quiz complete' : 'Practice round complete';
  $('#rSummary').innerHTML =
    `You answered <b>${n} questions</b> in <b>${fmtLong(total)}</b> with <b>${acc}% accuracy</b>.`;
  $('#rScore').textContent = game.score;
  $('#rBest').textContent =
    isBest && game.score > 0
      ? 'New personal best!'
      : `Personal best: ${Math.max(prevBest, game.score)} · Max possible: ${settings.count * (settings.limit ? 150 : 100)}`;
  const [title, sub] =
    acc >= 90
      ? ['Excellent', 'You handled graphs, equations and word problems with confidence.']
      : acc >= 70
        ? ['Strong work', 'A few slips. Check the explanations below and try another round.']
        : acc >= 50
          ? [
              'Getting there',
              'You have the basics. Review the explanations below, then play again.',
            ]
          : [
              'Keep practicing',
              'Every round has new questions. Read the explanations below, then try Practice mode.',
            ];
  $('#rTitle').textContent = title;
  $('#rSub').textContent = sub;
  $('#sQ').textContent = n;
  $('#sQsub').textContent = `${words.length} word problem${words.length === 1 ? '' : 's'}`;
  $('#sAcc').textContent = `${acc}%`;
  $('#sAccSub').textContent =
    `${correct} of ${n} correct${settings.limit && tos ? ` · ${tos} timed out` : ''}`;
  $('#sTotal').textContent = fmtClock(total);
  $('#sAvg').textContent = `${avg.toFixed(1)}s`;
  $('#sAvgSub').textContent = `per question · best streak ${game.best}`;
  const row = (label, color, c, t) => {
    const pct = t ? Math.round((c / t) * 100) : 0;
    return `<div class="trow" style="--tc:${color}"><div class="top"><b>${label}</b><span>${c}/${t} · ${pct}%</span></div><div class="tbar"><span style="width:${pct}%"></span></div></div>`;
  };
  $('#rTopics').innerHTML =
    settings.secs
      .map((id) => {
        const rs = r.filter((x) => x.sid === id);
        return rs.length
          ? row(`${id} ${SEC[id].name}`, SEC[id].color, rs.filter((x) => x.ok).length, rs.length)
          : '';
      })
      .join('') +
    row('Word problems', 'var(--ink-2)', wordOk, words.length) +
    (() => {
      const sk = {};
      r.forEach((x) => {
        sk[x.skill] = sk[x.skill] || [0, 0];
        sk[x.skill][1]++;
        if (x.ok) sk[x.skill][0]++;
      });
      const weak = Object.entries(sk)
        .filter(([, v]) => v[0] < v[1])
        .map(([k]) => k);
      return weak.length ? `<p class="best">Skills to review: ${weak.join(', ')}</p>` : '';
    })();
  const list = quiz
    ? r.map((x, i) => ({ ...x, num: i + 1 }))
    : r.map((x, i) => ({ ...x, num: i + 1 })).filter((x) => !x.ok);
  $('#rRevTitle').textContent = quiz ? 'Review every question' : 'Review your misses';
  $('#rReview').innerHTML = list.length
    ? list
        .map((x) => {
          const q = x.q;
          const tbl =
            q.vis.type === 'table' ? tableHTML(q.vis.head, q.vis.xs, q.vis.ys, q.vis.hl) : '';
          const st = x.ok
            ? '<span class="st ok">✓ Correct</span>'
            : x.idx < 0
              ? '<span class="st no">✗ No answer</span>'
              : '<span class="st no">✗ Incorrect</span>';
          return `<div class="rev panel"><div class="rq"><div class="rhead"><span class="qn">Q${x.num}</span><span class="chip" style="--tc:${SEC[x.sid].color}">${x.sid} ${x.skill}</span>${x.word ? '<span class="wtag">Word problem</span>' : ''}${st}</div><div>${q.prompt}</div>${tbl}</div><div class="ra">${x.ok ? `<span class="c">Your answer: ${q.choices[x.idx]}</span>` : `<span class="y">Your answer: ${x.idx < 0 ? (quiz ? 'none' : 'none (time ran out)') : q.choices[x.idx]}</span><span class="c">Correct: ${q.choices[q.answer]}</span>`}</div><div class="rx">${q.explain}</div></div>`;
        })
        .join('')
    : `<div class="allgood panel">No misses this round. Try more questions, a shorter timer, or Quiz mode for a bigger challenge.</div>`;
  saveRound({
    chapter: curChap(),
    questions: n,
    limit: settings.limit,
    correct,
    score: game.score,
  });
  game = null;
  show('end');
}
let quitArmed = false;
function resetQuit() {
  quitArmed = false;
  $('#quitBtn').textContent = 'Quit round';
}

export function initGame() {
  $('#quitBtn').addEventListener('click', () => {
    if (!quitArmed) {
      quitArmed = true;
      $('#quitBtn').textContent = 'Click again to quit (progress is lost)';
      return;
    }
    clearInterval(tick);
    game = null;
    show('start');
    startHero();
  });
  $('#choices').addEventListener('click', (e) => {
    const b = e.target.closest('.choice');
    if (b) choose(+b.dataset.i);
  });
  $('#nextBtn').addEventListener('click', () => (quizMode() ? submitQuiz() : next()));
  $('#setup').addEventListener('submit', (e) => {
    e.preventDefault();
    readSettings();
    if (!settings.secs.length) {
      $('#setupMsg').textContent = 'Pick at least one section to start.';
      return;
    }
    $('#setupMsg').textContent = '';
    stopHero();
    startGame();
  });
  $('#setup').addEventListener('change', () => {
    $('#setupMsg').textContent = '';
  });
  $('#againBtn').addEventListener('click', startGame);
  $('#setupBtn').addEventListener('click', () => {
    show('start');
    renderSecs();
    renderClass();
    startHero();
  });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if ($('#quiz').hidden || !game) return;
    if (!game.answered && /^[1-4]$/.test(e.key)) {
      const i = +e.key - 1;
      if (i < game.q.choices.length) {
        e.preventDefault();
        choose(i);
      }
    } else if (e.key === 'Enter') {
      if (quizMode() && !game.answered && game.pick != null) {
        e.preventDefault();
        submitQuiz();
      } else if (!quizMode() && game.answered) {
        e.preventDefault();
        next();
      }
    }
  });
}
