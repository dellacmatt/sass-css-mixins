# Sass CSS Mixins

Sass mixins for the CSS that is hard to remember: fluid type, smooth shadows, vivid gradients, container queries, accessible motion and more. One file, no dependencies, plain CSS out.

No Sass? **[The demo page](https://dellacmatt.github.io/sass-css-mixins/)** has every one as plain CSS to copy, with sliders, browser support and an explanation of how it works.

Formerly `sass-css3-mixins`. Upgrading? See what changed [in 2.0](#upgrading-from-1x) and [in 1.0](#upgrading-from-0x).

## Install

```sh
npm install sass-css-mixins
```

Or copy [css3-mixins.scss](css3-mixins.scss) into your project.

## Use

```scss
@use 'pkg:sass-css-mixins' as *; // or the path to css3-mixins.scss

.button {
  padding: fluid(12px, 20px);
  @include fluid-type(16px, 20px);
  @include vivid-gradient(#4361ee, #ffb703);
  @include smooth-shadow(16px);
  @include focus-ring;
}
```

The file needs Dart Sass 1.33 or later. `pkg:` URLs need 1.71 or later with the [Node package importer](https://sass-lang.com/documentation/at-rules/use/#node-js-package-importer) turned on: `sass --pkg-importer=node`.

### Project defaults

Set your own look once, where you first load the library:

```scss
@use 'pkg:sass-css-mixins' as * with (
  $default-radius: 12px,
  $default-shadow-color: var(--shadow)
);
```

| Setting | Default |
| --- | --- |
| `$default-radius` | `5px` |
| `$default-space` | `1rem` |
| `$default-shadow-color` | `#000` |
| `$default-shadow-opacity` | `0.25` |
| `$default-start-color` | `#b81d55` |
| `$default-end-color` | `#4361ee` |
| `$default-focus-color` | `currentColor` |
| `$default-duration` | `0.2s` |
| `$silence-deprecations` | `false` |

Sass only allows `with` the first time a file is loaded. In a larger project, put it in one file that the others load with `@forward`.

Any color can be a CSS variable. `glass` and `smooth-shadow` then use `color-mix()`, which needs Chrome 111, Firefox 113 or Safari 16.2.

## Use it with AI agents

Give your coding agent the skill:

```sh
npx skills add dellacmatt/sass-css-mixins
```

Or point it at [llms.txt](https://dellacmatt.github.io/sass-css-mixins/llms.txt), which also ships in the package as `docs/llms.txt`. It has every mixin with its arguments, browser support, an example and the exact CSS it compiles to. It is generated from the library and checked by the tests, so it stays correct.

## Mixins

### Modern CSS

| Mixin | Arguments and defaults |
| --- | --- |
| `auto-grid` | Smallest column: `16rem`, gap: `$default-space` |
| `wrapper` | Maximum width: `75rem`, side space: `$default-space` |
| `stack` | Space: `$default-space` |
| `full-bleed` | None |
| `fluid-type` | Smallest: `1rem`, largest: `1.5rem`, from window width: `320px`, to: `1280px` |
| `smooth-shadow` | Distance: `32px`, opacity: `$default-shadow-opacity`, color: `$default-shadow-color`, layers: `5` |
| `vivid-gradient` | Start color: `$default-start-color`, end color: `$default-end-color`, direction: `to right` |
| `gradient-text` | Start color: `$default-start-color`, end color: `$default-end-color`, direction: `to right` |
| `gradient-border` | Start color: `$default-start-color`, end color: `$default-end-color`, width: `2px`, radius: `$default-radius`, background: `#fff`, direction: `to right` |
| `glass` | Color: `#fff`, opacity: `0.6`, blur: `12px` |
| `light-dark` | Property or custom property, light color, dark color. Needs `color-scheme: light dark` on `:root` |
| `visually-hidden` | Show on focus: `false` |
| `focus-ring` | Color: `$default-focus-color`, width: `3px`, offset: `3px` |
| `tap-target` | Size: `44px` |
| `motion-safe` | Takes a block of styles |
| `query-container` | Name: none |
| `container-up` | Minimum width, name: none. Takes a block of styles |
| `scroll-reveal` | Distance: `48px`, end: `cover 30%` |
| `accordion-transition` | Duration: `$default-duration`. Use it on `<details>` |
| `scroll-fade` | Size: `2rem`, axis: `vertical` or `horizontal` |
| `line-clamp` | Lines: `3` |
| `popover-transition` | Duration: `$default-duration`, transform while closed: `translateY(8px)` |

The `fluid` function gives you the same scaling as `fluid-type` for any property: `padding: fluid(16px, 48px)`.

### Classics

| Mixin | Arguments and defaults |
| --- | --- |
| `background-gradient` | Start color: `#3C3C3C`, end color: `#999999` |
| `background-horizontal` | Start color: `#3C3C3C`, end color: `#999999` |
| `background-horizontal-inverse` | Start color: `#999999`, end color: `#3C3C3C` |
| `background-radial` | Start color: `#FFFFFF`, start position: `0%`, end color: `#000000`, end position: `100%` |
| `box` | Orientation: `horizontal`, pack: `center`, align: `center` |
| `css3-prefix` | Property, value, prefixes: `webkit` |
| `double-borders` | Color one: `#3C3C3C`, color two: `#999999`, radius: `0` |
| `font-face` | Family, WOFF2 file, WOFF file, TTF file, display: `swap`. Use it inside `@font-face` |
| `triple-borders` | Color one: `#3C3C3C`, color two: `#999999`, color three: `#000000`, radius: `0` |

## Upgrading from 1.x

Version 2.0 removes the mixins that 1.0 deprecated, because plain CSS is just as short. Everything else works unchanged. If your project compiles without deprecation warnings from this library, there is nothing to do. Did you set `$silence-deprecations`? Turn it off in 1.x first to see what you still use.

| Removed | Use instead |
| --- | --- |
| `@include background-size` | `background-size: 100% auto;` |
| `@include background-opacity` | `background: rgb(0 0 0 / 85%);` |
| `@include border-radius` | `border-radius: 5px;` |
| `@include border-radius-separate` | `border-radius: 1px 2px 3px 4px;` in the order top left, top right, bottom right, bottom left |
| `@include box-rgba` | `background-color: rgb(60 3 12 / 23%);` |
| `@include box-shadow` | `box-shadow: 2px 2px 5px #000;` or the `smooth-shadow` mixin |
| `@include box-sizing` | `box-sizing: border-box;` |
| `@include columns` | `columns: 3; column-gap: 10px;` |
| `@include flex` | `flex: 1;` |
| `@include flip` | `transform: scaleX(-1);` |
| `@include opacity` | `opacity: 0.5;` |
| `@include resize` | `resize: both;` |
| `@include rotate` | `transform: rotate(45deg);` |
| `@include text-shadow` | `text-shadow: 2px 2px 5px #000;` |
| `@include transform` | `transform: scale(2);` |
| `@include transform-origin` | `transform-origin: left top;` |
| `@include transform-style` | `transform-style: preserve-3d;` |
| `@include transition` | `transition: color 0.2s;` |
| `@include keyframes` | `@keyframes name { ... }` |
| `@include animation` | `animation: name 1s;` |

## Upgrading from 0.x

Replace the [mixins removed in 2.0](#upgrading-from-1x) first. Most other calls work unchanged and compile to far less CSS. Check these:

- **Vendor prefixes and Internet Explorer filters are gone.** If you support very old browsers, run [Autoprefixer](https://github.com/postcss/autoprefixer) or stay on 0.x.
- **Dart Sass is required.** Ruby Sass and LibSass no longer work.
- **`css3-mixins.sass` is removed.** Indented Sass files can load `css3-mixins.scss` directly.
- **`box` uses modern flexbox.** The old keywords still work.
- **`font-face` has new arguments.** They are family, WOFF2, WOFF, TTF and display. EOT and SVG fonts are dropped.
- **`outline-radius` is removed.** Outlines follow `border-radius` in current browsers.
- **`css3-prefix` only adds `-webkit-` by default.** Pass a list for others: `css3-prefix('appearance', none, (webkit, moz))`.

## Develop

```sh
npm install
npm test
npm run test:browsers # Chrome, Firefox and Safari; first run: npx playwright install
npm run build # rebuilds the demo page and the agent reference
```

See [AGENTS.md](AGENTS.md) for how the repository works and how to release, and [CHANGELOG.md](CHANGELOG.md) for what changed.

## License

[MIT](LICENSE). Created by [Matt Dellac](https://dellac.io).

The demo page uses [Bricolage Grotesque](docs/bricolage-LICENSE.txt), under the SIL Open Font License.
