// js/keyboard.js — keyboard shortcuts and command palette

import { isEditing, commitEditing, focusTitle } from './editor.js';
import { exportAsPNG } from './export.js';
import { get } from './storage.js';

let paletteEl, backdropEl, selectedIndex = 0;

const commands = [
  { label: 'Edit Review', shortcut: 'Cmd+E', action: () => focusTitle() },
  { label: 'Save Review Image', shortcut: 'Cmd+S', action: () => exportAsPNG() },
  { label: 'Copy Review Text', shortcut: 'Cmd+Shift+C', action: () => copyReviewText() },
  { label: () => `Set score: ${get('quick_score_1', 'Poor')}`, shortcut: 'Cmd+1', action: () => clickScore(1) },
  { label: () => `Set score: ${get('quick_score_2', 'Decent')}`, shortcut: 'Cmd+2', action: () => clickScore(2) },
  { label: () => `Set score: ${get('quick_score_3', 'Good')}`, shortcut: 'Cmd+3', action: () => clickScore(3) },
  { label: () => `Set score: ${get('quick_score_4', 'Great')}`, shortcut: 'Cmd+4', action: () => clickScore(4) },
  { label: 'Increase Font Size', shortcut: 'Shift+Up', action: () => adjustBodySize(1) },
  { label: 'Decrease Font Size', shortcut: 'Shift+Down', action: () => adjustBodySize(-1) },
];

export function initKeyboard() {
  paletteEl = document.getElementById('command-palette');
  backdropEl = document.getElementById('command-palette-backdrop');
  document.addEventListener('keydown', handleKeyDown);
  backdropEl?.addEventListener('click', hidePalette);
  document.addEventListener('click', (e) => {
    if (paletteEl?.classList.contains('show') && !paletteEl.contains(e.target)) hidePalette();
  });
}

function handleKeyDown(e) {
  if (paletteEl?.classList.contains('show')) { handlePaletteKeys(e); return; }

  if (e.key === 'Escape') {
    if (isEditing()) { commitEditing(); e.preventDefault(); }
    return;
  }

  if (isEditing()) return;

  const cmd = e.metaKey || e.ctrlKey;
  if (cmd && (e.key === 's' || e.key === 'S')) { e.preventDefault(); exportAsPNG(); }
  else if (cmd && (e.key === 'e' || e.key === 'E')) { e.preventDefault(); focusTitle(); }
  else if (cmd && e.shiftKey && (e.key === 'c' || e.key === 'C')) { e.preventDefault(); copyReviewText(); }
  else if (cmd && e.key >= '1' && e.key <= '4') { e.preventDefault(); clickScore(parseInt(e.key)); }
  else if (e.shiftKey && e.key === 'ArrowUp') { adjustBodySize(1); }
  else if (e.shiftKey && e.key === 'ArrowDown') { adjustBodySize(-1); }
  else if (cmd && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); showPalette(); }
}

function handlePaletteKeys(e) {
  const items = paletteEl.querySelectorAll('.palette-item');
  switch (e.key) {
    case 'ArrowDown': e.preventDefault(); selectedIndex = (selectedIndex + 1) % commands.length; updateSelection(items); break;
    case 'ArrowUp': e.preventDefault(); selectedIndex = (selectedIndex - 1 + commands.length) % commands.length; updateSelection(items); break;
    case 'Enter': e.preventDefault(); commands[selectedIndex].action(); hidePalette(); break;
    case 'Escape': e.preventDefault(); hidePalette(); break;
  }
}

function showPalette() {
  if (!paletteEl) return;
  selectedIndex = 0;
  paletteEl.innerHTML = commands.map((cmd, i) => {
    const label = typeof cmd.label === 'function' ? cmd.label() : cmd.label;
    return `<div class="palette-item${i === 0 ? ' selected' : ''}" data-index="${i}"><span>${label}</span><span class="palette-shortcut">${cmd.shortcut}</span></div>`;
  }).join('');
  paletteEl.querySelectorAll('.palette-item').forEach(item => {
    item.addEventListener('click', () => { commands[parseInt(item.dataset.index)].action(); hidePalette(); });
  });
  paletteEl.classList.add('show');
  backdropEl?.classList.add('show');
}

function hidePalette() {
  paletteEl?.classList.remove('show');
  backdropEl?.classList.remove('show');
}

function updateSelection(items) {
  items.forEach((item, i) => {
    item.classList.toggle('selected', i === selectedIndex);
    if (i === selectedIndex) item.scrollIntoView({ block: 'nearest' });
  });
}

function clickScore(n) { document.getElementById(`score-${n}`)?.click(); }

function adjustBodySize(delta) {
  const el = document.getElementById('text');
  const input = document.getElementById('size-body');
  if (!el || !input) return;
  const current = parseInt(window.getComputedStyle(el).fontSize);
  const next = current + delta;
  el.style.fontSize = next + 'px';
  input.value = next;
  localStorage.setItem('text_size_review', next);
}

function copyReviewText() {
  const html = get('media_review', '');
  const text = html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/?[^>]+(>|$)/g, '');
  navigator.clipboard.writeText(text).then(() => {
    const toast = document.getElementById('toast');
    if (toast) { toast.textContent = 'Review text copied'; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 3000); }
  });
}
