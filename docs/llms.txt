# Sass CSS Mixins 1.0.1

> Sass mixins for fluid type, smooth shadows, vivid gradients, container queries, accessible motion and more. One file, no dependencies, plain CSS out.

This is the complete reference. It is generated from the library, so every signature and every output below is exact.

## Without Sass

Every example below shows the plain CSS it compiles to. If the project does not use Sass, copy that CSS, rename `.demo` and change the values. Do not add Sass to a project just for this.

## With Sass

Install with `npm install sass-css-mixins`, or copy `css3-mixins.scss` into the project. Load it once per Sass file that uses it:

```scss
@use 'pkg:sass-css-mixins' as *; // needs the Node package importer: sass --pkg-importer=node
@use 'path/to/css3-mixins' as *; // a copied file, or a load path
@use 'path/to/css3-mixins' as css3; // namespaced: @include css3.glass;
```

Use Dart Sass 1.33 or later (`pkg:` URLs need 1.71). Ruby Sass and LibSass do not work. Prefer `@use` over the deprecated `@import`. Indented `.sass` files can load the same file.

## Rules

- Include mixins inside a style rule. Exceptions: `keyframes` goes at the top level, and `font-face` goes inside `@font-face`.
- `keyframes`, `motion-safe` and `container-up` take a block of styles: `@include motion-safe { ... }`.
- Arguments are positional or named: `@include smooth-shadow($opacity: 0.4)`. Named arguments are safest for the long signatures.
- Do not add vendor prefixes or fallbacks by hand. The mixins include the ones that are still needed.
- Do not invent mixins. If it is not listed here, it does not exist; write plain CSS.
- Never use the mixins under "Deprecated" in new code. They print a warning and disappear in 2.0. Write the plain CSS shown there instead.
- Every color argument takes a Sass color or a CSS variable such as `var(--brand)`. With a variable, `glass` and `smooth-shadow` use `color-mix()`, which needs Chrome 111, Firefox 113 or Safari 16.2.
- `fluid` and `fluid-type` only accept px and rem. The output is in rem.
- `light-dark` needs `color-scheme: light dark` on `:root`. It also works for custom properties: `@include light-dark(--text, #000, #fff)`.
- `container-up` needs an ancestor with `query-container`. An element cannot query itself.
- `smooth-shadow`, `double-borders` and `triple-borders` all set `box-shadow`, so an element can only use one of them. `gradient-border` and `vivid-gradient` both set the background.

## Project defaults

Set these once, where the library is first loaded. Every mixin then uses them.

```scss
@use 'pkg:sass-css-mixins' as * with (
  $default-radius: 12px,
  $default-shadow-color: var(--shadow)
);
```

Sass only allows `with` on the first load. In a larger project, put it in one file that others load with `@forward`.

- `$default-radius: 5px`: Corner radius of gradient-border and border-radius
- `$default-space: 1rem`: Space used by auto-grid, wrapper and stack
- `$default-shadow-color: #000`: Color of smooth-shadow, a Sass color or a CSS variable
- `$default-shadow-opacity: 0.25`: Combined opacity of smooth-shadow
- `$default-start-color: #b81d55`: Start color of vivid-gradient, gradient-text and gradient-border
- `$default-end-color: #4361ee`: End color of vivid-gradient, gradient-text and gradient-border
- `$default-focus-color: currentColor`: Color of focus-ring
- `$default-duration: 0.2s`: Duration of popover-transition and transition
- `$silence-deprecations: false`: Set to true to hide the warnings from deprecated mixins

## Functions

### fluid

Fluid - a size that grows with the window, for any property

`@function fluid($min, $max, $from: 320px, $to: 1280px)`

- `$min` (Size): Size at $from and below, in px or rem
- `$max` (Size): Size at $to and above, in px or rem
- `$from` (Size): Window width where it starts to change
- `$to` (Size): Window width where it stops

```scss
.demo {
  padding: fluid(16px, 48px);
}
```

Compiles to:

```css
.demo {
  padding: clamp(1rem, 0.3333rem + 3.3333vw, 3rem);
}
```

## Fluid layout

### auto-grid

Auto Grid - equal columns that wrap when they would get narrower than $min

`@mixin auto-grid($min: 16rem, $gap: $default-space)`

- `$min` (Size): Smallest column width
- `$gap` (Size): Gap

Browsers: Chrome 79, Edge 79, Firefox 76, Safari 11.1 and later. Older browsers show a single column.

How it works: auto-fit creates as many columns as fit, and minmax() lets them share the leftover space. The inner min() stops a column from overflowing a container narrower than its minimum.

