// Turkey Run — Thanksgiving Escape: the entry point.
// One job: find the canvas, build the game, start its loop.

import { Game } from './game.js';

const canvas = document.getElementById('game');
if (!canvas) throw new Error('Turkey Run: no #game canvas on the page');
const game = new Game(canvas);
game.start();
