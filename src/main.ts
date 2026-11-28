import './style.css';
import { GameEngine } from './core/GameEngine';

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

let deferredPrompt: Event | null = null;
const installBtn = document.getElementById('btn-install-pwa');

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn?.classList.remove('hidden');
});

installBtn?.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  (deferredPrompt as unknown as { prompt: () => void }).prompt();
  deferredPrompt = null;
  installBtn.classList.add('hidden');
});

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const game = new GameEngine(canvas);
game.init();