/**
 * The list of chapters and review presets the app offers.
 * To add a chapter: write src/chapters/chN.js, import it here, add a CHAPTERS entry.
 */
import CH1 from './ch1.js';
import CH2 from './ch2.js';
import CH3 from './ch3.js';
import CH4 from './ch4.js';
import CH5 from './ch5.js';

export const CHAPTERS = [
  { id: '1', name: 'Solving Linear Equations', sec: CH1 },
  { id: '2', name: 'Solving Linear Inequalities', sec: CH2 },
  { id: '3', name: 'Graphing Linear Functions', sec: CH3 },
  { id: '4', name: 'Writing Linear Functions', sec: CH4 },
  { id: '5', name: 'Solving Systems of Linear Equations', sec: CH5 },
];
export const PRESETS = [
  {
    id: 'final',
    num: 'Final exam review',
    name: 'Chapters 1 – 5.2',
    cls: 'final',
    ids: Object.keys(Object.assign({}, CH1, CH2, CH3, CH4)).concat(['5.1', '5.2']),
  },
  { id: 'mix', num: 'Mixed review', name: 'Chapters 1–5', cls: 'mix', ids: null },
];
export const SEC = Object.assign({}, ...CHAPTERS.map((c) => c.sec));
export const SEC_IDS = Object.keys(SEC);
