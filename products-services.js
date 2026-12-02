(() => {
  'use strict';
  // Keep the fixed mobile quote action out of the hero's own conversion area.
  const hero = document.querySelector('.ps-hero');
  if (hero && 'IntersectionObserver' in window) {
    document.body.dataset.heroVisible = 'true';
    new IntersectionObserver(([entry]) => {
      document.body.dataset.heroVisible = String(entry.isIntersecting);
    }).observe(hero);
  }
  const root = document.querySelector('.ps-assembly');
  if (!root || !Element.prototype.animate) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let animations = [];
  function assemble() {
    animations.forEach(a => a.cancel());
    animations = [];
    if (motion.matches) return;
    const pieces = [
      ['.ps-piece-floor', 'translateY(180px)', 0],
      ['.ps-piece-wall', 'translateX(700px)', 450],
      ['.ps-piece-roof', 'translateY(-270px)', 900]
    ];
    animations = pieces.map(([selector, transform, delay]) => root.querySelector(selector).animate(
      [{ transform }, { transform: 'translate(0, 0)' }],
      { duration: 1700, delay, fill: 'both', easing: 'cubic-bezier(.16, 1, .3, 1)' }
    ));
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) animations.forEach(a => a.finish());
  });
  motion.addEventListener('change', assemble);
  assemble();
})();
