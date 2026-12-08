# Terra Nova Components — Design System

The homepage (`index.html` + `style.css`) is the visual authority. This document records the reusable system extracted from it and the product-page patterns that extend it without changing the site's identity.

## Foundations

- Display/typeface: Montserrat, weights 500–800.
- Body/typeface: Plus Jakarta Sans, weights 400–700.
- Primary surface: `#111111`.
- Primary text: `#ffffff`.
- Action red: `rgb(134, 5, 5)` with darker/lighter hover variants already defined in component layers.
- Highlight/focus yellow: `rgb(254, 225, 53)`.
- Product blueprint blue is intentionally scoped to product pages.

## Global tokens

Tokens live at the top of `style.css`: semantic colors, content widths, gutters, spacing, radii, navigation shadow and standard transition. Use existing tokens before introducing a new value.

## Layout conventions

- `.site-container` — wide content container using the homepage's responsive gutter.
- `.site-container--narrow` — readable copy width.
- `.site-section` — shared vertical section rhythm.
- `.wp-wrap`, `.wp-section` — product-page compositions and their denser editorial rhythm.

## Shared components

- `.Nav`, `.desktop-nav-actions`, `.mobile-menu` — global navigation. Each page keeps the same static markup.
- `.desktop-quote-button`, `.footer-quote-button`, `.wp-button` — action variants.
- `.prod-box`, `.location-card`, `.footer-location` — content group patterns with existing page-specific treatment.
- `.wp-hero`, `.wp-section`, `.wp-close` — product-page sections.

## Interaction and accessibility

`scripts.js` owns mobile navigation, Escape-to-close, outside-click close, inert closed menus and current-page `aria-current`. Global focus-visible rings and text selection are defined in `style.css`. Page-specific scripts guard their DOM lookups so they can be loaded only on the pages that need them.

## Adding a page

1. Copy the current navigation markup from an existing root page and preserve its labels/destinations.
2. Link `style.css` first, then only the supplemental stylesheet needed by the page.
3. Load `scripts.js` once with `defer`.
4. Add page-specific JS only for behavior unique to the page, with a root-element guard.
5. Use `.site-container`, `.site-container--narrow`, `.site-section`, existing button classes and existing tokens before creating new classes.
6. Add the page to the validation pass in `ARCHITECTURE-AUDIT.md` and confirm links, focus, mobile behavior and console cleanliness.
