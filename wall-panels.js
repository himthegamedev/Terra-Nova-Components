// Extend the shared navigation's keyboard and closed-menu behavior on this page.
(() => {
  'use strict';
  const toggle = document.getElementById('hamburger-button');
  const menu = document.getElementById('mobile-menu');
  if (!toggle || !menu) return;
  toggle.setAttribute('aria-controls', menu.id);
  function syncMenu() {
    menu.inert = !menu.classList.contains('open');
  }
  function closeMenu(returnFocus = false) {
    menu.classList.remove('open');
    toggle.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation menu');
    syncMenu();
    if (returnFocus) toggle.focus();
  }
  new MutationObserver(syncMenu).observe(menu, { attributes: true, attributeFilter: ['class'] });
  syncMenu();
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) closeMenu(true);
  });
  window.matchMedia('(min-width: 1051px)').addEventListener('change', event => {
    if (event.matches) closeMenu();
  });
})();