```scss
.demo {
  @include auto-grid(80px, 12px);
}
```

Compiles to:

```css
.demo {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(80px, 100%), 1fr));
  gap: 12px;
}
```

### wrapper

Wrapper - centered content with a maximum width and space at the sides

`@mixin wrapper($max: 75rem, $gutter: $default-space)`

- `$max` (Size): Maximum width
- `$gutter` (Size): Minimum space on each side

Browsers: Chrome 87, Edge 87, Firefox 75, Safari 14.1 and later. Older browsers use the full width.

How it works: min() picks the smaller of the maximum width and the available width minus the space at the sides, so you need no media query and no padding.

```scss
.demo {
  @include wrapper(200px, 16px);
}
```

Compiles to:

```css
.demo {
  width: min(200px, 100% - 2 * 16px);
  margin-inline: auto;
}
```

### stack

Stack - even vertical space between children, none before the first or after the last

`@mixin stack($space: $default-space)`

- `$space` (Size): Space

Browsers: Chrome 87, Edge 87, Firefox 66, Safari 14.1 and later. Older browsers keep their default margins.

How it works: The selector * + * matches every child that follows another child. That puts space between them and never before the first one.

```scss
.demo {
  @include stack(16px);
}
```

Compiles to:

```css
.demo > * {
  margin-block: 0;
}
.demo > * + * {
  margin-block-start: 16px;
}
```

### full-bleed

Full Bleed - stretches a child of a centered column to the edges of the window. Where scrollbars take up space, also set overflow-x: clip on the body.

`@mixin full-bleed`

Browsers: Chrome 87, Edge 87, Firefox 66, Safari 14.1 and later. Older browsers do not center the element.

How it works: Half the column minus half the window is the negative margin that reaches the edge. If scrollbars take up space, add overflow-x: clip to the body.

```scss
.demo {
  @include full-bleed;
}
```

Compiles to:

```css
.demo {
  width: 100vw;
  margin-inline: calc(50% - 50vw);
}
```

### fluid-type

Fluid Type - a font size that grows with the window

`@mixin fluid-type($min: 1rem, $max: 1.5rem, $from: 320px, $to: 1280px)`

- `$min` (Size): Smallest size, in px or rem
- `$max` (Size): Largest size, in px or rem
- `$from` (Size): Window width where it starts to grow
- `$to` (Size): Window width where it stops

Browsers: Chrome 79, Edge 79, Firefox 75, Safari 13.1 and later. Older browsers keep the inherited font size.

How it works: clamp() takes a minimum, a preferred size and a maximum. The preferred size mixes rem with vw, so the text still grows when someone zooms in or raises their font size.

```scss
.demo {
  @include fluid-type(24px, 64px);
}
```

Compiles to:

```css
.demo {
  font-size: clamp(1.5rem, 0.6667rem + 4.1667vw, 4rem);
}
```

## Color and light

### smooth-shadow

Smooth Shadow - several soft layers instead of one hard edged shadow

`@mixin smooth-shadow($distance: 32px, $opacity: $default-shadow-opacity, $color: $default-shadow-color, $layers: 5)`

- `$distance` (Size): How far the shadow falls
- `$opacity` (Number): Combined opacity of the layers, e.g. 0.25 or 25%
- `$color` (Color): Color
- `$layers` (Number): Number of layers

Browsers: All current browsers.

How it works: Each layer falls further and blurs more than the one before, following a curve. Together they fade out gradually instead of ending in a visible edge.

```scss
.demo {
  @include smooth-shadow(40px, 0.35, #16213a, 5);
}
```

Compiles to:

```css
.demo {
  box-shadow: 0 1.6px 3.2px rgba(22, 33, 58, 0.07), 0 6.4px 12.8px rgba(22, 33, 58, 0.07), 0 14.4px 28.8px rgba(22, 33, 58, 0.07), 0 25.6px 51.2px rgba(22, 33, 58, 0.07), 0 40px 80px rgba(22, 33, 58, 0.07);
}
```

### vivid-gradient

Vivid Gradient - blends through OKLCH, so the middle stays colorful instead of gray. Older browsers get a regular gradient.

`@mixin vivid-gradient($startColor: $default-start-color, $endColor: $default-end-color, $direction: to right)`

- `$startColor` (Color): Start Color, also the fallback background color
- `$endColor` (Color): End Color
- `$direction` (String): Direction or angle

Browsers: Chrome 111, Edge 111, Firefox 127, Safari 16.2 and later. Older browsers show a regular gradient.

How it works: Browsers blend through RGB by default, and opposite colors meet in gray. OKLCH blends around the color wheel instead. The first line is for browsers that do not know it.

