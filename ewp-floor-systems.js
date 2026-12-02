// Keep the mobile quote action within reach after the hero action scrolls away.
const floorQuoteAction = document.querySelector('.ewp-hero .wp-button');
const floorQuoteBar = document.getElementById('mobile-quote-bar');
if (floorQuoteAction && floorQuoteBar && 'IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    floorQuoteBar.toggleAttribute('data-hero-visible', entry.isIntersecting);
  }, { rootMargin: '-72px 0px 0px 0px' }).observe(floorQuoteAction);
}
