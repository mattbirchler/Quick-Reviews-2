# Quick Reviews Full Page Redesign — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite the Quick Reviews web app with a Lightroom-style sidebar layout, inline editing, data-driven themes, and no jQuery dependency.

**Architecture:** Full-viewport CSS Grid layout with three zones (top bar, main canvas + sidebar, footer below fold). Vanilla JS modules handle themes, editing, poster upload, sidebar controls, export, and keyboard shortcuts. All state persists in localStorage using existing keys for backward compatibility.

**Tech Stack:** Vanilla HTML/CSS/JS, CSS custom properties for theming, html2canvas for export, party.js for confetti.

**Spec:** `docs/superpowers/specs/2026-03-24-full-page-redesign-design.md`

---

## File Structure

```
index.html              — full page HTML (top bar, canvas, sidebar, footer)
style.css               — all styles: layout, card, sidebar panels, top bar, footer, responsive
js/
  storage.js            — localStorage helpers (get/set with defaults, key constants)
  themes.js             — theme data array, applyTheme(), darkenColor() utility
  editor.js             — contenteditable init, blur/commit, escape/cancel
  poster.js             — file upload, paste, drag-drop, remove, placeholder state
  sidebar.js            — panel collapse/expand, color pickers, typography steppers, label inputs
  export.js             — html2canvas PNG export, pre-export cleanup
  keyboard.js           — keyboard shortcuts, command palette
  app.js                — entry point: imports all modules, initializes on DOMContentLoaded
```

---

### Task 1: Create storage.js — localStorage helper module

**Files:**
- Create: `js/storage.js`

This is the foundation other modules depend on. Centralizes all localStorage key names and provides typed get/set helpers.

- [ ] **Step 1: Create js/storage.js**

```js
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
```

- [ ] **Step 2: Verify the file was created**

Run: `cat js/storage.js | head -5`
Expected: shows the export const KEYS line

- [ ] **Step 3: Commit**

```bash
git add js/storage.js
git commit -m "feat: add storage.js localStorage helper module"
```

---

### Task 2: Create themes.js — theme data and apply function

**Files:**
- Create: `js/themes.js`

Contains the 10 theme definitions and the `applyTheme()` function that sets CSS custom properties. Also includes `darkenColor()` utility (replaces pSBC/tinycolor).

- [ ] **Step 1: Create js/themes.js**

```js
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

/**
 * Darken a hex color by a percentage (0-1) using HSL conversion.
 * Replaces the pSBC/tinycolor dependency.
 */
export function darkenColor(hex, amount = 0.3) {
  // Parse hex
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

  // Darken
  l = Math.max(0, l - amount);

  // HSL to RGB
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

/**
 * Apply a full theme or restore from localStorage.
 * Sets CSS custom properties on :root and saves to localStorage.
 */
export function applyTheme(theme) {
  const root = document.documentElement;

  // Save to localStorage
  set(KEYS.BG_COLOR, theme.bg);
  set(KEYS.TEXT_COLOR, theme.text);
  for (let i = 0; i < 4; i++) {
    set(`quick_score_color_${i + 1}`, theme.scores[i]);
    set(`quick_score_text_color_${i + 1}`, theme.scoreTexts[i]);
  }

  applyColorsFromStorage();
}

/**
 * Read current colors from localStorage and apply as CSS custom properties.
 * Called on init and after any color change.
 */
export function applyColorsFromStorage() {
  const root = document.documentElement;
  const bg = get(KEYS.BG_COLOR, '#2B384F');
  const text = get(KEYS.TEXT_COLOR, '#ffffff');

  root.style.setProperty('--card-bg', bg);
  root.style.setProperty('--card-text', text);
  root.style.setProperty('--card-border', darkenColor(bg, 0.3));

  for (let i = 0; i < 4; i++) {
    const scoreColor = get(`quick_score_color_${i + 1}`, '#ccc');
    const scoreTextColor = get(`quick_score_text_color_${i + 1}`, '#000');
    root.style.setProperty(`--score-${i + 1}`, scoreColor);
    root.style.setProperty(`--score-text-${i + 1}`, scoreTextColor);
  }
}
```

- [ ] **Step 2: Verify**

Run: `cat js/themes.js | head -5`

- [ ] **Step 3: Commit**

```bash
git add js/themes.js
git commit -m "feat: add themes.js with data-driven theme system"
```

---

### Task 3: Create the new index.html

**Files:**
- Create new `index.html` (replaces existing)

The old `index.html` is ~460 lines with inline scripts, jQuery, modal HTML, iOS banner, etc. The new one is a clean semantic structure: top bar, main canvas with review card, sidebar, footer.

**Important:** Back up the old file first. The footer content should be copied from the existing file.

- [ ] **Step 1: Back up old index.html**

```bash
cp index.html index.old.html
```

- [ ] **Step 2: Write new index.html**

The new HTML should contain:

**Head:**
- Same meta tags, viewport, title
- PWA manifest + icons (unchanged)
- `style.css` link (no version query — we'll cache-bust differently if needed)
- No jQuery, no animate.css, no ionicons
- party.js CDN
- html2canvas.js local script
- Umami analytics script
- `<script type="module" src="js/app.js"></script>` (deferred by default as module)

**Body structure:**
```html
<div class="app-layout">
  <!-- Top Bar -->
  <header class="top-bar">
    <div class="top-bar-left">
      <a href="/" class="site-title">Quick Reviews</a>
      <div class="title-underline"></div>
    </div>
    <div class="top-bar-right">
      <div class="theme-dots" id="theme-dots">
        <!-- 10 theme dot buttons rendered by JS -->
      </div>
      <a href="square.html" class="square-link">Square layout</a>
    </div>
  </header>

  <!-- Main content area -->
  <main class="main-canvas">
    <div id="background_image"></div>
    <div class="review-container">
      <div id="review">
        <div id="top">
          <div id="poster">
            <input type="file" id="image-uploader" accept="image/*" aria-label="Upload poster image">
            <div class="poster-placeholder" id="poster-placeholder">
              <svg><!-- upload icon --></svg>
              <span>Click to add poster</span>
            </div>
            <div class="poster-overlay" id="poster-overlay">
              <button class="poster-action" id="poster-swap">Change</button>
              <button class="poster-action" id="poster-remove">Remove</button>
            </div>
          </div>
          <div id="review_text">
            <div id="title">The Title Goes Here</div>
            <div id="meta">2024 - Director Name</div>
            <div id="text">This is the review text.</div>
          </div>
        </div>
        <div id="bottom" role="radiogroup" aria-label="Rate your experience">
          <div class="score" id="score-1" data-score="1" role="radio" tabindex="0" aria-checked="false">Didn't Like It</div>
          <div class="score" id="score-2" data-score="2" role="radio" tabindex="0" aria-checked="false">Decent</div>
          <div class="score" id="score-3" data-score="3" role="radio" tabindex="0" aria-checked="false">Liked It</div>
          <div class="score" id="score-4" data-score="4" role="radio" tabindex="0" aria-checked="false">Loved It!</div>
        </div>
      </div>
    </div>
  </main>

  <!-- Sidebar -->
  <aside class="sidebar" id="sidebar">
    <div class="sidebar-scroll">
      <!-- Colors Panel -->
      <div class="panel" id="panel-colors">
        <button class="panel-header" aria-expanded="true">
          <span class="panel-title">Colors</span>
          <div class="panel-header-right">
            <button class="panel-reset" id="reset-colors" aria-label="Reset colors">Reset</button>
            <svg class="panel-chevron" width="12" height="12" viewBox="0 0 12 12"><path d="M3 5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
          </div>
        </button>
        <div class="panel-content">
          <div class="color-row">
            <label class="color-label">Background</label>
            <div class="color-input-wrap">
              <input type="color" id="bg-color-picker" class="color-picker">
              <input type="text" id="bg-color-hex" class="color-hex" maxlength="7" spellcheck="false">
            </div>
          </div>
          <div class="score-colors">
            <div class="color-item">
              <label>Bad</label>
              <input type="color" id="score-color-1" class="color-picker-small">
            </div>
            <div class="color-item">
              <label>Okay</label>
              <input type="color" id="score-color-2" class="color-picker-small">
            </div>
            <div class="color-item">
              <label>Good</label>
              <input type="color" id="score-color-3" class="color-picker-small">
            </div>
            <div class="color-item">
              <label>Great</label>
              <input type="color" id="score-color-4" class="color-picker-small">
            </div>
          </div>
        </div>
      </div>

      <!-- Typography Panel -->
      <div class="panel" id="panel-typography">
        <button class="panel-header" aria-expanded="true">
          <span class="panel-title">Typography</span>
          <div class="panel-header-right">
            <button class="panel-reset" id="reset-typography" aria-label="Reset typography">Reset</button>
            <svg class="panel-chevron" width="12" height="12" viewBox="0 0 12 12"><path d="M3 5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
          </div>
        </button>
        <div class="panel-content">
          <div class="size-row">
            <label>Title</label>
            <div class="stepper">
              <button class="step-btn step-down" data-target="title" data-min="16" data-max="120">-</button>
              <input type="number" id="size-title" value="48" min="16" max="120" class="size-input">
              <button class="step-btn step-up" data-target="title" data-min="16" data-max="120">+</button>
              <span class="size-unit">px</span>
            </div>
          </div>
          <div class="size-row">
            <label>Metadata</label>
            <div class="stepper">
              <button class="step-btn step-down" data-target="meta" data-min="8" data-max="80">-</button>
              <input type="number" id="size-meta" value="28" min="8" max="80" class="size-input">
              <button class="step-btn step-up" data-target="meta" data-min="8" data-max="80">+</button>
              <span class="size-unit">px</span>
            </div>
          </div>
          <div class="size-row">
            <label>Body</label>
            <div class="stepper">
              <button class="step-btn step-down" data-target="body" data-min="8" data-max="60">-</button>
              <input type="number" id="size-body" value="26" min="8" max="60" class="size-input">
              <button class="step-btn step-up" data-target="body" data-min="8" data-max="60">+</button>
              <span class="size-unit">px</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Score Labels Panel -->
      <div class="panel" id="panel-labels">
        <button class="panel-header" aria-expanded="true">
          <span class="panel-title">Score Labels</span>
          <div class="panel-header-right">
            <button class="panel-reset" id="reset-labels" aria-label="Reset labels">Reset</button>
            <svg class="panel-chevron" width="12" height="12" viewBox="0 0 12 12"><path d="M3 5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
          </div>
        </button>
        <div class="panel-content">
          <div class="label-row">
            <span class="label-dot" style="background: var(--score-1)"></span>
            <input type="text" class="label-input" id="label-1" placeholder="Didn't Like It">
          </div>
          <div class="label-row">
            <span class="label-dot" style="background: var(--score-2)"></span>
            <input type="text" class="label-input" id="label-2" placeholder="Decent">
          </div>
          <div class="label-row">
            <span class="label-dot" style="background: var(--score-3)"></span>
            <input type="text" class="label-input" id="label-3" placeholder="Liked It">
          </div>
          <div class="label-row">
            <span class="label-dot" style="background: var(--score-4)"></span>
            <input type="text" class="label-input" id="label-4" placeholder="Loved It!">
          </div>
        </div>
      </div>
    </div>

    <!-- Export (pinned to bottom) -->
    <div class="sidebar-footer">
      <button class="btn export-btn" id="export-btn">Save as PNG</button>
    </div>
  </aside>
</div>

<!-- Toast notification -->
<div id="toast" class="toast" aria-live="polite"></div>

<!-- Command Palette -->
<div id="command-palette-backdrop" class="palette-backdrop"></div>
<div id="command-palette" class="palette"></div>

<!-- Footer (below the fold) -->
<footer class="site-footer">
  <!-- Copy footer content from existing index.html lines 376-426 exactly -->
</footer>
```

- [ ] **Step 3: Copy the exact footer content from old index.html**

The footer HTML between `<footer class="site-footer">` and `</footer>` must be copied verbatim from `index.old.html`. Search for `<footer class="site-footer">` and copy everything through `</footer>`.

- [ ] **Step 4: Verify HTML is valid**

Run: `cat index.html | head -10`
Expected: shows `<!DOCTYPE html>` and new structure

- [ ] **Step 5: Commit**

```bash
git add index.html index.old.html
git commit -m "feat: rewrite index.html with sidebar layout structure"
```

---

### Task 4: Create style.css — full rewrite

**Files:**
- Rewrite: `style.css`

**Important:** Back up old file first: `cp style.css style.old.css`

The new CSS uses CSS custom properties for all theme-driven colors. Key sections:

- [ ] **Step 1: Back up old style.css**

```bash
cp style.css style.old.css
```

- [ ] **Step 2: Write new style.css**

The CSS needs these sections (in order). Each section is documented below with key properties. The agent should write the complete CSS file.

**1. Font faces** — same @font-face declarations as current (Noto Sans variable, Oxygen 300/400/700)

**2. CSS custom properties on `:root`:**
```css
:root {
  --card-bg: #2B384F;
  --card-text: #ffffff;
  --card-border: #151c28;
  --score-1: #E32401;
  --score-2: #FFF995;
  --score-3: #02C7FC;
  --score-4: #B1FC8C;
  --score-text-1: #000;
  --score-text-2: #000;
  --score-text-3: #000;
  --score-text-4: #000;
  --accent: #c4f652;
  --accent-hover: #d4ff6a;
  --bg-page: #0f0f11;
  --bg-sidebar: #161620;
  --bg-panel: #1e1e2e;
  --border-subtle: #333;
  --text-muted: #888;
  --text-primary: #fafafa;
  --radius-sm: 6px;
  --radius-md: 12px;
  --radius-lg: 14px;
}
```

**3. Reset + base:** `* { margin: 0; padding: 0; box-sizing: border-box; }`, `html { background: var(--bg-page); }`, `body { font-family: "Noto Sans", sans-serif; }`

**4. App layout** — CSS Grid:
```css
.app-layout {
  display: grid;
  grid-template-columns: 1fr 280px;
  grid-template-rows: 50px 1fr;
  grid-template-areas:
    "topbar topbar"
    "canvas sidebar";
  height: 100vh;
  overflow: hidden;
}
```

**5. Top bar:** `grid-area: topbar; display: flex; justify-content: space-between; align-items: center; padding: 0 20px; background: var(--bg-page); border-bottom: 1px solid var(--border-subtle); position: relative; z-index: 10;`
- `.site-title` — Noto Sans, 20px, bold, white, no text-decoration
- `.title-underline` — 80px wide, 2px, green gradient
- `.theme-dots` — flex, gap: 6px
- `.theme-dot` — 14px circle button, transition on transform/box-shadow
- `.theme-dot.active` — ring or scale indicator
- `.square-link` — small, muted, subtle link

**6. Main canvas:** `grid-area: canvas; display: flex; align-items: center; justify-content: center; position: relative; overflow: auto;`
- `#background_image` — positioned absolute within `.main-canvas`, covers full area, `filter: blur(8px); opacity: 0.8; background-size: cover; background-position: center; z-index: 0;`. The review container sits above it with `position: relative; z-index: 1;`

**7. Review card `#review`:** Width 900px, same visual styling as current but using CSS custom properties:
- `background-color: var(--card-bg); color: var(--card-text); transition: background-color 0.3s ease, color 0.3s ease;`
- Same border-radius (12px), padding (20px), box-shadow
- `#poster` — same dimensions/transform/border but border-color uses `var(--card-border)`
- `.poster-placeholder` — dashed border, centered column layout, muted text, upload icon
- `.poster-overlay` — absolute, covers poster, hidden by default, shown on hover (background: rgba(0,0,0,0.5))
- `#title`, `#meta`, `#text` — same font styles as current, with `cursor: text;`
- `[contenteditable="true"]` — subtle outline: `2px solid rgba(196, 246, 82, 0.5); border-radius: 4px;`
- `.score` — uses `var(--score-N)` and `var(--score-text-N)` for active state. Inactive: muted. Transition on background-color.
- `#bottom` — same flex layout, pill bar with border using `var(--card-border)`

**8. Sidebar:** `grid-area: sidebar; background: var(--bg-sidebar); border-left: 1px solid var(--border-subtle); display: flex; flex-direction: column; overflow: hidden;`
- `.sidebar-scroll` — `flex: 1; overflow-y: auto; padding: 16px;`
- `.panel` — margin-bottom: 8px
- `.panel-header` — flex, justify-content: space-between, align-items: center, cursor: pointer, padding: 10px 0, uppercase text, font-size: 11px, letter-spacing: 1px, color: var(--text-muted), full-width button appearance: none, background: none, border: none
- `.panel-chevron` — transition: transform 0.2s; rotates 180deg when collapsed
- `.panel[data-collapsed="true"] .panel-content` — display: none
- `.panel[data-collapsed="true"] .panel-chevron` — transform: rotate(-90deg)
- `.panel-reset` — small, muted, appears on hover of panel-header
- `.panel-content` — padding: 8px 0
- Color pickers, stepper controls, label inputs — compact Lightroom-style styling
- `.sidebar-footer` — padding: 16px, border-top: 1px solid var(--border-subtle)
- `.export-btn` — full-width green gradient button (same .btn styles as current)

**9. Toast notification:**
```css
.toast {
  position: fixed; top: 24px; right: 24px; z-index: 3000;
  background: linear-gradient(135deg, #1e1e24 0%, #16161a 100%);
  color: #fafafa; padding: 14px 20px; border-radius: 14px;
  border: 1px solid rgba(196, 246, 82, 0.2);
  font-family: "Noto Sans", sans-serif; font-size: 14px;
  transform: translateY(-20px); opacity: 0; pointer-events: none;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.toast.show { transform: translateY(0); opacity: 1; }
```

**10. Command palette:** Restyle using `.palette` class prefix. Key styles:
- `.palette-backdrop` — fixed inset 0, `background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); z-index: 1999;` hidden by default, `.show` makes visible
- `.palette` — fixed, top 18%, centered with `left: 50%; transform: translateX(-50%)`, `width: 560px; max-width: 92vw; background: linear-gradient(180deg, #1a1a1f 0%, #111114 100%); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 8px; z-index: 2000;` hidden by default, `.show` makes visible with scale animation
- `.palette-item` — flex, space-between, `padding: 12px 14px; border-radius: 10px; cursor: pointer; color: #e4e4e7; font-size: 14px;` hover/selected states with green accent
- `.palette-shortcut` — small mono font, subtle background pill

**11. Footer:** Copy the footer CSS from the old stylesheet (`.site-footer` and children). It sits after the app layout naturally.

**12. Responsive (<900px):** Sidebar hides, full-width canvas. Toggle button appears in top bar.

**13. Export pulse animation:**
```css
@keyframes export-pulse {
  0%, 100% { box-shadow: 0 2px 8px rgba(196, 246, 82, 0.25); }
  50% { box-shadow: 0 4px 24px rgba(196, 246, 82, 0.6); }
}
.export-btn.exporting { animation: export-pulse 0.6s ease; }
```

- [ ] **Step 3: Verify CSS has key sections**

Run: `grep -n "app-layout\|sidebar\|\.panel\|\.toast\|#review\|@keyframes" style.css`
Expected: matches showing all major sections exist

- [ ] **Step 4: Commit**

```bash
git add style.css style.old.css
git commit -m "feat: rewrite style.css with sidebar layout and CSS custom properties"
```

---

### Task 5: Create editor.js — inline contenteditable editing

**Files:**
- Create: `js/editor.js`

Handles making `#title`, `#meta`, and `#text` elements editable on click, saving on blur, and canceling on Escape.

- [ ] **Step 1: Create js/editor.js**

```js
// js/editor.js — inline contenteditable editing

import { KEYS, get, set } from './storage.js';

const fieldMap = {
  title: { el: null, key: KEYS.TITLE, default: 'The Title Goes Here' },
  meta:  { el: null, key: KEYS.META, default: '2024 - Director Name' },
  review: { el: null, key: KEYS.REVIEW, default: 'Write your review...' },
};

let activeField = null;

export function initEditor() {
  fieldMap.title.el = document.getElementById('title');
  fieldMap.meta.el = document.getElementById('meta');
  fieldMap.review.el = document.getElementById('text');

  // Load saved content
  for (const [name, field] of Object.entries(fieldMap)) {
    const saved = get(field.key);
    if (saved) {
      field.el.innerHTML = saved;
    }
  }

  // Click to edit
  for (const [name, field] of Object.entries(fieldMap)) {
    field.el.style.cursor = 'text';
    field.el.addEventListener('click', () => startEditing(name));
  }

  // Global click to deselect
  document.addEventListener('click', (e) => {
    if (activeField && !e.target.closest('#review_text')) {
      commitEditing();
    }
  });
}

function startEditing(name) {
  if (activeField === name) return;
  if (activeField) commitEditing();

  const field = fieldMap[name];
  field.el.contentEditable = 'true';
  field.el.focus();
  activeField = name;

  // Select all text on focus for title/meta (single line)
  if (name !== 'review') {
    const range = document.createRange();
    range.selectNodeContents(field.el);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }

  field.el.addEventListener('keydown', handleFieldKeydown);
}

function handleFieldKeydown(e) {
  if (e.key === 'Escape') {
    e.preventDefault();
    cancelEditing();
  }
  // Enter commits for title/meta (single-line fields)
  if (e.key === 'Enter' && activeField !== 'review') {
    e.preventDefault();
    commitEditing();
  }
}

export function commitEditing() {
  if (!activeField) return;
  const field = fieldMap[activeField];

  // Save content — convert newlines to <br/> for review field
  let content = field.el.innerHTML;
  set(field.key, content);

  field.el.contentEditable = 'false';
  field.el.removeEventListener('keydown', handleFieldKeydown);
  activeField = null;
}

function cancelEditing() {
  if (!activeField) return;
  const field = fieldMap[activeField];

  // Restore saved content
  const saved = get(field.key, field.default);
  field.el.innerHTML = saved;

  field.el.contentEditable = 'false';
  field.el.removeEventListener('keydown', handleFieldKeydown);
  activeField = null;
}

export function isEditing() {
  return activeField !== null;
}

export function focusTitle() {
  startEditing('title');
}
```

- [ ] **Step 2: Commit**

```bash
git add js/editor.js
git commit -m "feat: add editor.js for inline contenteditable editing"
```

---

### Task 6: Create poster.js — image upload, paste, drag-drop

**Files:**
- Create: `js/poster.js`

Handles file upload via click, paste from clipboard, drag-and-drop, and remove. Shows/hides placeholder. Saves to localStorage.

- [ ] **Step 1: Create js/poster.js**

Key behaviors:
- File upload via hidden `<input type="file">` click
- Paste handler on `document` (same as current)
- Drag-and-drop on `#poster` element (dragover/dragleave/drop)
- Compression for images > 4MB (same algorithm as current `poster.js`)
- Placeholder shown when no image, hidden when image loaded
- Hover overlay with Change/Remove buttons
- Remove clears localStorage and resets poster

```js
// js/poster.js — poster image upload, paste, drag-drop

import { KEYS, get, set, remove } from './storage.js';

const MAX_IMAGE_SIZE = 4 * 1024 * 1024; // 4MB

let posterEl, uploaderEl, placeholderEl, overlayEl;

export function initPoster() {
  posterEl = document.getElementById('poster');
  uploaderEl = document.getElementById('image-uploader');
  placeholderEl = document.getElementById('poster-placeholder');
  overlayEl = document.getElementById('poster-overlay');

  // Load saved poster
  const saved = get(KEYS.POSTER);
  if (saved) {
    showImage(saved);
  } else {
    showPlaceholder();
  }

  // Click to upload
  uploaderEl.addEventListener('change', handleFileSelect);

  // Paste
  document.addEventListener('paste', handlePaste);

  // Drag and drop
  posterEl.addEventListener('dragover', (e) => {
    e.preventDefault();
    posterEl.classList.add('drag-over');
  });
  posterEl.addEventListener('dragleave', () => {
    posterEl.classList.remove('drag-over');
  });
  posterEl.addEventListener('drop', handleDrop);

  // Overlay buttons
  document.getElementById('poster-swap')?.addEventListener('click', (e) => {
    e.stopPropagation();
    uploaderEl.click();
  });
  document.getElementById('poster-remove')?.addEventListener('click', (e) => {
    e.stopPropagation();
    removePoster();
  });
}

function handleFileSelect(e) {
  const file = e.target.files[0];
  if (file && file.type.match('image.*')) {
    processFile(file);
  }
}

function handlePaste(e) {
  const items = (e.clipboardData || e.originalEvent?.clipboardData)?.items;
  if (!items) return;
  for (const item of items) {
    if (item.type.indexOf('image') !== -1) {
      processFile(item.getAsFile());
      break;
    }
  }
}

function handleDrop(e) {
  e.preventDefault();
  posterEl.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file && file.type.match('image.*')) {
    processFile(file);
  }
}

function processFile(file) {
  if (file.size > MAX_IMAGE_SIZE) {
    compressAndShow(file);
  } else {
    readAndShow(file);
  }
}

function readAndShow(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const imageUrl = `url(${e.target.result})`;
    try {
      set(KEYS.POSTER, imageUrl);
      showImage(imageUrl);
    } catch (err) {
      showToast('Image too large to save locally');
    }
  };
  reader.readAsDataURL(file);
}

function compressAndShow(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      let { width, height } = img;
      const maxDim = 1200;
      if (width > height && width > maxDim) {
        height = (height * maxDim) / width;
        width = maxDim;
      } else if (height > maxDim) {
        width = (width * maxDim) / height;
        height = maxDim;
      }
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      const compressed = `url(${canvas.toDataURL('image/jpeg', 0.7)})`;
      try {
        set(KEYS.POSTER, compressed);
        showImage(compressed);
      } catch (err) {
        showToast('Image too large to save locally');
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function showImage(imageUrl) {
  posterEl.style.backgroundImage = imageUrl;
  posterEl.style.backgroundSize = 'cover';
  posterEl.style.backgroundPosition = 'center';
  if (placeholderEl) placeholderEl.style.display = 'none';
  if (overlayEl) overlayEl.style.display = '';
}

function showPlaceholder() {
  posterEl.style.backgroundImage = 'none';
  if (placeholderEl) placeholderEl.style.display = '';
  if (overlayEl) overlayEl.style.display = 'none';
}

function removePoster() {
  remove(KEYS.POSTER);
  showPlaceholder();
  // Update background image too
  document.getElementById('background_image').style.backgroundImage = 'none';
}

// showToast is imported from app.js — but to avoid circular dep, we'll use a global
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}
```

- [ ] **Step 2: Commit**

```bash
git add js/poster.js
git commit -m "feat: add poster.js with upload, paste, drag-drop support"
```

---

### Task 7: Create sidebar.js — panel controls

**Files:**
- Create: `js/sidebar.js`

Handles sidebar panel collapse/expand, color picker changes, typography stepper controls, and score label inputs. All changes apply in real-time to the card and save to localStorage.

- [ ] **Step 1: Create js/sidebar.js**

Key behaviors:
- Panel headers toggle collapse (saves to localStorage)
- Background color picker + hex input (bidirectional sync)
- Score color pickers update CSS custom properties immediately
- Typography steppers (+/- buttons and direct input) update card font sizes
- Score label inputs update the score text on the card
- Reset buttons restore defaults

```js
// js/sidebar.js — sidebar panel controls

import { KEYS, get, set, getBool } from './storage.js';
import { applyColorsFromStorage, darkenColor } from './themes.js';

const DEFAULTS = {
  fontTitle: 48,
  fontMeta: 28,
  fontBody: 26,
  labels: ["Didn't Like It", "Decent", "Liked It", "Loved It!"],
};

export function initSidebar() {
  initPanelCollapse();
  initColorControls();
  initTypographyControls();
  initLabelControls();
  initResetButtons();
  loadSavedState();
}

// --- Panel collapse/expand ---
function initPanelCollapse() {
  const panels = document.querySelectorAll('.panel');
  panels.forEach(panel => {
    const header = panel.querySelector('.panel-header');
    const content = panel.querySelector('.panel-content');
    const key = `panel_${panel.id.replace('panel-', '')}_collapsed`;

    // Restore saved state
    if (getBool(key, false)) {
      panel.dataset.collapsed = 'true';
      header.setAttribute('aria-expanded', 'false');
    }

    header.addEventListener('click', (e) => {
      // Don't toggle if clicking reset button
      if (e.target.closest('.panel-reset')) return;

      const isCollapsed = panel.dataset.collapsed === 'true';
      panel.dataset.collapsed = isCollapsed ? 'false' : 'true';
      header.setAttribute('aria-expanded', isCollapsed ? 'true' : 'false');
      set(key, !isCollapsed);
    });
  });
}

// --- Color controls ---
function initColorControls() {
  const bgPicker = document.getElementById('bg-color-picker');
  const bgHex = document.getElementById('bg-color-hex');

  // Background color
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
      // Revert to current
      e.target.value = get(KEYS.BG_COLOR, '#2B384F');
    }
  });

  // Score colors
  for (let i = 1; i <= 4; i++) {
    const picker = document.getElementById(`score-color-${i}`);
    picker?.addEventListener('input', (e) => {
      set(`quick_score_color_${i}`, e.target.value);
      applyColorsFromStorage();
    });
  }
}

// --- Typography controls ---
function initTypographyControls() {
  const mappings = {
    title: { input: 'size-title', el: 'title', key: KEYS.FONT_TITLE },
    meta:  { input: 'size-meta',  el: 'meta',  key: KEYS.FONT_META },
    body:  { input: 'size-body',  el: 'text',  key: KEYS.FONT_BODY },
  };

  // Stepper buttons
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

  // Direct input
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

// --- Label controls ---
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

// --- Reset buttons ---
function initResetButtons() {
  document.getElementById('reset-colors')?.addEventListener('click', (e) => {
    e.stopPropagation();
    // Reset to Home theme colors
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
    for (let i = 1; i <= 4; i++) {
      localStorage.removeItem(`quick_score_${i}`);
    }
    loadLabelState();
  });
}

// --- Load saved state ---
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
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add js/sidebar.js
git commit -m "feat: add sidebar.js with panel controls and state management"
```

---

### Task 8: Create export.js — PNG export

**Files:**
- Create: `js/export.js`

Handles the html2canvas export. Blurs contenteditable fields first, temporarily removes contenteditable attributes, renders, restores.

- [ ] **Step 1: Create js/export.js**

```js
// js/export.js — PNG export via html2canvas

import { commitEditing } from './editor.js';

export function initExport() {
  const btn = document.getElementById('export-btn');
  btn?.addEventListener('click', exportAsPNG);
}

export async function exportAsPNG() {
  // Commit any active editing
  commitEditing();

  const review = document.getElementById('review');
  const btn = document.getElementById('export-btn');

  // Pulse animation
  btn?.classList.add('exporting');
  setTimeout(() => btn?.classList.remove('exporting'), 600);

  // Temporarily remove contenteditable and interactive elements for clean capture
  const editables = review.querySelectorAll('[contenteditable]');
  editables.forEach(el => el.removeAttribute('contenteditable'));

  // Hide poster overlay and placeholder during capture
  const overlay = document.getElementById('poster-overlay');
  const placeholder = document.getElementById('poster-placeholder');
  const overlayDisplay = overlay?.style.display;
  const placeholderDisplay = placeholder?.style.display;
  if (overlay) overlay.style.display = 'none';
  if (placeholder) placeholder.style.display = 'none';

  try {
    const canvas = await html2canvas(review, {
      scale: 3,
      useCORS: true,
      allowTaint: true,
      backgroundColor: null,
      letterRendering: true,
    });

    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'review.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    });

    showToast('Saved');
  } catch (err) {
    console.error('Export failed:', err);
    showToast('Export failed');
  }

  // Restore
  editables.forEach(el => el.style.cursor = 'text');
  if (overlay) overlay.style.display = overlayDisplay;
  if (placeholder) placeholder.style.display = placeholderDisplay;
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}
```

- [ ] **Step 2: Commit**

```bash
git add js/export.js
git commit -m "feat: add export.js for html2canvas PNG export"
```

---

### Task 9: Create keyboard.js — shortcuts and command palette

**Files:**
- Create: `js/keyboard.js`

Reimplements keyboard shortcuts without jQuery. Shortcuts are suppressed when contenteditable is focused (except Escape).

- [ ] **Step 1: Create js/keyboard.js**

```js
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
    if (paletteEl?.classList.contains('show') && !paletteEl.contains(e.target)) {
      hidePalette();
    }
  });
}

function handleKeyDown(e) {
  // Palette navigation when open
  if (paletteEl?.classList.contains('show')) {
    handlePaletteKeys(e);
    return;
  }

  // Escape always works — blurs editing
  if (e.key === 'Escape') {
    if (isEditing()) {
      commitEditing();
      e.preventDefault();
    }
    return;
  }

  // Suppress other shortcuts when editing
  if (isEditing()) return;

  const cmd = e.metaKey || e.ctrlKey;

  if (cmd && (e.key === 's' || e.key === 'S')) {
    e.preventDefault();
    exportAsPNG();
  } else if (cmd && (e.key === 'e' || e.key === 'E')) {
    e.preventDefault();
    focusTitle();
  } else if (cmd && e.shiftKey && (e.key === 'c' || e.key === 'C')) {
    e.preventDefault();
    copyReviewText();
  } else if (cmd && e.key >= '1' && e.key <= '4') {
    e.preventDefault();
    clickScore(parseInt(e.key));
  } else if (e.shiftKey && e.key === 'ArrowUp') {
    adjustBodySize(1);
  } else if (e.shiftKey && e.key === 'ArrowDown') {
    adjustBodySize(-1);
  } else if (cmd && (e.key === 'k' || e.key === 'K')) {
    e.preventDefault();
    showPalette();
  }
}

function handlePaletteKeys(e) {
  const items = paletteEl.querySelectorAll('.palette-item');
  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault();
      selectedIndex = (selectedIndex + 1) % commands.length;
      updatePaletteSelection(items);
      break;
    case 'ArrowUp':
      e.preventDefault();
      selectedIndex = (selectedIndex - 1 + commands.length) % commands.length;
      updatePaletteSelection(items);
      break;
    case 'Enter':
      e.preventDefault();
      commands[selectedIndex].action();
      hidePalette();
      break;
    case 'Escape':
      e.preventDefault();
      hidePalette();
      break;
  }
}

function showPalette() {
  if (!paletteEl) return;
  selectedIndex = 0;

  // Build palette items
  paletteEl.innerHTML = commands.map((cmd, i) => {
    const label = typeof cmd.label === 'function' ? cmd.label() : cmd.label;
    return `<div class="palette-item${i === 0 ? ' selected' : ''}" data-index="${i}">
      <span>${label}</span>
      <span class="palette-shortcut">${cmd.shortcut}</span>
    </div>`;
  }).join('');

  // Click handlers
  paletteEl.querySelectorAll('.palette-item').forEach(item => {
    item.addEventListener('click', () => {
      commands[parseInt(item.dataset.index)].action();
      hidePalette();
    });
  });

  paletteEl.classList.add('show');
  backdropEl?.classList.add('show');
}

function hidePalette() {
  paletteEl?.classList.remove('show');
  backdropEl?.classList.remove('show');
}

function updatePaletteSelection(items) {
  items.forEach((item, i) => {
    item.classList.toggle('selected', i === selectedIndex);
    if (i === selectedIndex) item.scrollIntoView({ block: 'nearest' });
  });
}

function clickScore(n) {
  document.getElementById(`score-${n}`)?.click();
}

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
    if (toast) {
      toast.textContent = 'Review text copied';
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 3000);
    }
  });
}
```

- [ ] **Step 2: Commit**

```bash
git add js/keyboard.js
git commit -m "feat: add keyboard.js with shortcuts and command palette"
```

---

### Task 10: Create app.js — entry point and score/theme initialization

**Files:**
- Create: `js/app.js`

The main entry point that imports all modules, initializes them on DOMContentLoaded, renders theme dots, handles score selection, and sets up the background image effect.

- [ ] **Step 1: Create js/app.js**

```js
// js/app.js — entry point

import { KEYS, get, set } from './storage.js';
import { themes, applyTheme, applyColorsFromStorage } from './themes.js';
import { initEditor } from './editor.js';
import { initPoster } from './poster.js';
import { initSidebar } from './sidebar.js';
import { initExport } from './export.js';
import { initKeyboard } from './keyboard.js';

document.addEventListener('DOMContentLoaded', () => {
  // Apply colors from localStorage (or defaults)
  applyColorsFromStorage();

  // Render theme dots
  renderThemeDots();

  // Initialize score selection
  initScores();

  // Initialize modules
  initEditor();
  initPoster();
  initSidebar();
  initExport();
  initKeyboard();

  // Background image effect
  updateBackgroundImage();

  // Fade in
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
      // Update sidebar color pickers to reflect new theme
      syncSidebarToStorage();
      // Update background
      updateBackgroundImage();
      // Update active dot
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

    // Apply saved score
    if (savedScore === n) {
      activateScore(scoreEl, n);
    }

    scoreEl.addEventListener('click', () => {
      // Deactivate all
      scores.forEach(s => {
        s.classList.remove('active');
        s.setAttribute('aria-checked', 'false');
      });
      // Activate this one
      activateScore(scoreEl, n);
      set(KEYS.SCORE, n);

      // Confetti on score 4
      if (n === '4' && window.party) {
        window.party.confetti(scoreEl);
      }
    });

    // Keyboard activation
    scoreEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        scoreEl.click();
      }
    });
  });
}

function activateScore(el, n) {
  el.classList.add('active');
  el.setAttribute('aria-checked', 'true');
}

function updateBackgroundImage() {
  const bgImage = document.getElementById('background_image');
  const poster = get(KEYS.POSTER);
  if (bgImage && poster) {
    bgImage.style.backgroundImage = poster;
  }
}

function syncSidebarToStorage() {
  // Update sidebar controls to match current localStorage values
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

// Global toast function
window.showToast = function(msg, delayMs = 3000) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), delayMs);
};
```

- [ ] **Step 2: Commit**

```bash
git add js/app.js
git commit -m "feat: add app.js entry point with score/theme initialization"
```

---

### Task 11: Write complete index.html and style.css

**Files:**
- Modify: `index.html` — finalize the complete HTML per Task 3 structure
- Modify: `style.css` — finalize the complete CSS per Task 4 specifications

This task is where the agent writes the full, complete files based on the structural guidance in Tasks 3 and 4. The agent should:

1. Write `index.html` with all the HTML from Task 3, including the exact footer content copied from `index.old.html`
2. Write `style.css` with all sections from Task 4, creating a visually polished result

- [ ] **Step 1: Write complete index.html**

Reference Task 3 for the full structure. Key things to include:
- All head meta/links
- `<script type="module" src="js/app.js"></script>`
- `<script src="html2canvas.js"></script>` (must be before app.js since it's not a module)
- `<script src="https://cdn.jsdelivr.net/npm/party-js@latest/bundle/party.min.js"></script>`
- Umami analytics script
- Complete footer from `index.old.html`

- [ ] **Step 2: Write complete style.css**

Reference Task 4 for all sections. The agent should create a polished, complete stylesheet. Key reminders:
- Start with @font-face declarations (copy from `style.old.css`)
- CSS custom properties on :root
- App grid layout
- All component styles
- Footer styles (copy from `style.old.css`)
- Responsive breakpoint
- Animations

- [ ] **Step 3: Test by opening in browser**

Run: `open index.html` (or suggest the user opens it)
Expected: Page loads with sidebar layout, theme dots in top bar, review card centered

- [ ] **Step 4: Commit**

```bash
git add index.html style.css
git commit -m "feat: complete index.html and style.css for new layout"
```

---

### Task 12: Integration testing and polish

**Files:**
- May modify: `js/*.js`, `style.css`, `index.html`

Manual testing checklist. The agent should open the page and verify each feature works:

- [ ] **Step 1: Verify theme switching**
- Click each of the 10 theme dots
- Card background, text color, score colors, and poster border should update instantly (no page reload)
- Sidebar color pickers should reflect the new theme values

- [ ] **Step 2: Verify inline editing**
- Click the title — it should become editable with a green outline
- Type new text, click away — text should save
- Click meta, edit, click away — saves
- Click review text, edit with line breaks, click away — saves
- Reload the page — all edits should persist

- [ ] **Step 3: Verify poster upload**
- Click the poster area — file picker opens
- Upload an image — it appears in the poster and as a blurred background
- Hover the poster — Change/Remove overlay appears
- Paste an image from clipboard — it appears
- Drag an image onto the poster area — it appears

- [ ] **Step 4: Verify sidebar controls**
- Collapse/expand each panel (clicking the header)
- Reload — panel states persist
- Change background color via picker — card updates
- Change background color via hex input — card updates
- Type invalid hex — reverts
- Adjust typography sizes with +/- buttons — card updates
- Change score label text — card updates
- Click Reset on each panel — values reset to defaults

- [ ] **Step 5: Verify export**
- Click "Save as PNG" — file downloads
- Open the PNG — verify it looks correct (no editing artifacts, no overlay)

- [ ] **Step 6: Verify keyboard shortcuts**
- Cmd+S — triggers export
- Cmd+E — focuses title for editing
- Cmd+1/2/3/4 — selects scores
- Cmd+K — opens command palette
- Arrow keys + Enter navigate and select in palette
- Escape closes palette
- When editing text, Cmd+S should NOT insert 's' — it should export

- [ ] **Step 7: Verify score selection**
- Click each score — it activates with color
- "Loved It!" triggers confetti
- Reload — selected score persists

- [ ] **Step 8: Verify footer**
- Scroll down below the card area — footer should appear
- All links work

- [ ] **Step 9: Fix any issues found**

Address bugs discovered during testing. Commit each fix separately.

- [ ] **Step 10: Final commit**

```bash
git add -A
git commit -m "fix: integration testing polish and bug fixes"
```

---

### Task 13: Rebuild square.html

**Files:**
- Modify: `square.html`

Rebuild the square layout page to use the same new styles and JS modules. It shares the same sidebar, top bar, and JS modules but has a square card layout instead of the landscape one.

- [ ] **Step 1: Read the current square.html to understand its card structure**

Read `square.html` and `style-square.css` to understand what differs from the main layout. The key difference is the card shape (square album art instead of movie poster).

- [ ] **Step 2: Rewrite square.html**

Use the same HTML structure as the new `index.html` (top bar, sidebar, footer) but with the square card variant. Link back to `index.html` from the top bar instead of linking to square.

- [ ] **Step 3: Verify it loads and basic functionality works**

Open `square.html` in a browser. Theme switching, sidebar controls, and export should work.

- [ ] **Step 4: Commit**

```bash
git add square.html
git commit -m "feat: rebuild square.html with new sidebar layout"
```

---

### Task 14: Clean up old files

**Files:**
- Delete: old script files no longer needed

After everything works, remove the old files that are no longer referenced:

- [ ] **Step 1: Remove old scripts directory files that are replaced**

```bash
# These are replaced by new js/ modules
rm scripts/modal.js
rm scripts/themes.js
rm scripts/alert.js
rm scripts/keyboard.js
rm scripts/poster.js
rm scripts/poster-placeholder.js
rm scripts/screenshot.js
rm scripts/should-i-animate.js
rm scripts/tinycolor.js
```

- [ ] **Step 2: Remove old dependencies**

```bash
rm animate.min.css
```

Note: Keep `html2canvas.js` (still used), `transition.css` (check if still needed — if not, remove).

- [ ] **Step 3: Verify nothing is broken after removal**

Open the page and run through a quick smoke test: theme switch, edit text, upload poster, export.

- [ ] **Step 4: Remove backup files**

```bash
rm index.old.html style.old.css
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: remove old files replaced by new modules"
```