```scss
.demo {
  @include vivid-gradient(#4361ee, #ffb703, 90deg);
}
```

Compiles to:

```css
.demo {
  background-color: #4361ee;
  background-image: linear-gradient(90deg, #4361ee, #ffb703);
  background-image: linear-gradient(90deg in oklch, #4361ee, #ffb703);
}
```

### gradient-text

Gradient Text - prints in the start color, since browsers leave out backgrounds on paper

`@mixin gradient-text($startColor: $default-start-color, $endColor: $default-end-color, $direction: to right)`

- `$startColor` (Color): Start Color
- `$endColor` (Color): End Color
- `$direction` (String): Direction or angle

Browsers: Chrome 120, Edge 120, Firefox 49, Safari 14 and later. Very old browsers may hide the text.

How it works: The gradient is a background, cut to the shape of the letters. The text itself is transparent so the background shows through.

```scss
.demo {
  @include gradient-text(#b81d55, #4361ee, 90deg);
}
```

Compiles to:

```css
.demo {
  background-image: linear-gradient(90deg, #b81d55, #4361ee);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
@media print {
  .demo {
    color: #b81d55;
  }
}
```

### gradient-border

Gradient Border - works with rounded corners, unlike border-image

`@mixin gradient-border($startColor: $default-start-color, $endColor: $default-end-color, $width: 2px, $radius: $default-radius, $background: #fff, $direction: to right)`

- `$startColor` (Color): Start Color
- `$endColor` (Color): End Color
- `$width` (Size): Border width
- `$radius` (Size): Radius
- `$background` (Color): Fill, must be opaque to hide the gradient behind it
- `$direction` (String): Direction or angle

Browsers: All current browsers.

How it works: Two backgrounds are stacked. The fill stops at the padding box, and the gradient runs underneath the transparent border.

```scss
.demo {
  @include gradient-border(#b81d55, #ffb703, 4px, 20px);
}
```

Compiles to:

```css
.demo {
  border: 4px solid transparent;
  border-radius: 20px;
  background: linear-gradient(#fff, #fff) padding-box, linear-gradient(to right, #b81d55, #ffb703) border-box;
}
```

### glass

Glass - blurs whatever is behind the element

`@mixin glass($color: #fff, $opacity: 0.6, $blur: 12px)`

- `$color` (Color): Tint
- `$opacity` (Number): Tint opacity such as 0.6 or 60%, keep it high enough for text to stay readable
- `$blur` (Size): Blur

Browsers: Chrome 76, Edge 79, Firefox 103, Safari 9 and later. Older browsers show the tint without the blur.

How it works: backdrop-filter blurs what is behind the element, not the element. Raising the saturation keeps colors from looking washed out. Safari needed the prefix until version 18.

```scss
.demo {
  @include glass(#ffffff, 0.55, 8px);
}
```

Compiles to:

```css
.demo {
  background-color: rgba(255, 255, 255, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.275);
  -webkit-backdrop-filter: blur(8px) saturate(1.5);
  backdrop-filter: blur(8px) saturate(1.5);
}
```

### light-dark

Light Dark - one color for light mode and one for dark. Needs color-scheme: light dark on the root element. Older browsers get the light color.

`@mixin light-dark($property, $light, $dark)`

- `$property` (String): Property, or a custom property such as --text
- `$light` (Color): Color in light mode
- `$dark` (Color): Color in dark mode

Browsers: Chrome 123, Edge 123, Firefox 120, Safari 17.5 and later. Older browsers always show the light color.

How it works: The browser picks the first color in light mode and the second in dark mode. The plain line above it is for older browsers.

```scss
.demo {
  @include light-dark(background-color, #fff, #16213a);
  @include light-dark(color, #16213a, #fff);
}
```

Compiles to:

```css
.demo {
  background-color: #fff;
  background-color: light-dark(#fff, #16213a);
  color: #16213a;
  color: light-dark(#16213a, #fff);
}
```

## Accessibility

### visually-hidden

Visually Hidden - out of sight but still read by screen readers

`@mixin visually-hidden($focusable: false)`

- `$focusable` (Boolean): Show it while it has focus, for skip links

Browsers: Chrome 23, Edge 79, Firefox 54, Safari 7 and later. Older browsers still hide it, down to one pixel.

How it works: display: none also hides text from screen readers. Shrinking it to one clipped pixel does not. nowrap keeps words from running together when read aloud.

```scss
.demo {
  @include visually-hidden;
}
```

Compiles to:

```css
.demo {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
```

### focus-ring

Focus Ring - an outline for keyboard users

`@mixin focus-ring($color: $default-focus-color, $width: 3px, $offset: 3px)`

