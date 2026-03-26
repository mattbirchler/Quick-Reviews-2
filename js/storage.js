// js/storage.js — localStorage key constants and helpers

export const KEYS = {
  TITLE: 'media_title',
  META: 'media_meta',
  REVIEW: 'media_review',
  POSTER: 'poster_image',
  SCORE: 'score',
  BG_COLOR: 'container_background_color',
  TEXT_COLOR: 'container_text_color',
  SCORE_COLOR_1: 'quick_score_color_1',
  SCORE_COLOR_2: 'quick_score_color_2',
  SCORE_COLOR_3: 'quick_score_color_3',
  SCORE_COLOR_4: 'quick_score_color_4',
  SCORE_TEXT_COLOR_1: 'quick_score_text_color_1',
  SCORE_TEXT_COLOR_2: 'quick_score_text_color_2',
  SCORE_TEXT_COLOR_3: 'quick_score_text_color_3',
  SCORE_TEXT_COLOR_4: 'quick_score_text_color_4',
  SCORE_LABEL_1: 'quick_score_1',
  SCORE_LABEL_2: 'quick_score_2',
  SCORE_LABEL_3: 'quick_score_3',
  SCORE_LABEL_4: 'quick_score_4',
  FONT_TITLE: 'text_size_title',
  FONT_META: 'text_size_metadata',
  FONT_BODY: 'text_size_review',
  PANEL_COLORS: 'panel_colors_collapsed',
  PANEL_TYPO: 'panel_typography_collapsed',
  PANEL_LABELS: 'panel_labels_collapsed',
  POSTER_SHAPE: 'poster_shape',
};

export function get(key, fallback = '') {
  return localStorage.getItem(key) ?? fallback;
}

export function set(key, value) {
  localStorage.setItem(key, value);
}

export function remove(key) {
  localStorage.removeItem(key);
}

export function getBool(key, fallback = false) {
  const val = localStorage.getItem(key);
  if (val === null) return fallback;
  return val === 'true';
}
