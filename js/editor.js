// js/editor.js — inline contenteditable editing

import { KEYS, get, set } from './storage.js';

const fieldMap = {
  title: { el: null, key: KEYS.TITLE, default: 'The Title Goes Here' },
  meta:  { el: null, key: KEYS.META, default: '2024 - Director Name' },
  review: { el: null, key: KEYS.REVIEW, default: 'This is the review text. It can be as long as you want it to be. You can also use line breaks to make it look nice.' },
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
    field.el.addEventListener('click', (e) => {
      e.stopPropagation();
      startEditing(name);
    });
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
  if (e.key === 'Enter' && activeField !== 'review') {
    e.preventDefault();
    commitEditing();
  }
}

export function commitEditing() {
  if (!activeField) return;
  const field = fieldMap[activeField];
  let content = field.el.innerHTML;
  set(field.key, content);
  field.el.contentEditable = 'false';
  field.el.removeEventListener('keydown', handleFieldKeydown);
  activeField = null;
}

function cancelEditing() {
  if (!activeField) return;
  const field = fieldMap[activeField];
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
