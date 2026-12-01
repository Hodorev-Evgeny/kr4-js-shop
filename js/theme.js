const THEME_KEY = 'shopproject.theme';
let theme = readStorage(THEME_KEY, 'light') === 'dark' ? 'dark' : 'light';

function applyTheme() {
    document.documentElement.dataset.theme = theme;
    const button = document.getElementById('theme-toggle');
    if (button) {
        button.textContent = theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';
        button.setAttribute('aria-pressed', String(theme === 'dark'));
    }
}

function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark';
    writeStorage(THEME_KEY, theme);
    applyTheme();
}
applyTheme();
