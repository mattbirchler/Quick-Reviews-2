// js/poster.js — poster image upload, paste, drag-drop

import { KEYS, get, set, remove } from './storage.js';

const MAX_IMAGE_SIZE = 4 * 1024 * 1024;
let posterEl, uploaderEl, placeholderEl, overlayEl;

export function initPoster() {
  posterEl = document.getElementById('poster');
  uploaderEl = document.getElementById('image-uploader');
  placeholderEl = document.getElementById('poster-placeholder');
  overlayEl = document.getElementById('poster-overlay');

  const saved = get(KEYS.POSTER);
  if (saved) {
    showImage(saved);
  } else {
    showPlaceholder();
  }

  uploaderEl.addEventListener('change', handleFileSelect);
  document.addEventListener('paste', handlePaste);

  posterEl.addEventListener('dragover', (e) => {
    e.preventDefault();
    posterEl.classList.add('drag-over');
  });
  posterEl.addEventListener('dragleave', () => {
    posterEl.classList.remove('drag-over');
  });
  posterEl.addEventListener('drop', handleDrop);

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
  if (file && file.type.match('image.*')) processFile(file);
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
  if (file && file.type.match('image.*')) processFile(file);
}

function processFile(file) {
  if (file.size > MAX_IMAGE_SIZE) compressAndShow(file);
  else readAndShow(file);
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
      if (width > height && width > maxDim) { height = (height * maxDim) / width; width = maxDim; }
      else if (height > maxDim) { width = (width * maxDim) / height; height = maxDim; }
      canvas.width = width; canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      const compressed = `url(${canvas.toDataURL('image/jpeg', 0.7)})`;
      try { set(KEYS.POSTER, compressed); showImage(compressed); }
      catch (err) { showToast('Image too large to save locally'); }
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
  // Update background
  const bgEl = document.getElementById('background_image');
  if (bgEl) bgEl.style.backgroundImage = imageUrl;
}

function showPlaceholder() {
  posterEl.style.backgroundImage = 'none';
  if (placeholderEl) placeholderEl.style.display = '';
  if (overlayEl) overlayEl.style.display = 'none';
}

function removePoster() {
  remove(KEYS.POSTER);
  showPlaceholder();
  document.getElementById('background_image').style.backgroundImage = 'none';
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}