- `$color` (Color): Color
- `$width` (Size): Width
- `$offset` (Size): Distance from the element

Browsers: Chrome 86, Edge 86, Firefox 4, Safari 15.4 and later. Older browsers show their own focus style.

How it works: :focus-visible matches when the browser thinks a ring is helpful, such as after pressing Tab, and not after a mouse click.

```scss
.demo {
  @include focus-ring(#4361ee, 4px, 4px);
}
```

Compiles to:

```css
.demo:focus-visible {
  outline: 4px solid #4361ee;
  outline-offset: 4px;
}
```

### tap-target

Tap Target - grows the clickable area of a small control without changing its looks. Uses ::after, so it does not work on inputs or with overflow: hidden.

`@mixin tap-target($size: 44px)`

- `$size` (Size): Smallest width and height of the clickable area

Browsers: Chrome 79, Edge 79, Firefox 75, Safari 11.1 and later. Older browsers keep the original clickable area.

How it works: An invisible ::after sits centered on the control. Clicks on it count as clicks on the control. max() keeps it from ever being smaller than the control.

```scss
.demo {
  @include tap-target(64px);
}
```

Compiles to:

```css
.demo {
  position: relative;
}
.demo::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: max(100%, 64px);
  height: max(100%, 64px);
  transform: translate(-50%, -50%);
}
```

### motion-safe

Motion Safe - styles for people who have not asked for reduced motion

`@mixin motion-safe` takes a block of styles.

Browsers: Chrome 74, Edge 79, Firefox 63, Safari 10.1 and later. Older browsers skip the styles, so nothing moves.

How it works: Motion can make people feel ill. Starting without it and adding it only when there is no preference for less is safer than switching it off later.

```scss
@keyframes turn {
  to { rotate: 1turn; }
}

.demo {
  @include motion-safe {
    animation: turn 4s linear infinite;
  }
}
```

Compiles to:

```css
@keyframes turn {
  to {
    rotate: 1turn;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .demo {
    animation: turn 4s linear infinite;
  }
}
```

## Modern CSS

### query-container

Query Container - lets descendants respond to this element's width

`@mixin query-container($name: null)`

- `$name` (String): Name, to target it from deeper down

Browsers: Chrome 105, Edge 105, Firefox 110, Safari 16 and later. Older browsers skip container styles.

See the example under `container-up`.

### container-up

Container Up - styles for when the nearest query container is at least $min wide

`@mixin container-up($min, $name: null)` takes a block of styles.

- `$min` (Size): Container width
- `$name` (String): Name of a specific container

Browsers: Chrome 105, Edge 105, Firefox 110, Safari 16 and later. Older browsers skip container styles.

How it works: A container query looks at the width of the nearest container instead of the window, so a card can adapt wherever you place it. An element cannot query itself.

```scss
.demo {
  @include query-container;
}

.demo-card {
  @include container-up(220px) {
    display: flex;
    gap: 16px;
  }
}
```

Compiles to:

```css
.demo {
  container-type: inline-size;
}

@container (min-width: 220px) {
  .demo-card {
    display: flex;
    gap: 16px;
  }
}
```

### scroll-reveal

Scroll Reveal - fades and slides an element in as it scrolls into view. The element is simply visible in browsers without scroll-driven animations, for people who prefer reduced motion and on paper.

`@mixin scroll-reveal($distance: 48px, $end: cover 30%)`

- `$distance` (Size): How far it slides up
- `$end` (String): Scroll position where it is fully visible

Browsers: Chrome 115, Edge 115, Firefox 159, Safari 26 and later. Other browsers simply show the element.

How it works: The animation is driven by the element's position on screen instead of by time. The @supports check leaves it visible in browsers without scroll-driven animations.

```scss
.demo {
  @include scroll-reveal(48px);
}
```

Compiles to:

```css
@media screen and (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .demo {
      --scroll-reveal-distance: 48px;
      animation: scroll-reveal linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 30%;
    }
  }
}
@keyframes scroll-reveal {
  from {
    opacity: 0;
    transform: translateY(var(--scroll-reveal-distance));
  }
}
```

### accordion-transition

Accordion Transition - opens and closes a details element smoothly, whatever its height. Older browsers open and close it without animation.

`@mixin accordion-transition($duration: $default-duration)`

- `$duration` (Time): Duration

Browsers: Chrome 131, Edge 131 and later. Not in Firefox or Safari yet. Other browsers open and close it without animation.

How it works: Browsers could not animate to height: auto until interpolate-size. ::details-content is the part that opens, and allow-discrete keeps it visible until the closing animation is done.

