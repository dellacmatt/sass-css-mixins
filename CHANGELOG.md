# Changelog

## 1.0.0 (2026-12-16)

The library is now called `sass-css-mixins`.

### New

- Layout: `auto-grid`, `wrapper`, `stack`, `full-bleed`
- Fluid sizing: `fluid-type` and the `fluid` function
- Color and light: `smooth-shadow`, `vivid-gradient`, `gradient-text`, `gradient-border`, `glass`, `light-dark`
- Accessibility: `visually-hidden`, `focus-ring`, `tap-target`, `motion-safe`
- Modern CSS: `query-container`, `container-up`, `scroll-reveal`, `popover-transition`
- Colors can be CSS variables
- Project defaults, set with `@use ... with (...)`
- A demo page with every recipe as plain CSS, live controls and an explanation
- A reference and a skill for AI agents

### Breaking

- Dart Sass 1.33 or later is required
- No more vendor prefixes or Internet Explorer filters, except where a current browser needs one
- `css3-mixins.sass` and `outline-radius` are removed
- `box` and `flex` use modern flexbox
- `font-face` takes family, WOFF2, WOFF, TTF and display
- `rotate` and `box-rgba` lost their Internet Explorer arguments
- `css3-prefix` only adds `-webkit-` unless told otherwise

### Deprecated

- Shorthands that are no shorter than plain CSS, such as `opacity` and `border-radius`. They still work, print a warning and will be removed in 2.0

### Fixed

- Standard gradient syntax, `rotate(45deg)`, the default `columns` gap and `transition(color, 0.5s, ease-in)`

## 0.2

The original `sass-css3-mixins`.
