// ── SHARED THEME TOGGLE ──
(function () {
  const html = document.documentElement;

  // Apply saved preference immediately (before paint)
  if (localStorage.getItem('agrichain-theme') === 'dark') {
    html.setAttribute('data-theme', 'dark');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('themeToggle');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isDark = html.getAttribute('data-theme') === 'dark';
      if (isDark) {
        html.removeAttribute('data-theme');
        localStorage.setItem('agrichain-theme', 'light');
      } else {
        html.setAttribute('data-theme', 'dark');
        localStorage.setItem('agrichain-theme', 'dark');
      }
    });
  });
})();