```scss
.demo {
  @include accordion-transition(0.3s);
}
```

Compiles to:

```css
.demo {
  interpolate-size: allow-keywords;
}
.demo::details-content {
  block-size: 0;
  overflow: clip;
}
@media (prefers-reduced-motion: no-preference) {
  .demo::details-content {
    transition: block-size 0.3s, content-visibility 0.3s;
    transition-behavior: allow-discrete;
  }
}
.demo[open]::details-content {
  block-size: auto;
}
```

### scroll-fade

Scroll Fade - fades the edges of a scrolling element where there is more to see. Nothing fades when everything fits, or in browsers without scroll-driven animations. Sets the animation property, so it cannot share an element with scroll-reveal.

`@mixin scroll-fade($size: 2rem, $axis: vertical)`

- `$size` (Size): Length of the fade
- `$axis` (String): vertical, or horizontal for a row that reads left to right

Browsers: Chrome 120, Edge 120, Firefox 159, Safari 26 and later. Other browsers show the edges without a fade.

How it works: A mask hides the edges. Two scroll-driven animations count the pixels above and below, and min() stops the fade from growing past its size. With nothing above, the top does not fade.

```scss
.demo {
  @include scroll-fade(64px);
  overflow: auto;
}
```

Compiles to:

```css
@media screen and (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: scroll()) {
    .demo {
      mask-image: linear-gradient(to bottom, transparent, #000 min(var(--scroll-fade-start), 64px), #000 calc(100% - min(var(--scroll-fade-end), 64px)), transparent);
      animation: scroll-fade-start linear both, scroll-fade-end linear both;
      animation-timeline: scroll(self y);
      animation-range: 0% 100000px, calc(100% - 100000px) 100%;
    }
  }
}
@property --scroll-fade-start {
  syntax: "<length>";
  inherits: false;
  initial-value: 0px;
}
@property --scroll-fade-end {
  syntax: "<length>";
  inherits: false;
  initial-value: 0px;
}
@keyframes scroll-fade-start {
  to {
    --scroll-fade-start: 100000px;
  }
}
@keyframes scroll-fade-end {
  from {
    --scroll-fade-end: 100000px;
  }
}
.demo {
  overflow: auto;
}
```

### popover-transition

Popover Transition - animates a popover or dialog both when it opens and when it closes. Older browsers show and hide it without animation.

`@mixin popover-transition($duration: $default-duration, $from: translateY(8px))`

- `$duration` (Time): Duration
- `$from` (List): Transform while closed

Browsers: Chrome 117, Edge 117, Firefox 129, Safari 17.5 and later. Older browsers open and close it without animation.

How it works: @starting-style says where the opening animation begins. allow-discrete keeps the element on screen until the closing one is done.

```scss
.demo {
  @include popover-transition(0.3s, translateY(24px));
}
```

Compiles to:

```css
.demo {
  opacity: 0;
  transform: translateY(24px);
}
@media (prefers-reduced-motion: no-preference) {
  .demo {
    transition: opacity 0.3s, transform 0.3s, overlay 0.3s, display 0.3s;
    transition-behavior: allow-discrete;
  }
}
.demo:is(:popover-open, [open]) {
  opacity: 1;
  transform: none;
}
@starting-style {
  .demo:is(:popover-open, [open]) {
    opacity: 0;
    transform: translateY(24px);
  }
}
```

## Backgrounds

### background-gradient

Background Gradient, top to bottom

`@mixin background-gradient($startColor: #3C3C3C, $endColor: #999999)`

- `$startColor` (Color): Start Color, also the fallback background color
- `$endColor` (Color): End Color

Browsers: All current browsers.

How it works: The background color shows while nothing else has been painted, and stands in if the gradient is not supported.

```scss
.demo {
  @include background-gradient(#ffb703, #b81d55);
}
```

Compiles to:

```css
.demo {
  background-color: #ffb703;
  background-image: linear-gradient(to bottom, #ffb703, #b81d55);
}
```

### background-horizontal

Background Horizontal, left to right

`@mixin background-horizontal($startColor: #3C3C3C, $endColor: #999999)`

- `$startColor` (Color): Start Color, also the fallback background color
- `$endColor` (Color): End Color

Browsers: All current browsers.

```scss
.demo {
  @include background-horizontal(#ffb703, #b81d55);
}
```

Compiles to:

```css
.demo {
  background-color: #ffb703;
  background-image: linear-gradient(to right, #ffb703, #b81d55);
}
```

### background-horizontal-inverse

Background Horizontal - inverse direction, right to left

`@mixin background-horizontal-inverse($startColor: #999999, $endColor: #3C3C3C)`

