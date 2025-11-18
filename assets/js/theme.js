// theme.js - light/dark mode toggle persisted in localStorage
const THEME_KEY = 'app_theme';
const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

export function getTheme() {
  return localStorage.getItem(THEME_KEY) || (prefersDark ? 'dark' : 'light');
}

export function setTheme(theme) {
  const t = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem(THEME_KEY, t);
  updateToggleLabel(t);
}

export function toggleTheme() {
  const current = getTheme();
  setTheme(current === 'light' ? 'dark' : 'light');
}

function updateToggleLabel(theme) {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  btn.textContent = theme === 'light' ? 'Dark Mode' : 'Light Mode';
}

function initTheme() {
  setTheme(getTheme());
  const btn = document.getElementById('themeToggle');
  if (btn) btn.addEventListener('click', toggleTheme);
}

document.addEventListener('DOMContentLoaded', initTheme);
