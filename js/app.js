// js/app.js — entry point

import { KEYS, get, set } from './storage.js';
import { themes, applyTheme, applyColorsFromStorage } from './themes.js';
import { initEditor } from './editor.js';
import { initPoster } from './poster.js';
import { initSidebar } from './sidebar.js';
import { initExport } from './export.js';
import { initKeyboard } from './keyboard.js';

document.addEventListener('DOMContentLoaded', () => {
  applyColorsFromStorage();
  renderThemeDots();
  initScores();
  initEditor();
  initPoster();
  initSidebar();
  initExport();
  initKeyboard();
  updateBackgroundImage();
  document.body.classList.add('loaded');
});

function renderThemeDots() {
  const container = document.getElementById('theme-dots');
  if (!container) return;
  themes.forEach((theme, i) => {
    const dot = document.createElement('button');
    dot.className = 'theme-dot';
    dot.title = theme.name;
    dot.style.backgroundColor = theme.bg;
    dot.setAttribute('aria-label', `${theme.name} theme`);
    dot.addEventListener('click', () => {
      applyTheme(theme);
      syncSidebarToStorage();
      updateBackgroundImage();
      container.querySelectorAll('.theme-dot').forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
    });
    container.appendChild(dot);
  });
}

function initScores() {
  const scores = document.querySelectorAll('.score');
  const savedScore = get(KEYS.SCORE);
  scores.forEach(scoreEl => {
    const n = scoreEl.dataset.score;
    if (savedScore === n) activateScore(scoreEl, n);
    scoreEl.addEventListener('click', () => {
      scores.forEach(s => { s.classList.remove('active'); s.setAttribute('aria-checked', 'false'); });
      activateScore(scoreEl, n);
      set(KEYS.SCORE, n);
      if (n === '4' && window.party) window.party.confetti(scoreEl);
    });
    scoreEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); scoreEl.click(); }
    });
  });
}

function activateScore(el) {
  el.classList.add('active');
  el.setAttribute('aria-checked', 'true');
}

function updateBackgroundImage() {
  const bgImage = document.getElementById('background_image');
  const poster = get(KEYS.POSTER);
  if (bgImage && poster) bgImage.style.backgroundImage = poster;
}

function syncSidebarToStorage() {
  const bgPicker = document.getElementById('bg-color-picker');
  const bgHex = document.getElementById('bg-color-hex');
  const bg = get(KEYS.BG_COLOR, '#2B384F');
  if (bgPicker) bgPicker.value = bg;
  if (bgHex) bgHex.value = bg;
  for (let i = 1; i <= 4; i++) {
    const picker = document.getElementById(`score-color-${i}`);
    if (picker) picker.value = get(`quick_score_color_${i}`, '#ccc');
  }
}

window.showToast = function(msg, delayMs = 3000) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), delayMs);
};
