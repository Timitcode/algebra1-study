/**
 * Entry point: the browser loads this file (see index.html).
 * It wires the UI pieces together and starts the app.
 */
import { initHero } from './ui/hero.js';
import { initSetup } from './ui/setup.js';
import { initGame } from './ui/game.js';
import { initClassroom } from './ui/classroom.js';

initHero();
initSetup();
initGame();
initClassroom();
