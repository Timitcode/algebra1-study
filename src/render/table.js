/**
 * Two-row x/y tables as HTML strings.
 */
import { sn } from '../engine/format.js';

export function tableHTML(head, xs, ys, hl = []) {
  return `<table class="vtable"><tr><th>${head[0]}</th>${xs.map((x, i) => `<td class="${hl.includes(i) ? 'hl' : ''}">${sn(x)}</td>`).join('')}</tr><tr><th>${head[1]}</th>${ys.map((y, i) => `<td class="${hl.includes(i) ? 'hl' : ''}">${sn(y)}</td>`).join('')}</tr></table>`;
}
