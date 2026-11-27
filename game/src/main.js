// Turkey Run — Thanksgiving Escape: the entry point.
// One job: find the canvas, build the game, start its loop.

import { Game } from './game.js';

const canvas = document.getElementById('game');
if (!canvas) throw new Error('Turkey Run: no #game canvas on the page');
const game = new Game(canvas);
// A handle for automated play-testing only; the game never reads it.
window.__turkeyRun = game;
game.start();
