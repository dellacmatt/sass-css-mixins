const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const sass = require('sass');

const { render, groups } = require('../demo/build');
const { parse } = require('../demo/reference');
const { outputs, write } = require('../demo/client');
const { features } = require('../demo/support');
const { releaseNotes } = require('../scripts/release-notes');

const root = path.join(__dirname, '..');

// Compiles and fails on any warning, so new Sass deprecations show up here.
function compile(source, importers = []) {
  const warnings = [];
  const { css } = sass.compileString(source, {
    loadPaths: [root],
    importers,
    logger: { warn: (message) => warnings.push(message) },
  });
  assert.deepEqual(warnings, []);
  return css.replace(/\s+/g, ' ').trim();
}

const silenced = "@use 'css3-mixins' as * with ($silence-deprecations: true);";
const include = (call) => compile(`${silenced} a { @include ${call}; }`);

// [call, expected declarations]
const cases = [
  ["css3-prefix('user-select', none)", '-webkit-user-select: none; user-select: none;'],
  ["css3-prefix('appearance', none, (webkit, moz))", '-webkit-appearance: none; -moz-appearance: none; appearance: none;'],
  ["css3-prefix('opacity', 1, ())", 'opacity: 1;'],
  ['background-gradient', 'background-color: #3C3C3C; background-image: linear-gradient(to bottom, #3C3C3C, #999999);'],
  ['background-horizontal', 'background-color: #3C3C3C; background-image: linear-gradient(to right, #3C3C3C, #999999);'],
  ['background-horizontal-inverse', 'background-color: #999999; background-image: linear-gradient(to left, #999999, #3C3C3C);'],
  ['background-radial', 'background: radial-gradient(ellipse at center, #FFFFFF 0%, #000000 100%);'],
  ['background-size', 'background-size: 100% 100%;'],
  ['background-size(50%, auto)', 'background-size: 50% auto;'],
  ['background-size(cover)', 'background-size: cover;'],
  ['background-opacity', 'background: rgba(0, 0, 0, 0.85);'],
  ['border-radius', 'border-radius: 5px;'],
  ['border-radius("3px 4px")', 'border-radius: 3px 4px;'],
  ['border-radius-separate(1px, 2px, 3px, 4px)', 'border-top-left-radius: 1px; border-top-right-radius: 2px; border-bottom-right-radius: 4px; border-bottom-left-radius: 3px;'],
  ['box', 'display: flex; flex-direction: row; justify-content: center; align-items: center;'],
  ['box(vertical, justify, end)', 'display: flex; flex-direction: column; justify-content: space-between; align-items: flex-end;'],
  ['box(row-reverse, space-around, stretch)', 'display: flex; flex-direction: row-reverse; justify-content: space-around; align-items: stretch;'],
  ['box-rgba', 'background-color: rgba(60, 3, 12, 0.23);'],
  ['box-shadow', 'box-shadow: 2px 2px 5px rgba(0, 0, 0, 0.4);'],
  ['box-shadow(1px, 1px, 2px, red, inset)', 'box-shadow: inset 1px 1px 2px red;'],
  ['box-sizing', 'box-sizing: border-box;'],
  ['columns', 'column-count: 3; column-gap: 10px;'],
  ['columns(2, 20)', 'column-count: 2; column-gap: 20px;'],
  ['columns(2, 1em)', 'column-count: 2; column-gap: 1em;'],
  ['double-borders', 'border: 1px solid #3C3C3C; box-shadow: 0 0 0 1px #999999; border-radius: 0;'],
  ['flex', 'flex: 1;'],
  ['flex(0 1 auto)', 'flex: 0 1 auto;'],
  ['flip', 'transform: scaleX(-1);'],
  ['opacity', 'opacity: 0.5;'],
  ['resize', 'resize: both;'],
  ['rotate', 'transform: rotate(0deg);'],
  ['rotate(45)', 'transform: rotate(45deg);'],
  ['rotate(0.5turn)', 'transform: rotate(0.5turn);'],
  ['rotate(var(--angle))', 'transform: rotate(var(--angle));'],
  ['text-shadow', 'text-shadow: 2px 2px 5px rgba(0, 0, 0, 0.4);'],
  ['transform(scale(2) rotate(5deg))', 'transform: scale(2) rotate(5deg);'],
  ['transform-origin(left top)', 'transform-origin: left top;'],
  ['transform-style', 'transform-style: preserve-3d;'],
  ['transition', 'transition: all 0.2s ease-in-out;'],
  ['transition(color 0.5s ease-in)', 'transition: color 0.5s ease-in;'],
  ['transition(color 0.5s ease-in, opacity 1s)', 'transition: color 0.5s ease-in, opacity 1s;'],
  ['transition(color, 0.5s, ease-in)', 'transition: color 0.5s ease-in;'],
  ['transition("color 1s, opacity 2s")', 'transition: color 1s, opacity 2s;'],
  ['triple-borders', 'border: 1px solid #3C3C3C; box-shadow: 0 0 0 1px #999999, 0 0 0 2px #000000; border-radius: 0;'],
  ['animation(fade 1s infinite)', 'animation: fade 1s infinite;'],
  ['animation("fade 1s, spin 2s")', 'animation: fade 1s, spin 2s;'],
  ['auto-grid', 'display: grid; grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr)); gap: 1rem;'],
  ['wrapper', 'width: min(75rem, 100% - 2 * 1rem); margin-inline: auto;'],
  ['full-bleed', 'width: 100vw; margin-inline: calc(50% - 50vw);'],
  ['fluid-type', 'font-size: clamp(1rem, 0.8333rem + 0.8333vw, 1.5rem);'],
  ['fluid-type(16px, 24px)', 'font-size: clamp(1rem, 0.8333rem + 0.8333vw, 1.5rem);'],
  ['smooth-shadow(40px, 0.2, #000, 2)', 'box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1), 0 40px 80px rgba(0, 0, 0, 0.1);'],
  ['vivid-gradient(red, blue, 45deg)', 'background-color: red; background-image: linear-gradient(45deg, red, blue); background-image: linear-gradient(45deg in oklch, red, blue);'],
  ['gradient-border(red, blue)', 'border: 2px solid transparent; border-radius: 5px; background: linear-gradient(#fff, #fff) padding-box, linear-gradient(to right, red, blue) border-box;'],
  ['glass', 'background-color: rgba(255, 255, 255, 0.6); border: 1px solid rgba(255, 255, 255, 0.3); -webkit-backdrop-filter: blur(12px) saturate(1.5); backdrop-filter: blur(12px) saturate(1.5);'],
  ['light-dark(color, #000, #fff)', 'color: #000; color: light-dark(#000, #fff);'],
  ['glass(var(--tint))', 'background-color: color-mix(in srgb, var(--tint) 60%, transparent); border: 1px solid color-mix(in srgb, var(--tint) 30%, transparent); -webkit-backdrop-filter: blur(12px) saturate(1.5); backdrop-filter: blur(12px) saturate(1.5);'],
  ['smooth-shadow(40px, 0.25, var(--shadow), 1)', 'box-shadow: 0 40px 80px color-mix(in srgb, var(--shadow) 25%, transparent);'],
  ['smooth-shadow(40px, 0.25, oklch(60% 0.1 20), 1)', 'box-shadow: 0 40px 80px oklch(60% 0.1 20deg / 0.25);'],
  // Percentages, zeros, transparent colors and quoted directions
  ['glass($opacity: 60%)', 'background-color: rgba(255, 255, 255, 0.6); border: 1px solid rgba(255, 255, 255, 0.3); -webkit-backdrop-filter: blur(12px) saturate(1.5); backdrop-filter: blur(12px) saturate(1.5);'],
  ['background-opacity(#000, 50%)', 'background: rgba(0, 0, 0, 0.5);'],
  ['smooth-shadow(40px, 25%, #000, 1)', 'box-shadow: 0 40px 80px rgba(0, 0, 0, 0.25);'],
  ['smooth-shadow(40px, 0.5, rgba(0, 0, 0, 0.2), 1)', 'box-shadow: 0 40px 80px rgba(0, 0, 0, 0.1);'],
  ['smooth-shadow(40, 0.5, #000, 1)', 'box-shadow: 0 40px 80px rgba(0, 0, 0, 0.5);'],
  ['wrapper($gutter: 0)', 'width: min(75rem, 100% - 2 * 0px); margin-inline: auto;'],
  ['auto-grid(0, 0)', 'display: grid; grid-template-columns: repeat(auto-fit, minmax(min(0px, 100%), 1fr)); gap: 0;'],
  ['fluid-type(0, 24px)', 'font-size: clamp(0rem, -0.5rem + 2.5vw, 1.5rem);'],
  ['vivid-gradient(red, blue, "to left")', 'background-color: red; background-image: linear-gradient(to left, red, blue); background-image: linear-gradient(to left in oklch, red, blue);'],
  ['transition(color, var(--d), ease)', 'transition: color var(--d) ease;'],
  ['transition(color var(--d), opacity 1s)', 'transition: color var(--d), opacity 1s;'],
  ['transition(color 1s, var(--more))', 'transition: color 1s, var(--more);'],
  ['line-clamp(2)', 'display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden;'],
  ['query-container', 'container-type: inline-size;'],
  ['query-container(card)', 'container-type: inline-size; container-name: card;'],
];