- `$startColor` (Color): Start Color, also the fallback background color
- `$endColor` (Color): End Color

Browsers: All current browsers.

```scss
.demo {
  @include background-horizontal-inverse(#ffb703, #b81d55);
}
```

Compiles to:

```css
.demo {
  background-color: #ffb703;
  background-image: linear-gradient(to left, #ffb703, #b81d55);
}
```

### background-radial

Background Radial

`@mixin background-radial($startColor: #FFFFFF, $startPos: 0%, $endColor: #000000, $endPos: 100%)`

- `$startColor` (Color): Start Color
- `$startPos` (Percentage): Start position
- `$endColor` (Color): End Color
- `$endPos` (Percentage): End position

Browsers: All current browsers.

How it works: The ellipse takes the proportions of the element. Move the two positions together for a harder edge.

```scss
.demo {
  @include background-radial(#ffb703, 10%, #b81d55, 90%);
}
```

Compiles to:

```css
.demo {
  background: radial-gradient(ellipse at center, #ffb703 10%, #b81d55 90%);
}
```

## Borders and shadows

### double-borders

Double Borders

`@mixin double-borders($colorOne: #3C3C3C, $colorTwo: #999999, $radius: 0)`

- `$colorOne` (Color): Color One
- `$colorTwo` (Color): Color Two
- `$radius` (Size): Radius

Browsers: All current browsers.

How it works: A shadow without blur and with one pixel of spread looks like a second border, and does not affect the layout.

```scss
.demo {
  @include double-borders(#b81d55, #ffb703, 12px);
}
```

Compiles to:

```css
.demo {
  border: 1px solid #b81d55;
  box-shadow: 0 0 0 1px #ffb703;
  border-radius: 12px;
}
```

### triple-borders

Triple Borders

`@mixin triple-borders($colorOne: #3C3C3C, $colorTwo: #999999, $colorThree: #000000, $radius: 0)`

- `$colorOne` (Color): Color One
- `$colorTwo` (Color): Color Two
- `$colorThree` (Color): Color Three
- `$radius` (Size): Radius

Browsers: All current browsers.

How it works: Shadows stack. The one listed first is on top, so the second ring has to spread one pixel further.

```scss
.demo {
  @include triple-borders(#b81d55, #ffb703, #16213a, 12px);
}
```

Compiles to:

```css
.demo {
  border: 1px solid #b81d55;
  box-shadow: 0 0 0 1px #ffb703, 0 0 0 2px #16213a;
  border-radius: 12px;
}
```

## Layout

### box

Box - a flex container. Accepts the 2009 flexbox keywords (horizontal, vertical, start, end, justify) as well as any modern flex-direction, justify-content or align-items value.

`@mixin box($orient: horizontal, $pack: center, $align: center)`

- `$orient` (String): Orientation
- `$pack` (String): Alignment along the main axis
- `$align` (String): Alignment along the cross axis

Browsers: All current browsers.

How it works: justify-content works along the direction of the row or column, and align-items across it.

```scss
.demo {
  @include box(horizontal, justify, center);
}
```

Compiles to:

```css
.demo {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
}
```

## Everything else

### line-clamp

Line Clamp - cuts text off after a number of lines and adds an ellipsis. Bottom padding shows part of the next line, so put padding on a parent.

`@mixin line-clamp($lines: 3)`

- `$lines` (Number): Number of lines

Browsers: Chrome 6, Edge 79, Firefox 68, Safari 5 and later. Older browsers show all the text.

How it works: These old -webkit- properties only work together, and every browser supports them, Firefox included. The full text stays available to screen readers.

```scss
.demo {
  @include line-clamp(3);
}
```

Compiles to:

```css
.demo {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
}
```

### font-face

Font Face - include it inside an @font-face rule

`@mixin font-face($fontFamily, $woff2FileSrc: null, $woffFileSrc: null, $ttfFileSrc: null, $display: swap)`

- `$fontFamily` (String): Font Family
- `$woff2FileSrc` (String): Woff2 File Source
- `$woffFileSrc` (String): Woff File Source
- `$ttfFileSrc` (String): Ttf File Source
- `$display` (String): font-display value

Browsers: All current browsers.

How it works: Browsers use the first format they know. swap shows text in a fallback font right away while the file loads.

```scss
@font-face {
  @include font-face('Bricolage', 'bricolage.woff2');
  font-weight: 200 800;
}
```

Compiles to:

```css
@font-face {
  font-family: "Bricolage";
  src: url("bricolage.woff2") format("woff2");
  font-display: swap;
  font-weight: 200 800;
}
```

### css3-prefix

