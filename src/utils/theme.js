export const THEMES = [
  { id: 'obsidian', label: 'Obsidian Violet', swatch: '#8b5cf6' },
  { id: 'cyber', label: 'Cyber Cyan', swatch: '#06b6d4' },
  { id: 'emerald', label: 'Emerald Matrix', swatch: '#10b981' },
  { id: 'crimson', label: 'Crimson Noir', swatch: '#f43f5e' },
  { id: 'light', label: 'Daylight Slate', swatch: '#4f46e5' },
];

const STORAGE_KEY = 'ct-theme';

export function getStoredTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (THEMES.some((t) => t.id === saved)) return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'obsidian';
}

export function applyTheme(themeId) {
  const valid = THEMES.some((t) => t.id === themeId) ? themeId : 'obsidian';
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', valid);
  }
  try {
    localStorage.setItem(STORAGE_KEY, valid);
  } catch {
    // Ignore storage access errors
  }
  return valid;
}
