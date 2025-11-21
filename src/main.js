import './style.css';
import { Game } from './Game.js';

const game = new Game();

document.getElementById('start-btn').addEventListener('click', () => {
  document.getElementById('start-screen').style.display = 'none';
  game.start();
});

document.getElementById('restart-btn').addEventListener('click', () => {
  window.location.reload();
});
