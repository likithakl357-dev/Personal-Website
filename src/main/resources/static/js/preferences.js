/* Early, dependency-free preference application; storage may be unavailable. */
(() => {
  try {
    const theme = localStorage.getItem('lc-theme');
    if (theme === 'dark' || theme === 'light') document.documentElement.dataset.theme = theme;
    if (localStorage.getItem('lc-motion') === 'reduced') document.documentElement.dataset.motion = 'reduced';
  } catch (_) {}
})();
