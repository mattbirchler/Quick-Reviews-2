# Quick Reviews Full Page Redesign

**Date:** 2026-03-24
**Approach:** Full rewrite with vanilla JS (no jQuery, no animate.css)
**Target:** Desktop-first
**Design direction:** Clean, minimal, premium (Lightroom-style sidebar)

---

## 1. Page Structure & Layout

The page becomes a full-viewport app layout with three zones:

- **Top bar:** Fixed. Site name and green underline on the left, theme dots on the right. Thin (~50px), doesn't compete with the card.
- **Main canvas:** The review card is vertically and horizontally centered. Dark background (`#0f0f11`) with the subtle blurred poster image behind (keeping the existing background effect). This is the "stage."
- **Sidebar:** ~280px wide, fixed to the right. Dark panel (`#161620`). Collapsible panels for Colors, Typography, Score Labels. Export button pinned at the bottom.
- **Footer:** Not part of the app layout. Sits below the viewport — scroll down to reach it. Content unchanged from current site.

No jQuery. No animate.css. No ionicons. Modern CSS (grid, custom properties, transitions) and vanilla JS modules.

---

## 2. The Review Card

The card's visual appearance stays the same (it's the exported PNG), but interactions change.

### Card layout (unchanged)
- Poster image on the left (scaled-down border treatment)
- Title, metadata, and review text on the right
- Score buttons across the bottom in a pill bar

### Inline editing (replaces modal)
- Click the title -> it becomes a `contenteditable` field with a subtle highlight border
- Click the metadata -> same
- Click the review text -> same, allows multi-line
- Press Enter (title/meta) or click away to commit. Escape to cancel.
- No modal. `modal.js` and modal HTML are removed entirely.
- Content saves to localStorage on each blur, using the same keys as today.

### Poster upload
- No image loaded: dashed border area with a subtle upload icon and "Click to add poster" text
- Image loaded: shows the image. Hover reveals a small overlay with swap/remove option.
- Paste-to-upload still works (clipboard handler preserved).
- Drag-and-drop onto the poster area added as a bonus.

### Score selection
- Click a score to select it. Selected score gets its color, unselected scores stay muted.
- "Loved It!" still fires confetti (keep party.js CDN).

---

## 3. The Sidebar

Modeled after Lightroom's right panel.

### Visual style
- Background: `#161620`
- Left border: `1px solid #333`
- Section headers: small, uppercase, muted text with a chevron to collapse/expand
- Accent color: `#c4f652` (existing green) for active states and highlights

### Panels (top to bottom)

**Colors**
- Background color picker (large swatch + hex input)
- Score color pickers in a row (4 small swatches: Bad, Okay, Good, Great)
- Reset button (small, top-right of panel header)

**Typography**
- Title / Metadata / Body size controls (stepper: minus button, number, plus button)
- Each row updates the card in real-time
- Reset button

**Score Labels**
- 4 text inputs, each with a colored dot indicator
- Edit the label text for each score tier
- Reset button

**Export** (always visible at bottom, not collapsible)
- "Save as PNG" button, full-width, green gradient
- Brief CSS pulse animation on export start

### State persistence
- All panel values save to localStorage on change, same keys as today
- Panel collapsed/expanded state saved to localStorage
- All panels start expanded on first visit

---

## 4. Top Bar

Thin, fixed bar across the top.

### Left side
- "Quick Reviews" in Noto Sans bold, ~20-22px
- Green gradient underline beneath it (smaller version of current)
- No letter-by-letter animation. Clean fade-in on load.

### Right side
- Theme dots in a row (10 colored circles)
- Clicking a dot applies the theme instantly via CSS custom properties (no page reload)

### iOS banner
- Removed. The iOS app is promoted in the footer via App Store badge.

---

## 5. Theme System

Replace the current repetitive jQuery theme handlers with a data-driven system.

