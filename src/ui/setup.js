/**
 * Start screen: chapter cards, section checkboxes and the saved chapter choice.
 */
import { CHAPTERS, PRESETS, SEC } from '../chapters/index.js';
import { $ } from './dom.js';
import { store } from './storage.js';

const nSecs = CHAPTERS.reduce((n, c) => n + Object.keys(c.sec).length, 0);
export const curChap = () =>
  (document.querySelector('input[name=chap]:checked') || {}).value || CHAPTERS.at(-1).id;
export const bestKey = () => 'as-best-' + curChap();
function secLabel(id) {
  const s = SEC[id];
  return `<label class="sec" style="--tc:${s.color}"><input type="checkbox" id="s${id.replace('.', '_')}" value="${id}" checked><span class="sec-num">${id}</span><span class="sec-name">${s.name}</span><span class="sec-skills">${s.skills}</span><span class="check" aria-hidden="true"></span></label>`;
}
export function renderSecs() {
  const ch = curChap(),
    pre = PRESETS.find((p) => p.id === ch);
  const list = pre
    ? CHAPTERS.map((c) => ({
        c,
        ids: Object.keys(c.sec).filter((id) => !pre.ids || pre.ids.includes(id)),
      })).filter((x) => x.ids.length)
    : CHAPTERS.filter((c) => c.id === ch).map((c) => ({ c, ids: Object.keys(c.sec) }));
  $('#secGrid').innerHTML = list
    .map(
      ({ c, ids }) =>
        (pre ? `<div class="sec-head">Chapter ${c.id} · ${c.name}</div>` : '') +
        ids.map(secLabel).join(''),
    )
    .join('');
  const b = +(store.get(bestKey()) || 0);
  $('#bestLine').textContent = b
    ? `Your best score${pre ? ` in ${pre.num.toLowerCase()}` : ` in Chapter ${ch}`}: ${b}`
    : '';
  $('#setupMsg').textContent = '';
}

export function initSetup() {
  $('#chapGrid').innerHTML =
    CHAPTERS.map(
      (c) =>
        `<label class="chap"><input type="radio" name="chap" value="${c.id}"><span class="chap-num">Chapter ${c.id}</span><span class="chap-name">${c.name}</span><span class="chap-meta">${Object.keys(c.sec).length} sections</span></label>`,
    ).join('') +
    PRESETS.map(
      (p) =>
        `<label class="chap ${p.cls}"><input type="radio" name="chap" value="${p.id}"><span class="chap-num">${p.num}</span><span class="chap-name">${p.name}</span><span class="chap-meta">${p.ids ? p.ids.length : nSecs} sections</span></label>`,
    ).join('');
  {
    const saved = store.get('as-chap');
    const inp =
      document.querySelector(`input[name=chap][value="${saved}"]`) ||
      document.querySelector(`input[name=chap][value="${CHAPTERS.at(-1).id}"]`);
    inp.checked = true;
  }
  document.querySelectorAll('input[name=chap]').forEach((i) =>
    i.addEventListener('change', () => {
      store.set('as-chap', i.value);
      renderSecs();
    }),
  );
  renderSecs();
  $('#selAll').addEventListener('click', () => {
    document.querySelectorAll('#secGrid input').forEach((i) => (i.checked = true));
    $('#setupMsg').textContent = '';
  });
  $('#selNone').addEventListener('click', () => {
    document.querySelectorAll('#secGrid input').forEach((i) => (i.checked = false));
  });
}
