/**
 * Pick the right renderer for a question's visual (graph, table, card, ...).
 */
import { graphSVG } from './graph.js';
import { mappingSVG } from './mapping.js';
import { nlineSVG } from './numberLine.js';
import { tableHTML } from './table.js';

export function renderVisual(q, revealed) {
  const v = revealed && q.rvis ? q.rvis : q.vis;
  let h = '';
  if (v.type === 'graph') h = graphSVG(v, revealed);
  else if (v.type === 'machine') {
    const inn = revealed && v.revIn != null ? v.revIn : v.inp,
      out = revealed && v.revOut != null ? v.revOut : v.out;
    const cls = (val, rev) => (val === '?' ? '' : revealed && rev != null ? 'revealed' : 'known');
    h = `<div class="vstack"><div class="machine"><div class="mio"><span class="mval ${cls(inn, v.revIn)}">${inn}</span><span class="mlab">${v.inLabel || 'input'}</span></div><div class="marrow" aria-hidden="true"></div><div class="mbox"><span class="mrule">${v.rule}</span><span class="mlab">rule</span></div><div class="marrow" aria-hidden="true"></div><div class="mio"><span class="mval ${cls(out, v.revOut)}">${out}</span><span class="mlab">${v.outLabel || 'output'}</span></div></div>${v.note ? `<p class="vnote">${v.note}</p>` : ''}</div>`;
  } else if (v.type === 'table') {
    const hl = revealed ? v.hl || [] : [];
    h = `<div class="vstack"><div class="tablewrap">${tableHTML(v.head, v.xs, v.ys, hl)}</div>${v.note ? `<p class="vnote">${revealed && v.revNote ? v.revNote : v.note}</p>` : ''}</div>`;
  } else if (v.type === 'card') {
    h = `<div class="vcard"><span class="t">${v.title}</span><div class="big">${v.big}</div>${v.body ? `<p>${v.body}</p>` : ''}</div>`;
  } else if (v.type === 'nline') {
    h = `<div class="vstack">${nlineSVG(v)}${v.note ? `<p class="vnote">${v.note}</p>` : ''}</div>`;
  } else if (v.type === 'mapping') {
    h = `<div class="vstack">${mappingSVG(v.pairs, v.bad)}${v.note ? `<p class="vnote">${v.note}</p>` : ''}</div>`;
  }
  return h;
}
