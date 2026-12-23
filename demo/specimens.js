// Every example on the demo page. `scss` is both what the page shows and what
// styles the specimen, so the two cannot drift apart. `.demo` is replaced by a
// class unique to the specimen. `note` says what it is for and `how` explains
// the CSS. `html` defaults to a single .demo tile.
//
// Specimens with `controls` can be adjusted on the page. They list the mixin's
// arguments in order, with their starting values, and `scss` follows from them.
// Each one needs a matching entry in `outputs` in client.js.

const { write } = require('./client');

const range = (arg, value, min, max, unit = 'px', step = 1) => ({ arg, type: 'range', value, min, max, unit, step });
const alpha = (arg, value) => range(arg, value, 0, 1, '', 0.05);
const color = (arg, value) => ({ arg, type: 'color', value, unit: '' });
const select = (arg, value, options) => ({ arg, type: 'select', value, options, unit: '' });

const tile = (text = '') => `<div class="demo tile">${text}</div>`;

const { parse } = require('./reference');

const groups = [
  {
    title: 'Fluid layout',
    items: [
      { names: ['auto-grid'], note: 'As many equal columns as fit. Drag the corner to make it narrower.', how: "auto-fit creates as many columns as fit, and minmax() lets them share the leftover space. The inner min() stops a column from overflowing a container narrower than its minimum.", controls: [range('min', 80, 40, 160), range('gap', 12, 0, 32)], html: `<div class="resizer"><div class="demo">${'<i class="chip fill"></i>'.repeat(6)}</div></div>` },
      { names: ['wrapper'], note: 'Centered content with a maximum width that never touches the sides.', how: "min() picks the smaller of the maximum width and the available width minus the space at the sides, so you need no media query and no padding.", controls: [range('max', 200, 80, 320), range('gutter', 16, 0, 64)], html: '<div class="frame flush"><div class="demo chip wide"></div></div>' },
      { names: ['stack'], note: 'Even space between children, with none left over at the ends.', how: "The selector * + * matches every child that follows another child. That puts space between them and never before the first one.", controls: [range('space', 16, 0, 40)], html: '<div class="demo frame"><p class="strip"></p><p class="strip"></p><p class="strip"></p></div>' },
      { names: ['full-bleed'], note: 'Lets one element break out of a centered column. Here the box clips it.', how: "Half the column minus half the window is the negative margin that reaches the edge. If scrollbars take up space, add overflow-x: clip to the body.", scss: '.demo {\n  @include full-bleed;\n}', html: '<div class="column"><p class="strip"></p><p class="demo strip accent"></p><p class="strip"></p></div>' },
      { names: ['fluid-type'], note: 'Grows smoothly with the window, no breakpoints. Resize the window to see it.', how: "clamp() takes a minimum, a preferred size and a maximum. The preferred size mixes rem with vw, so the text still grows when someone zooms in or raises their font size.", controls: [range('min', 24, 12, 48), range('max', 64, 24, 96)], html: '<div class="demo big-text">Fluid</div>' },
    ],
  },
  {
    title: 'Color and light',
    items: [
      { names: ['smooth-shadow'], note: 'Layers of soft shadow, the way light really falls off.', how: "Each layer falls further and blurs more than the one before, following a curve. Together they fade out gradually instead of ending in a visible edge.", controls: [range('distance', 40, 0, 80), alpha('opacity', 0.35), color('color', '#16213a'), range('layers', 5, 1, 8, '')], html: '<div class="demo tile plain"></div>' },
      { names: ['vivid-gradient'], note: 'The plain gradient goes gray in the middle. This one does not.', how: "Browsers blend through RGB by default, and opposite colors meet in gray. OKLCH blends around the color wheel instead. The first line is for browsers that do not know it.", controls: [color('startColor', '#4361ee'), color('endColor', '#ffb703'), range('direction', 90, 0, 360, 'deg')], html: '<div class="pair"><div class="tile muddy">Plain</div><div class="demo tile">Vivid</div></div>' },
      { names: ['gradient-text'], note: 'Text filled with a gradient.', how: "The gradient is a background, cut to the shape of the letters. The text itself is transparent so the background shows through.", controls: [color('startColor', '#b81d55'), color('endColor', '#4361ee'), range('direction', 90, 0, 360, 'deg')], html: '<div class="demo big-text">Colorful</div>' },
      { names: ['gradient-border'], note: 'A gradient border that keeps its rounded corners.', how: "Two backgrounds are stacked. The fill stops at the padding box, and the gradient runs underneath the transparent border.", controls: [color('startColor', '#b81d55'), color('endColor', '#ffb703'), range('width', 4, 1, 12), range('radius', 20, 0, 48)], html: '<div class="demo tile"></div>' },
      { names: ['glass'], note: 'Frosted glass over whatever is behind it.', how: "backdrop-filter blurs what is behind the element, not the element. Raising the saturation keeps colors from looking washed out. Safari needed the prefix until version 18.", controls: [color('color', '#ffffff'), alpha('opacity', 0.55), range('blur', 8, 0, 24)], html: '<div class="demo tile dark-text">Glass</div>', striped: true },
      { names: ['light-dark'], note: 'One line for both color schemes. Set color-scheme: light dark on the root element.', how: "The browser picks the first color in light mode and the second in dark mode. The plain line above it is for older browsers.", scss: '.demo {\n  @include light-dark(background-color, #fff, #16213a);\n  @include light-dark(color, #16213a, #fff);\n}', html: '<div class="pair"><div class="demo tile" style="color-scheme: light">Light</div><div class="demo tile" style="color-scheme: dark">Dark</div></div>' },
    ],
  },
  {
    title: 'Accessibility',
    items: [
      { names: ['visually-hidden'], note: 'Screen readers hear "Close menu". Everyone else sees the cross.', how: "display: none also hides text from screen readers. Shrinking it to one clipped pixel does not. nowrap keeps words from running together when read aloud.", scss: '.demo {\n  @include visually-hidden;\n}', html: '<button type="button" class="push">&#x2715;<span class="demo">Close menu</span></button>' },
      { names: ['focus-ring'], note: 'Press Tab to reach the button. Clicking it shows no ring.', how: ":focus-visible matches when the browser thinks a ring is helpful, such as after pressing Tab, and not after a mouse click.", scss: '.demo {\n  @include focus-ring(#4361ee, 4px, 4px);\n}', html: '<button type="button" class="demo push">Tab to me</button>' },
      { names: ['tap-target'], note: 'A small control with a finger sized clickable area, outlined here.', how: "An invisible ::after sits centered on the control. Clicks on it count as clicks on the control. max() keeps it from ever being smaller than the control.", scss: '.demo {\n  @include tap-target(64px);\n}', html: '<button type="button" class="demo small-control" aria-label="Example"></button>' },
      { names: ['motion-safe'], note: 'Only moves for people who have not asked for reduced motion.', how: "Motion can make people feel ill. Starting without it and adding it only when there is no preference for less is safer than switching it off later.", scss: '@keyframes turn {\n  to { rotate: 1turn; }\n}\n\n.demo {\n  @include motion-safe {\n    animation: turn 4s linear infinite;\n  }\n}' },
    ],
  },
  {
    title: 'Modern CSS',
    items: [
      { names: ['query-container', 'container-up'], note: 'The card reacts to its own width, not the window. Drag the corner.', how: "A container query looks at the width of the nearest container instead of the window, so a card can adapt wherever you place it. An element cannot query itself.", scss: '.demo {\n  @include query-container;\n}\n\n.demo-card {\n  @include container-up(220px) {\n    display: flex;\n    gap: 16px;\n  }\n}', html: '<div class="resizer"><div class="demo"><div class="demo-card"><i class="chip wide thumb"></i><p class="copy">Side by side when there is room, stacked when there is not.</p></div></div></div>' },
      { names: ['scroll-reveal'], note: 'Scroll inside the box. No JavaScript involved.', how: "The animation is driven by the element's position on screen instead of by time. The @supports check leaves it visible in browsers without scroll-driven animations.", scss: '.demo {\n  @include scroll-reveal(48px);\n}', html: `<div class="scrollbox" tabindex="0" role="group" aria-label="Scrolling example"><p>Scroll down</p>${'<div class="demo tile"></div>'.repeat(4)}</div>` },
      { names: ['accordion-transition'], note: 'Opens to its full height smoothly, without measuring it.', how: "Browsers could not animate to height: auto until interpolate-size. ::details-content is the part that opens, and allow-discrete keeps it visible until the closing animation is done.", scss: '.demo {\n  @include accordion-transition(0.3s);\n}', html: '<div class="faq"><details class="demo" open><summary>Can I change it later?</summary><p>Yes. Whatever you put in here sets the height.</p></details><details class="demo"><summary>Does it need JavaScript?</summary><p>No. This is a plain details element, so it also works with a keyboard and can be found with search in many browsers.</p></details></div>' },
      { names: ['scroll-fade'], note: 'Shows that there is more to scroll to. Scroll the list to its end.', how: "A mask hides the edges. Two scroll-driven animations count the pixels above and below, and min() stops the fade from growing past its size. With nothing above, the top does not fade.", scss: '.demo {\n  @include scroll-fade(64px);\n  overflow: auto;\n}', html: `<div class="frame"><div class="demo list" tabindex="0" role="group" aria-label="List of cities">${['Amsterdam', 'Barcelona', 'Copenhagen', 'Dublin', 'Edinburgh', 'Florence', 'Geneva', 'Helsinki', 'Istanbul', 'Lisbon'].map((city) => `<p>${city}</p>`).join('')}</div></div>` },
      { names: ['popover-transition'], note: 'Animates on the way in and on the way out.', how: "@starting-style says where the opening animation begins. allow-discrete keeps the element on screen until the closing one is done.", scss: '.demo {\n  @include popover-transition(0.3s, translateY(24px));\n}', html: '<button type="button" class="push" popovertarget="example-popover">Open popover</button><div popover id="example-popover" class="demo pop">Click anywhere else to close me.</div>' },
    ],
  },
  {
    title: 'Backgrounds',
    items: [
      { names: ['background-gradient'], note: 'Top to bottom. The start color doubles as the fallback.', how: "The background color shows while nothing else has been painted, and stands in if the gradient is not supported.", controls: [color('startColor', '#ffb703'), color('endColor', '#b81d55')] },
      { names: ['background-horizontal'], note: 'Left to right.', controls: [color('startColor', '#ffb703'), color('endColor', '#b81d55')] },
      { names: ['background-horizontal-inverse'], note: 'Right to left.', controls: [color('startColor', '#ffb703'), color('endColor', '#b81d55')] },
      { names: ['background-radial'], note: 'Center outwards, with a position for each color.', how: "The ellipse takes the proportions of the element. Move the two positions together for a harder edge.", controls: [color('startColor', '#ffb703'), range('startPos', 10, 0, 100, '%'), color('endColor', '#b81d55'), range('endPos', 90, 0, 100, '%')] },
      { names: ['background-size'], note: 'Takes a width and height, or a keyword such as cover.', controls: [range('width', 24, 8, 80), range('height', 24, 8, 80)], html: '<div class="demo tile dotted"></div>' },
      { names: ['background-opacity'], note: 'A see-through background that leaves the text solid.', controls: [color('color', '#16213a'), alpha('opacity', 0.7)], html: tile('Solid text'), striped: true },
      { names: ['box-rgba'], note: 'The same idea from separate red, green and blue values.', scss: '.demo {\n  @include box-rgba(184, 29, 85, 0.7);\n}', html: tile('Solid text'), striped: true },
    ],
  },
  {
    title: 'Borders and shadows',
    items: [
      { names: ['border-radius'], note: 'One radius for all four corners.', controls: [range('radius', 24, 0, 56)] },
      { names: ['border-radius-separate'], note: 'Top left, top right, bottom left, bottom right.', controls: [range('topLeftRadius', 48, 0, 56), range('topRightRadius', 0, 0, 56), range('bottomLeftRadius', 0, 0, 56), range('bottomRightRadius', 48, 0, 56)] },
      { names: ['double-borders'], note: 'A border with a second ring around it.', how: "A shadow without blur and with one pixel of spread looks like a second border, and does not affect the layout.", controls: [color('colorOne', '#b81d55'), color('colorTwo', '#ffb703'), range('radius', 12, 0, 48)], html: '<div class="demo tile plain"></div>' },
      { names: ['triple-borders'], note: 'And a third.', how: "Shadows stack. The one listed first is on top, so the second ring has to spread one pixel further.", controls: [color('colorOne', '#b81d55'), color('colorTwo', '#ffb703'), color('colorThree', '#16213a'), range('radius', 12, 0, 48)], html: '<div class="demo tile plain"></div>' },
      { names: ['box-shadow'], note: 'Pass inset as the last argument for an inner shadow.', controls: [range('x', 0, -40, 40), range('y', 12, -40, 40), range('blur', 24, 0, 60), color('color', '#8d97ad')], html: '<div class="demo tile plain"></div>' },
      { names: ['text-shadow'], note: 'Same arguments, for text.', controls: [range('x', 3, -12, 12), range('y', 3, -12, 12), range('blur', 0, 0, 24), color('color', '#ffb703')], html: '<div class="demo big-text">Shadow</div>' },
    ],
  },
  {
    title: 'Layout',
    items: [
      { names: ['box'], note: 'A flex container: direction, main axis, cross axis.', how: "justify-content works along the direction of the row or column, and align-items across it.", controls: [select('orient', 'horizontal', ['horizontal', 'vertical']), select('pack', 'justify', ['start', 'center', 'end', 'justify']), select('align', 'center', ['start', 'center', 'end'])], html: '<div class="demo frame"><i class="chip"></i><i class="chip tall"></i><i class="chip"></i></div>' },
      { names: ['flex'], note: 'How much of the free space an item takes.', scss: '.demo {\n  @include flex(1);\n}', html: '<div class="frame row"><i class="chip"></i><i class="demo chip wide"></i><i class="chip"></i></div>' },
      { names: ['columns'], note: 'Column count and gap. Unitless gaps are pixels.', controls: [range('count', 2, 1, 4, ''), range('gap', 24, 0, 48)], html: '<p class="demo copy">Text flows down the first column and then carries on at the top of the next, like a newspaper. The browser balances the two for you.</p>' },
      { names: ['box-sizing'], note: 'Both bars are 100% wide with padding. Only the first stays inside.', scss: '.demo {\n  @include box-sizing(border-box);\n}', html: '<div class="frame stack"><i class="demo bar">border-box</i><i class="bar content-box">content-box</i></div>' },
      { names: ['resize'], note: 'Drag the bottom right corner. Needs overflow other than visible.', scss: '.demo {\n  @include resize(both);\n}', html: '<div class="demo tile plain scroll"></div>' },
    ],
  },
  {
    title: 'Transforms',
    items: [
      { names: ['rotate'], note: 'Plain numbers are degrees; any angle unit works too.', controls: [range('deg', 12, -180, 180, 'deg')] },
      { names: ['flip'], note: 'Mirrors the element.', scss: '.demo {\n  @include flip;\n}', html: '<div class="demo big-text">Flip</div>' },
      { names: ['transform'], note: 'Any transform, or several.', scss: '.demo {\n  @include transform(skewX(-12deg) scale(0.9));\n}' },
      { names: ['transform-origin'], note: 'The point a transform turns around. The outline is where it started.', scss: '.demo {\n  @include transform-origin(left bottom);\n  @include rotate(-12);\n}', html: '<div class="ghost"><div class="demo tile"></div></div>' },
      { names: ['transform-style'], note: 'Keeps children in 3D space instead of flattening them.', scss: '.demo {\n  @include transform-style(preserve-3d);\n  @include transform(rotateX(-20deg) rotateY(35deg));\n}', html: '<div class="demo tile"><div class="tile lifted"></div></div>' },
    ],
  },
  {
    title: 'Motion',
    items: [
      { names: ['transition'], note: 'Hover, focus or tap the button.', scss: '.demo {\n  @include transition(background-color 0.4s ease, transform 0.4s ease);\n}', html: '<button type="button" class="demo push">Hover me</button>' },
      { names: ['keyframes', 'animation'], note: 'Name some keyframes, then play them.', scss: '@include keyframes(bob) {\n  to { transform: translateY(-24px); }\n}\n\n.demo {\n  @include animation(bob 0.8s ease-in-out infinite alternate);\n}', html: '<div class="demo tile ball"></div>' },
    ],
  },
  {
    title: 'Everything else',
    items: [
      { names: ['line-clamp'], note: 'Cuts text after a number of lines.', how: "These old -webkit- properties only work together, and every browser supports them, Firefox included. The full text stays available to screen readers.", controls: [range('lines', 3, 1, 6, '')], html: '<div class="frame"><p class="demo">The night train leaves just after nine and reaches the coast before breakfast. Bring something to read, a warm sweater and a snack, because the restaurant car closes early. The window seats on the left have the best view of the lake, and the sun comes up over the mountains around six.</p></div>' },
      { names: ['opacity'], note: 'Fades the whole element, text included.', controls: [alpha('opacity', 0.5)], html: tile('Faded text'), striped: true },
      { names: ['font-face'], note: 'Goes inside @font-face. This one loads the font you are reading.', how: "Browsers use the first format they know. swap shows text in a fallback font right away while the file loads.", scss: "@font-face {\n  @include font-face('Bricolage', 'bricolage.woff2');\n  font-weight: 200 800;\n}", html: '<div class="big-text">Aa Gg 123</div>' },
      { names: ['css3-prefix'], note: 'For the few properties that still need a prefix. Try selecting the text.', how: "Safari needed the prefix for this property until version 27.3. The standard one goes last so that it wins.", scss: ".demo {\n  @include css3-prefix('user-select', none);\n}", html: '<div class="demo big-text">Select me</div>' },
    ],
  },
];

const items = groups.flatMap((group) => group.items);
const deprecations = new Map(parse().map((entry) => [entry.name, entry.deprecated]));

for (const item of items) {
  if (item.controls) item.scss = write(item.names[0], item.controls.map(({ value, unit }) => `${value}${unit}`));
  item.deprecated = item.names.map((name) => deprecations.get(name)).filter(Boolean).join(' ');
}

// Deprecated mixins move to a group of their own at the end.
module.exports = [
  ...groups
    .map((group) => ({ ...group, items: group.items.filter((item) => !item.deprecated) }))
    .filter((group) => group.items.length > 0),
  { title: 'Deprecated', items: items.filter((item) => item.deprecated) },
];