Outputs a property with vendor prefixes, followed by the standard property. None of the other mixins need this; it is here for properties that still do.

`@mixin css3-prefix($property, $value, $prefixes: webkit)`

- `$property` (String): Property
- `$value` (*): Value
- `$prefixes` (List): Vendor prefixes to output

Browsers: All current browsers.

How it works: Safari needed the prefix for this property until version 27.3. The standard one goes last so that it wins.

```scss
.demo {
  @include css3-prefix('user-select', none);
}
```

Compiles to:

```css
.demo {
  -webkit-user-select: none;
  user-select: none;
}
```

## Deprecated

### background-size

Deprecated. Use plain CSS instead: `background-size: 100% auto;`

Background Size

`@mixin background-size($width: 100%, $height: $width)`

- `$width` (Size | String): Width, or a keyword such as cover
- `$height` (Size): Height, ignored when $width is a keyword

```scss
.demo {
  @include background-size(24px, 24px);
}
```

Compiles to:

```css
.demo {
  background-size: 24px 24px;
}
```

### background-opacity

Deprecated. Use plain CSS instead: `background: rgb(0 0 0 / 85%);`

Background Color Opacity

`@mixin background-opacity($color: #000, $opacity: 0.85)`

- `$color` (Color): Color
- `$opacity` (Number): Opacity

```scss
.demo {
  @include background-opacity(#16213a, 0.7);
}
```

Compiles to:

```css
.demo {
  background: rgba(22, 33, 58, 0.7);
}
```

### box-rgba

Deprecated. Use plain CSS instead: `background-color: rgb(60 3 12 / 23%);`

Box RGBA

`@mixin box-rgba($r: 60, $g: 3, $b: 12, $opacity: 0.23)`

- `$r` (Number): Red
- `$g` (Number): Green
- `$b` (Number): Blue
- `$opacity` (Number): Opacity

```scss
.demo {
  @include box-rgba(184, 29, 85, 0.7);
}
```

Compiles to:

```css
.demo {
  background-color: rgba(184, 29, 85, 0.7);
}
```

### border-radius

Deprecated. Use plain CSS instead: `border-radius: 5px;`

Border Radius

`@mixin border-radius($radius: $default-radius)`

- `$radius` (Size): Radius

```scss
.demo {
  @include border-radius(24px);
}
```

Compiles to:

```css
.demo {
  border-radius: 24px;
}
```

### border-radius-separate

Deprecated. Use plain CSS instead: `border-radius: 1px 2px 3px 4px; (top left, top right, bottom right, bottom left)`

Border Radius Separate

`@mixin border-radius-separate($topLeftRadius: 5px, $topRightRadius: 5px, $bottomLeftRadius: 5px, $bottomRightRadius: 5px)`

- `$topLeftRadius` (Size): Top Left
- `$topRightRadius` (Size): Top Right
- `$bottomLeftRadius` (Size): Bottom Left
- `$bottomRightRadius` (Size): Bottom Right

```scss
.demo {
  @include border-radius-separate(48px, 0px, 0px, 48px);
}
```

Compiles to:

```css
.demo {
  border-top-left-radius: 48px;
  border-top-right-radius: 0px;
  border-bottom-right-radius: 48px;
  border-bottom-left-radius: 0px;
}
```

### box-shadow

Deprecated. Use plain CSS instead: `box-shadow: 2px 2px 5px #000; or the smooth-shadow mixin`

Box Shadow

`@mixin box-shadow($x: 2px, $y: 2px, $blur: 5px, $color: rgba(0, 0, 0, 0.4), $inset: '')`

- `$x` (Size): X
- `$y` (Size): Y
- `$blur` (Size): Blur
- `$color` (Color): Color
- `$inset` (String): Pass inset for an inner shadow

```scss
.demo {
  @include box-shadow(0px, 12px, 24px, #8d97ad);
}
```

Compiles to:

```css
.demo {
  box-shadow: 0px 12px 24px #8d97ad;
}
```

### text-shadow

Deprecated. Use plain CSS instead: `text-shadow: 2px 2px 5px #000;`

Text Shadow

`@mixin text-shadow($x: 2px, $y: 2px, $blur: 5px, $color: rgba(0, 0, 0, 0.4))`

- `$x` (Size): X
- `$y` (Size): Y
- `$blur` (Size): Blur
- `$color` (Color): Color

```scss
.demo {
  @include text-shadow(3px, 3px, 0px, #ffb703);
}
```

Compiles to:

```css
.demo {
  text-shadow: 3px 3px 0px #ffb703;
}
```

### flex

Deprecated. Use plain CSS instead: `flex: 1;`

Flex - sizing of a flex item