### Theme data structure
```js
const themes = [
  { name: "Home", bg: "#2B384F", text: "#ffffff",
    scores: ["#E32401", "#FFF995", "#02C7FC", "#B1FC8C"], scoreText: "#000" },
  { name: "Ice", bg: "#F3F6FF", text: "#000000",
    scores: ["#FB8A99", "#F5F06C", "#ADBBFF", "#16D7A5"], scoreText: "#000" },
  { name: "Pink", bg: "#E70CDF", text: "#ffffff",
    scores: ["#ffffff", "#ffffff", "#ffffff", "#ffffff"],
    scoreTexts: ["#000", "#000", "#000", "#E70CDF"] },
  { name: "Blueberry", bg: "#13BDFF", text: "#000000",
    scores: ["#ffffff", "#ffffff", "#ffffff", "#ffffff"], scoreText: "#000" },
  { name: "Bee", bg: "#FEBF00", text: "#000000",
    scores: ["#000", "#000", "#000", "#000"], scoreText: "#fff" },
  { name: "Candy", bg: "#3B0C95", text: "#ffffff",
    scores: ["#ED2E6E", "#ED2E6E", "#ED2E6E", "#ED2E6E"], scoreText: "#fff" },
  { name: "Ocean", bg: "#1FCBE2", text: "#000000",
    scores: ["#000", "#000", "#000", "#000"], scoreText: "#fff" },
  { name: "Blood", bg: "#E5322F", text: "#ffffff",
    scores: ["#ECECEC", "#ECECEC", "#ECECEC", "#ECECEC"], scoreText: "#000" },
  { name: "Peach", bg: "#EE9882", text: "#000000",
    scores: ["#000", "#000", "#000", "#000"], scoreText: "#fff" },
  { name: "Forest", bg: "#38571A", text: "#ffffff",
    scores: ["#ffffff", "#ffffff", "#ffffff", "#ffffff"], scoreText: "#000" },
]
```

### How it works
- Clicking a theme dot reads the theme object
- Sets CSS custom properties on `:root` (`--card-bg`, `--card-text`, `--score-1`, etc.)
- Card and sidebar pickers update to reflect new values
- Saves to localStorage
- No page reload — instant transition via CSS `transition` on the card
- Poster border color derived from background (darkened automatically)

### Custom overrides
- Changing a color in the sidebar after selecting a theme overrides just that value
- Theme is the starting point, customization layers on top

---

## 6. Export

- Keep html2canvas.js for PNG rendering
- Download the PNG directly (remove share API / clipboard branching)
- Export button lives in sidebar, always visible
- Brief CSS pulse animation on export start

---

## 7. Square Layout

- `square.html` is rebuilt with the same new code/styles
- Linked from a subtle toggle in the top bar or a note in the sidebar

---

## 8. File Structure

```
index.html              — single HTML file
style.css               — all styles, CSS custom properties
js/
  app.js                — entry point, initializes everything
  themes.js             — theme data + apply function
  editor.js             — inline editing (contenteditable handling)
  poster.js             — image upload, paste, drag-drop
  export.js             — html2canvas PNG export
  sidebar.js            — panel collapse/expand, controls
  storage.js            — localStorage read/write helpers
```

### Dependencies kept
- html2canvas.js (export)
- party.js via CDN (confetti)
- Noto Sans + Oxygen fonts

### Dependencies removed
- jQuery
- animate.min.css
- ionicons
- tinycolor.js (replace pSBC with small color utility)
- modal.js (inline editing replaces modal)
- should-i-animate.js
- alert.js
- keyboard.js
- poster-placeholder.js
- screenshot.js

### Backward compatibility
- All existing localStorage keys preserved so returning users keep their settings

---

## 9. What's NOT Changing

- The review card's visual design (it's what gets exported)
- The 10 theme presets and their color values
- localStorage as the persistence layer
- The footer content
- PWA manifest
- Umami analytics
