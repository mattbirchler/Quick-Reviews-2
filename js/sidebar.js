// js/sidebar.js — sidebar panel controls

import { KEYS, get, set, getBool } from './storage.js';
import { applyColorsFromStorage } from './themes.js';

const DEFAULTS = {
  fontTitle: 48, fontMeta: 28, fontBody: 26,
  labels: ["Didn't Like It", "Decent", "Liked It", "Loved It!"],
};

export function initSidebar() {
  initPanelCollapse();
  initPosterShapeToggle();
  initColorControls();
  initTypographyControls();
  initLabelControls();
  initResetButtons();
  loadSavedState();
}

function initPanelCollapse() {
  document.querySelectorAll('.panel').forEach(panel => {
    const header = panel.querySelector('.panel-header');
    const key = `panel_${panel.id.replace('panel-', '')}_collapsed`;

    if (getBool(key, false)) {
      panel.dataset.collapsed = 'true';
      header.setAttribute('aria-expanded', 'false');
    }

    header.addEventListener('click', (e) => {
      if (e.target.closest('.panel-reset')) return;
      const isCollapsed = panel.dataset.collapsed === 'true';
      panel.dataset.collapsed = isCollapsed ? 'false' : 'true';
      header.setAttribute('aria-expanded', isCollapsed ? 'true' : 'false');
      set(key, !isCollapsed);
    });
  });
}

function initPosterShapeToggle() {
  const buttons = document.querySelectorAll('.shape-btn');
  const review = document.getElementById('review');
  const saved = get(KEYS.POSTER_SHAPE, 'portrait');

  // Apply saved shape on load
  review.dataset.posterShape = saved;
  buttons.forEach(btn => {
    const isActive = btn.dataset.shape === saved;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-checked', isActive ? 'true' : 'false');
  });

  // Handle clicks
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const shape = btn.dataset.shape;
      review.dataset.posterShape = shape;
      set(KEYS.POSTER_SHAPE, shape);
      buttons.forEach(b => {
        const isActive = b.dataset.shape === shape;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-checked', isActive ? 'true' : 'false');
      });
    });
  });
}

function initColorControls() {
  const bgPicker = document.getElementById('bg-color-picker');
  const bgHex = document.getElementById('bg-color-hex');

  bgPicker?.addEventListener('input', (e) => {
    set(KEYS.BG_COLOR, e.target.value);
    bgHex.value = e.target.value;
    applyColorsFromStorage();
  });

  bgHex?.addEventListener('change', (e) => {
    const val = e.target.value;
    if (/^#[0-9a-fA-F]{6}$/.test(val)) {
      set(KEYS.BG_COLOR, val);
      bgPicker.value = val;
      applyColorsFromStorage();
    } else {
      e.target.value = get(KEYS.BG_COLOR, '#2B384F');
    }
  });

  for (let i = 1; i <= 4; i++) {
    const picker = document.getElementById(`score-color-${i}`);
    picker?.addEventListener('input', (e) => {
      set(`quick_score_color_${i}`, e.target.value);
      applyColorsFromStorage();
    });
  }
}

function initTypographyControls() {
  const mappings = {
    title: { input: 'size-title', el: 'title', key: KEYS.FONT_TITLE },
    meta:  { input: 'size-meta',  el: 'meta',  key: KEYS.FONT_META },
    body:  { input: 'size-body',  el: 'text',  key: KEYS.FONT_BODY },
  };

  document.querySelectorAll('.step-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      const mapping = mappings[target];
      if (!mapping) return;
      const input = document.getElementById(mapping.input);
      const el = document.getElementById(mapping.el);
      const min = parseInt(btn.dataset.min);
      const max = parseInt(btn.dataset.max);
      let val = parseInt(input.value);
      if (btn.classList.contains('step-up')) val = Math.min(max, val + 1);
      else val = Math.max(min, val - 1);
      input.value = val;
      el.style.fontSize = val + 'px';
      set(mapping.key, val);
    });
  });

  for (const [name, mapping] of Object.entries(mappings)) {
    const input = document.getElementById(mapping.input);
    input?.addEventListener('change', () => {
      const val = parseInt(input.value);
      if (!isNaN(val)) {
        document.getElementById(mapping.el).style.fontSize = val + 'px';
        set(mapping.key, val);
      }
    });
  }
}

function initLabelControls() {
  for (let i = 1; i <= 4; i++) {
    const input = document.getElementById(`label-${i}`);
    input?.addEventListener('input', () => {
      const scoreEl = document.getElementById(`score-${i}`);
      if (scoreEl) scoreEl.textContent = input.value || input.placeholder;
      set(`quick_score_${i}`, input.value);
    });
  }
}

function initResetButtons() {
  document.getElementById('reset-colors')?.addEventListener('click', (e) => {
    e.stopPropagation();
    set(KEYS.BG_COLOR, '#2B384F');
    set(KEYS.TEXT_COLOR, '#ffffff');
    for (let i = 1; i <= 4; i++) {
      localStorage.removeItem(`quick_score_color_${i}`);
      localStorage.removeItem(`quick_score_text_color_${i}`);
    }
    applyColorsFromStorage();
    loadColorState();
  });

  document.getElementById('reset-typography')?.addEventListener('click', (e) => {
    e.stopPropagation();
    set(KEYS.FONT_TITLE, DEFAULTS.fontTitle);
    set(KEYS.FONT_META, DEFAULTS.fontMeta);
    set(KEYS.FONT_BODY, DEFAULTS.fontBody);
    loadTypographyState();
  });

  document.getElementById('reset-labels')?.addEventListener('click', (e) => {
    e.stopPropagation();
    for (let i = 1; i <= 4; i++) localStorage.removeItem(`quick_score_${i}`);
    loadLabelState();
  });
}

function loadSavedState() {
  loadColorState();
  loadTypographyState();
  loadLabelState();
}

function loadColorState() {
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

function loadTypographyState() {
  const sizes = {
    'size-title': { key: KEYS.FONT_TITLE, el: 'title', def: DEFAULTS.fontTitle },
    'size-meta':  { key: KEYS.FONT_META,  el: 'meta',  def: DEFAULTS.fontMeta },
    'size-body':  { key: KEYS.FONT_BODY,  el: 'text',  def: DEFAULTS.fontBody },
  };
  for (const [inputId, cfg] of Object.entries(sizes)) {
    const val = get(cfg.key, cfg.def);
    const input = document.getElementById(inputId);
    if (input) input.value = val;
    const el = document.getElementById(cfg.el);
    if (el) el.style.fontSize = val + 'px';
  }
}

function loadLabelState() {
  for (let i = 1; i <= 4; i++) {
    const input = document.getElementById(`label-${i}`);
    const scoreEl = document.getElementById(`score-${i}`);
    const saved = get(`quick_score_${i}`);
    if (input && saved) input.value = saved;
    if (scoreEl && saved) scoreEl.textContent = saved;
    if (scoreEl && !saved) scoreEl.textContent = DEFAULTS.labels[i - 1];
  }
}