`@mixin flex($value: 1)`

- `$value` (*): Any value of the flex property

```scss
.demo {
  @include flex(1);
}
```

Compiles to:

```css
.demo {
  flex: 1;
}
```

### columns

Deprecated. Use plain CSS instead: `columns: 3; column-gap: 10px;`

Columns

`@mixin columns($count: 3, $gap: 10px)`

- `$count` (Number): Count
- `$gap` (Size): Gap, unitless numbers are treated as px

```scss
.demo {
  @include columns(2, 24px);
}
```

Compiles to:

```css
.demo {
  column-count: 2;
  column-gap: 24px;
}
```

### box-sizing

Deprecated. Use plain CSS instead: `box-sizing: border-box;`

Box Sizing

`@mixin box-sizing($type: border-box)`

- `$type` (String): Type

```scss
.demo {
  @include box-sizing(border-box);
}
```

Compiles to:

```css
.demo {
  box-sizing: border-box;
}
```

### resize

Deprecated. Use plain CSS instead: `resize: both;`

Resize - only applies to elements whose overflow is not visible

`@mixin resize($direction: both)`

- `$direction` (String): Direction

```scss
.demo {
  @include resize(both);
}
```

Compiles to:

```css
.demo {
  resize: both;
}
```

### rotate

Deprecated. Use plain CSS instead: `rotate: 45deg;`

Rotate

`@mixin rotate($deg: 0)`

- `$deg` (Number): Angle, unitless numbers are treated as deg

```scss
.demo {
  @include rotate(12deg);
}
```

Compiles to:

```css
.demo {
  transform: rotate(12deg);
}
```

### flip

Deprecated. Use plain CSS instead: `scale: -1 1;`

Flip

`@mixin flip($scaleX: -1)`

- `$scaleX` (Number): ScaleX

```scss
.demo {
  @include flip;
}
```

Compiles to:

```css
.demo {
  transform: scaleX(-1);
}
```

### transform

Deprecated. Use plain CSS instead: `transform: scale(2);`

Transform

`@mixin transform($params)`

- `$params` (List): Params

```scss
.demo {
  @include transform(skewX(-12deg) scale(0.9));
}
```

Compiles to:

```css
.demo {
  transform: skewX(-12deg) scale(0.9);
}
```

### transform-origin

Deprecated. Use plain CSS instead: `transform-origin: left top;`

Transform-Origin

`@mixin transform-origin($params)`

- `$params` (List): Params

```scss
.demo {
  @include transform-origin(left bottom);
  @include rotate(-12);
}
```

Compiles to:

```css
.demo {
  transform-origin: left bottom;
  transform: rotate(-12deg);
}
```

### transform-style

Deprecated. Use plain CSS instead: `transform-style: preserve-3d;`

Transform-Style

`@mixin transform-style($style: preserve-3d)`

- `$style` (String): Style

```scss
.demo {
  @include transform-style(preserve-3d);
  @include transform(rotateX(-20deg) rotateY(35deg));
}
```

Compiles to:

```css
.demo {
  transform-style: preserve-3d;
  transform: rotateX(-20deg) rotateY(35deg);
}
```

### transition

Deprecated. Use plain CSS instead: `transition: color 0.2s;`

Transition

`@mixin transition($properties...)`

- `$properties` (ArgList): One or more transitions, or the parts of a single transition as separate arguments

```scss
.demo {
  @include transition(background-color 0.4s ease, transform 0.4s ease);
}
```

Compiles to:

```css
.demo {
  transition: background-color 0.4s ease, transform 0.4s ease;
}
```

### keyframes

Deprecated. Use plain CSS instead: `@keyframes name { ... }`

Keyframes

`@mixin keyframes($animation-name)` takes a block of styles.

- `$animation-name` (String): Animation name

See the example under `animation`.

### animation

Deprecated. Use plain CSS instead: `animation: name 1s;`

Animation

`@mixin animation($str)`

- `$str` (List): Any value of the animation property

```scss
@include keyframes(bob) {
  to { transform: translateY(-24px); }
}

.demo {
  @include animation(bob 0.8s ease-in-out infinite alternate);
}
```

Compiles to:

```css
@keyframes bob {
  to {
    transform: translateY(-24px);
  }
}
.demo {
  animation: bob 0.8s ease-in-out infinite alternate;
}
```

### opacity

Deprecated. Use plain CSS instead: `opacity: 0.5;`

Opacity

`@mixin opacity($opacity: 0.5)`

- `$opacity` (Number): Opacity

```scss
.demo {
  @include opacity(0.5);
}
```

Compiles to:

```css
.demo {
  opacity: 0.5;
}
```
