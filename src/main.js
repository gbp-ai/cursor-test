import './style.css';
import { Game } from './Game.js';

const canvas = document.getElementById('game-canvas');
const game = new Game(canvas);
game.start();

// Expose for debugging in the browser console during development.
if (import.meta.env.DEV) {
  window.__game = game;
}