// Mixins that output more than one flat rule: [call, expected CSS]
const nestedCases = [
  ['light-dark(--text, #000, #fff)', 'a { --text: #000; } @supports (color: light-dark(#000, #fff)) { a { --text: light-dark(#000, #fff); } }'],
  ['gradient-text(red, blue)', 'a { background-image: linear-gradient(to right, red, blue); -webkit-background-clip: text; background-clip: text; color: transparent; } @media print { a { color: red; } }'],
  // With variables an earlier declaration is no fallback, so these need @supports.
  ['vivid-gradient(var(--a), blue)', 'a { background-color: var(--a); background-image: linear-gradient(to right, var(--a), blue); } @supports (background-image: linear-gradient(to right in oklch, #000, #fff)) { a { background-image: linear-gradient(to right in oklch, var(--a), blue); } }'],
  ['light-dark(color, var(--a), #fff)', 'a { color: var(--a); } @supports (color: light-dark(#000, #fff)) { a { color: light-dark(var(--a), #fff); } }'],
  ['stack', 'a > * { margin-block: 0; } a > * + * { margin-block-start: 1rem; }'],
  ['focus-ring', 'a:focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }'],
  ['motion-safe { color: red; }', '@media (prefers-reduced-motion: no-preference) { a { color: red; } }'],
  ['container-up(30rem) { color: red; }', '@container (min-width: 30rem) { a { color: red; } }'],
  ['container-up(30rem, card) { color: red; }', '@container card (min-width: 30rem) { a { color: red; } }'],
];

