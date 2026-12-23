# Changelog

## 2.0.0 (2026-12-23)

### Breaking

- The mixins that 1.0 deprecated are gone: `background-size`, `background-opacity`, `border-radius`, `border-radius-separate`, `box-rgba`, `box-shadow`, `box-sizing`, `columns`, `flex`, `flip`, `opacity`, `resize`, `rotate`, `text-shadow`, `transform`, `transform-origin`, `transform-style`, `transition`, `keyframes`, `animation`. The README has the plain CSS for each

Everything else works as it did in 1.1.

## 1.1.0 (2026-12-23)

### New

- `scroll-fade` fades the edges of a scrolling element where there is more to see
- `accordion-transition` opens and closes a `<details>` element smoothly, whatever its height
- `line-clamp` cuts text after a number of lines

## 1.0.1 (2026-12-23)

### Fixed

- `scroll-reveal` no longer leaves printed pages empty
- `gradient-text` prints in the start color instead of disappearing
- Opacity accepts percentages: `glass($opacity: 60%)` used to become fully opaque
- `vivid-gradient` and `light-dark` keep their fallback in older browsers when a color is a CSS variable
- `0` works as a size in `wrapper`, `auto-grid`, `tap-target`, `fluid` and `$default-space`. Other plain numbers count as pixels, except in `fluid`
- `font-face` takes the format from the file extension, so a WOFF file is never announced as WOFF2
- `smooth-shadow`, `glass` and `background-opacity` keep the transparency a color already has
- Gradient directions can be quoted, and `transition(color, var(--duration), ease)` is one transition

### Changed

- A new design for the demo page, with one switch between CSS and Sass
- Tested with Dart Sass 1 and 2
- Bower is no longer supported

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
