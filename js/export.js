// js/export.js — PNG export via html2canvas

import { commitEditing } from './editor.js';

export function initExport() {
  document.getElementById('export-btn')?.addEventListener('click', exportAsPNG);
}

export async function exportAsPNG() {
  commitEditing();

  const review = document.getElementById('review');
  const btn = document.getElementById('export-btn');

  btn?.classList.add('exporting');
  setTimeout(() => btn?.classList.remove('exporting'), 600);

  const editables = review.querySelectorAll('[contenteditable]');
  editables.forEach(el => el.removeAttribute('contenteditable'));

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