for (const [call, expected] of nestedCases) {
  test(call, () => assert.equal(include(call), expected));
}

test('visually-hidden', () => {
  assert.match(include('visually-hidden'), /^a \{ position: absolute; .*clip-path: inset\(50%\);/);
  assert.match(include('visually-hidden($focusable: true)'), /^a:not\(:focus, :focus-within\) \{ position: absolute;/);
});

test('tap-target', () => {
  assert.match(include('tap-target'), /^a \{ position: relative; \} a::after \{ .*width: max\(100%, 44px\);/);
});

test('scroll-reveal only animates when supported and wanted', () => {
  assert.match(
    include('scroll-reveal'),
    /^@media screen and \(prefers-reduced-motion: no-preference\) \{ @supports \(animation-timeline: view\(\)\) \{ a \{ .*\} \} \} @keyframes scroll-reveal \{/,
  );
});

test('accordion-transition', () => {
  assert.equal(
    include('accordion-transition(1s)'),
    'a { interpolate-size: allow-keywords; } a::details-content { block-size: 0; overflow: clip; } ' +
      '@media (prefers-reduced-motion: no-preference) { a::details-content { transition: block-size 1s, content-visibility 1s; transition-behavior: allow-discrete; } } ' +
      'a[open]::details-content { block-size: auto; }',
  );
});

test('scroll-fade', () => {
  const css = include('scroll-fade(20px, horizontal)');
  assert.match(css, /^@media screen and \(prefers-reduced-motion: no-preference\) \{ @supports \(animation-timeline: scroll\(\)\) \{ a \{/);
  assert.match(css, /linear-gradient\(to right, .*scroll\(self x\); animation-range: 0% 100000px, calc\(100% - 100000px\) 100%;/);
  assert.match(css, /@property --scroll-fade-start \{ syntax: "<length>"; inherits: false; initial-value: 0px; \}/);
  assert.throws(() => include('scroll-fade($axis: up)'), /must be vertical or horizontal/);
});

test('popover-transition', () => {
  const css = include('popover-transition');
  assert.match(css, /transition-behavior: allow-discrete;/);
  // The starting style has to come after the open state, or it is overridden.
  assert.ok(css.indexOf('@starting-style') > css.indexOf('opacity: 1'));
});

test('fluid', () => {
  const padding = (args) => compile(`@use 'css3-mixins' as *; a { padding: fluid(${args}); }`);
  assert.equal(padding('16px, 48px'), 'a { padding: clamp(1rem, 0.3333rem + 3.3333vw, 3rem); }');
  assert.equal(padding('48px, 16px'), 'a { padding: clamp(1rem, 3.6667rem + -3.3333vw, 3rem); }');
  assert.throws(() => padding('1em, 2em'), /expected a px or rem value/);
  assert.throws(() => padding('1rem, 2rem, 320px, 320px'), /must be different/);
});

for (const [call, expected] of cases) {
  test(call, () => assert.equal(include(call), `a { ${expected} }`));
}

test('keyframes', () => {
  assert.equal(
    compile(silenced + "@include keyframes(fade) { from { opacity: 0; } }"),
    '@keyframes fade { from { opacity: 0; } }',
  );
});

test('font-face', () => {
  const face = (args) => compile(`@use 'css3-mixins' as *; @font-face { @include font-face(${args}); }`);
  assert.equal(
    face("'My Font', 'f.woff2', 'f.woff', 'f.ttf'"),
    '@font-face { font-family: "My Font"; src: url("f.woff2") format("woff2"), url("f.woff") format("woff"), url("f.ttf") format("truetype"); font-display: swap; }',
  );
  assert.equal(
    face("'My Font', $woffFileSrc: 'f.woff', $display: block"),
    '@font-face { font-family: "My Font"; src: url("f.woff") format("woff"); font-display: block; }',
  );
  // The extension wins over the position of the argument.
  assert.match(face("'My Font', 'f.woff', 'f.TTF?v=2'"), /url\("f\.woff"\) format\("woff"\), url\("f\.TTF\?v=2"\) format\("truetype"\)/);
  assert.throws(() => face("'My Font', 'f.EOT', 'f.woff'"), /Eot files are no longer supported/);
  assert.throws(() => face("'My Font', 'f.eot', 'f.woff'"), /Eot files are no longer supported/);
  assert.throws(() => face("'My Font'"), /at least one font file/);
});

test('project defaults', () => {
  assert.equal(
    compile(`@use 'css3-mixins' as * with ($default-radius: 9px, $default-space: 8px, $default-shadow-color: var(--s), $default-shadow-opacity: 0.5, $default-start-color: red, $default-end-color: blue, $default-focus-color: lime, $default-duration: 1s);
      a { @include gradient-border; } b { @include auto-grid; } c { @include smooth-shadow($layers: 1); } d { @include focus-ring; }`),
    'a { border: 2px solid transparent; border-radius: 9px; background: linear-gradient(#fff, #fff) padding-box, linear-gradient(to right, red, blue) border-box; } ' +
      'b { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr)); gap: 8px; } ' +
      'c { box-shadow: 0 32px 64px color-mix(in srgb, var(--s) 50%, transparent); } ' +
      'd:focus-visible { outline: 3px solid lime; outline-offset: 3px; }',
  );
});

test('deprecated mixins warn once each and say what to use', () => {
  const warnings = [];
  sass.compileString("@use 'css3-mixins' as *; a { @include opacity; @include opacity(1); @include flip; @include full-bleed; }", {
    loadPaths: [root],
    logger: { warn: (message) => warnings.push(message) },
  });
  assert.equal(warnings.length, 2);
  assert.match(warnings[0], /^opacity is deprecated .* opacity: 0\.5;/);
});

test('every deprecated mixin is documented as deprecated and the other way around', () => {
  const library = fs.readFileSync(path.join(root, 'css3-mixins.scss'), 'utf8');
  const calls = [...library.matchAll(/@include -deprecate\('([\w-]+)', '(.+)'\);/g)].map((match) => [match[1], match[2]]);
  const documented = parse().filter((entry) => entry.deprecated).map((entry) => [entry.name, entry.deprecated]);
  assert.deepEqual(calls, documented);
});

test('the skill only recommends mixins that exist and are not deprecated', () => {
  const skill = fs.readFileSync(path.join(root, 'skills/sass-css-mixins/SKILL.md'), 'utf8');
  const good = parse().filter((entry) => !entry.deprecated).map((entry) => entry.name);
  const table = skill.slice(skill.indexOf('| --- |'));
  for (const [, name] of table.matchAll(/`([\w-]+)`/g)) assert.ok(good.includes(name), name);
});

test('the changelog covers the current version', () => {
  assert.ok(releaseNotes(require('../package.json').version).length > 0);
});

test('browser support is only listed for mixins that exist', () => {
  for (const name of Object.keys(features)) assert.ok(mixins.includes(name), name);
});

test('loading the library outputs no CSS', () => {
  assert.equal(compile("@use 'css3-mixins';"), '');
});

test('loads as a package', (t) => {
  const app = fs.mkdtempSync(path.join(os.tmpdir(), 'sass-css-mixins-'));
  t.after(() => fs.rmSync(app, { recursive: true }));
  fs.mkdirSync(path.join(app, 'node_modules'));
  fs.symlinkSync(root, path.join(app, 'node_modules', 'sass-css-mixins'), 'junction');
  assert.equal(
    compile("@use 'pkg:sass-css-mixins' as *; a { @include full-bleed; }", [new sass.NodePackageImporter(app)]),
    'a { width: 100vw; margin-inline: calc(50% - 50vw); }',
  );
});

test('still loads with @import', () => {
  const { css } = sass.compileString("@import 'css3-mixins'; a { @include full-bleed; }", {
    loadPaths: [root],
    silenceDeprecations: ['import'],
  });
  assert.match(css, /width: 100vw/);
});

const mixins = [...fs.readFileSync(path.join(root, 'css3-mixins.scss'), 'utf8').matchAll(/^@mixin ([a-z][\w-]+)/gm)]
  .map((match) => match[1])
  .sort();

test('README lists every mixin', () => {
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  assert.deepEqual([...readme.matchAll(/^\| `([\w-]+)`/gm)].map((match) => match[1]).sort(), mixins);
});

test('demo page shows every mixin', () => {
  assert.deepEqual(groups.flatMap((group) => group.items.flatMap((item) => item.names)).sort(), mixins);
});

test('every recipe explains how it works', () => {
  for (const { names, how, deprecated } of groups.flatMap((group) => group.items)) {
    const sameAs = ['background-horizontal', 'background-horizontal-inverse'].includes(names[0]);
    assert.ok(how || deprecated || sameAs, names[0]);
  }
});

test('the agent reference covers every mixin and argument', () => {
  const text = render()['docs/llms.txt'];
  assert.deepEqual([...text.matchAll(/^### ([\w-]+)/gm)].map((match) => match[1]).sort(), ['fluid', ...mixins].sort());
  for (const entry of parse()) {
    const args = [...entry.signature.matchAll(/[(,]\s*(\$[\w-]+)/g)].map((match) => match[1]);
    const documented = entry.params.map((param) => param.name);
    for (const arg of args) assert.ok(documented.includes(arg), `${entry.name} documents ${arg}`);
  }
});

// The demo page works out the CSS itself when someone moves a slider.
for (const { names: [name], controls } of groups.flatMap((group) => group.items).filter((item) => item.controls)) {
  test(`demo controls match the library: ${name}`, () => {
    const { params } = parse().find((entry) => entry.name === name);
    assert.deepEqual(controls.map(({ arg }) => `$${arg}`), params.slice(0, controls.length).map((param) => param.name));

    // Steps through each control's range at a different pace to mix the values.
    for (let round = 0; round < 25; round++) {
      const values = controls.map(({ type, value, min, max, step, unit, options }, index) => {
        if (round === 0) return `${value}${unit}`;
        if (type === 'select') return options[(round + index) % options.length];
        if (type === 'color') return `#${((round * 2654435 + index * 99991) % 0xffffff).toString(16).padStart(6, '0')}`;
        const steps = Math.round((max - min) / step);
        return `${Number((min + ((round * (7 + index * 4)) % (steps + 1)) * step).toFixed(2))}${unit}`;
      });
      const { css } = sass.compileString(`${silenced}\n${write(name, values)}`, { loadPaths: [root] });
      assert.equal(outputs[name](...values), css, values.join(', '));
    }
  });
}

test('every page output has controls', () => {
  const adjustable = groups.flatMap((group) => group.items).filter((item) => item.controls).map((item) => item.names[0]);
  assert.deepEqual(Object.keys(outputs).sort(), adjustable.sort());
});

test('generated files are up to date, otherwise run npm run build', () => {
  for (const [file, content] of Object.entries(render())) {
    assert.equal(fs.readFileSync(path.join(root, file), 'utf8'), content, file);
  }
});
