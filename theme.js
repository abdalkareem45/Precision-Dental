const themeKey = 'precision-dental-theme';
const themeButtons = document.querySelectorAll('[data-theme-toggle]');
const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');

function applyTheme(theme) {
  const activeTheme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = activeTheme;
  if (colorSchemeMeta) colorSchemeMeta.content = activeTheme;

  for (const button of themeButtons) {
    const darkMode = activeTheme === 'dark';
    button.textContent = darkMode ? '☀' : '☾';
    button.setAttribute('aria-label', `Switch to ${darkMode ? 'light' : 'dark'} theme`);
    button.setAttribute('aria-pressed', String(darkMode));
  }
}

for (const button of themeButtons) {
  button.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    try {
      localStorage.setItem(themeKey, nextTheme);
    } catch (error) {
      console.warn('Theme preference could not be saved.', error);
    }
  });
}

window.addEventListener('storage', event => {
  if (event.key !== themeKey) return;
  applyTheme(event.newValue === 'dark' ? 'dark' : 'light');
});
