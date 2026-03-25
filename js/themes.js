// js/themes.js — theme data and application

import { KEYS, get, set } from './storage.js';

export const themes = [
  { name: "Home", bg: "#2B384F", text: "#ffffff",
    scores: ["#E32401", "#FFF995", "#02C7FC", "#B1FC8C"],
    scoreTexts: ["#000000", "#000000", "#000000", "#000000"] },
  { name: "Ice", bg: "#F3F6FF", text: "#000000",
    scores: ["#FB8A99", "#F5F06C", "#ADBBFF", "#16D7A5"],
    scoreTexts: ["#000000", "#000000", "#000000", "#000000"] },
  { name: "Pink", bg: "#E70CDF", text: "#ffffff",
    scores: ["#ffffff", "#ffffff", "#ffffff", "#ffffff"],
    scoreTexts: ["#000000", "#000000", "#000000", "#E70CDF"] },
  { name: "Blueberry", bg: "#13BDFF", text: "#000000",
    scores: ["#ffffff", "#ffffff", "#ffffff", "#ffffff"],
    scoreTexts: ["#000000", "#000000", "#000000", "#000000"] },
  { name: "Bee", bg: "#FEBF00", text: "#000000",
    scores: ["#000000", "#000000", "#000000", "#000000"],
    scoreTexts: ["#ffffff", "#ffffff", "#ffffff", "#ffffff"] },
  { name: "Candy", bg: "#3B0C95", text: "#ffffff",
    scores: ["#ED2E6E", "#ED2E6E", "#ED2E6E", "#ED2E6E"],
    scoreTexts: ["#ffffff", "#ffffff", "#ffffff", "#ffffff"] },
  { name: "Ocean", bg: "#1FCBE2", text: "#000000",
    scores: ["#000000", "#000000", "#000000", "#000000"],
    scoreTexts: ["#ffffff", "#ffffff", "#ffffff", "#ffffff"] },
  { name: "Blood", bg: "#E5322F", text: "#ffffff",
    scores: ["#ECECEC", "#ECECEC", "#ECECEC", "#ECECEC"],
    scoreTexts: ["#000000", "#000000", "#000000", "#000000"] },
  { name: "Peach", bg: "#EE9882", text: "#000000",
    scores: ["#000000", "#000000", "#000000", "#000000"],
    scoreTexts: ["#ffffff", "#ffffff", "#ffffff", "#ffffff"] },
  { name: "Forest", bg: "#38571A", text: "#ffffff",
    scores: ["#ffffff", "#ffffff", "#ffffff", "#ffffff"],
    scoreTexts: ["#000000", "#000000", "#000000", "#000000"] },
];

export function darkenColor(hex, amount = 0.3) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  l = Math.max(0, l - amount);

  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1/6) return p + (q - p) * 6 * t;
    if (t < 1/2) return q;
    if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
    return p;
  };

  let r2, g2, b2;
  if (s === 0) {
    r2 = g2 = b2 = l;
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r2 = hue2rgb(p, q, h + 1/3);
    g2 = hue2rgb(p, q, h);
    b2 = hue2rgb(p, q, h - 1/3);
  }

  const toHex = (c) => Math.round(c * 255).toString(16).padStart(2, '0');
  return `#${toHex(r2)}${toHex(g2)}${toHex(b2)}`;
}

export function applyTheme(theme) {
  set(KEYS.BG_COLOR, theme.bg);
  set(KEYS.TEXT_COLOR, theme.text);
  for (let i = 0; i < 4; i++) {
    set(`quick_score_color_${i + 1}`, theme.scores[i]);
    set(`quick_score_text_color_${i + 1}`, theme.scoreTexts[i]);
  }
  applyColorsFromStorage();
}

export function applyColorsFromStorage() {
  const root = document.documentElement;
  const bg = get(KEYS.BG_COLOR, '#2B384F');
  const text = get(KEYS.TEXT_COLOR, '#ffffff');

  root.style.setProperty('--card-bg', bg);
  root.style.setProperty('--card-text', text);
  root.style.setProperty('--card-border', darkenColor(bg, 0.3));
  root.style.setProperty('--canvas-bg', darkenColor(bg, 0.15));

  for (let i = 0; i < 4; i++) {
    const scoreColor = get(`quick_score_color_${i + 1}`, '#ccc');
    const scoreTextColor = get(`quick_score_text_color_${i + 1}`, '#000');
    root.style.setProperty(`--score-${i + 1}`, scoreColor);
    root.style.setProperty(`--score-text-${i + 1}`, scoreTextColor);
  }
}
