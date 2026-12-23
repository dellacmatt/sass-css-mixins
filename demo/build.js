// Builds the GitHub Pages demo in docs/ and the reference for AI agents.
// Run with: npm run build
const fs = require('node:fs');
const path = require('node:path');
const sass = require('sass');
const groups = require('./specimens');
const showcase = require('./showcase');
const { reference, parseDefaults } = require('./reference');
const { support } = require('./support');
const { escape, highlight } = require('./client');

const root = path.join(__dirname, '..');
const repo = 'https://github.com/dellacmatt/sass-css-mixins';
const { version } = require('../package.json');
const read = (file) => fs.readFileSync(path.join(__dirname, file), 'utf8');

const compile = (source) =>
  sass.compileString(source, {
    loadPaths: [root],
    logger: {
      warn(message) {
        throw new Error(message);
      },
    },
  }).css;

// Only the examples of deprecated mixins may use deprecated mixins.
const compileExample = (scss, deprecated) =>
  compile(`@use 'css3-mixins' as *${deprecated ? ' with ($silence-deprecations: true)' : ''};\n${scss}`);

// The picture at the top. Each piece is made with the recipe it links to.
const art = [
  ['gradient', 'vivid-gradient', ''],
  ['type', 'gradient-text', '<b aria-hidden="true">Aa</b>'],
  ['ring', 'gradient-border', ''],
  ['grid', 'auto-grid', `<div aria-hidden="true">${'<i></i>'.repeat(6)}</div>`],
  ['glass', 'glass', '<i></i><i></i><i></i>'],
]
  .map(([piece, id, html]) => `<a class="art-${piece}" href="#${id}">${html}<span>${id}</span></a>`)
  .join('\n        ');

const usage = `@use 'pkg:sass-css-mixins' as *;

.button {
  @include smooth-shadow(16px);
  @include focus-ring;
}`;

const defaultsUsage = `@use 'pkg:sass-css-mixins' as * with (
  $default-radius: 12px,
  $default-shadow-color: var(--shadow)
);`;

const code = (label, html, className = '') =>
  `<pre tabindex="0" aria-label="${label}"${className && ` class="${className}"`} data-copy>${html}</pre>`;
const snippet = (label, html) => `<div class="snippet">${code(label, html)}</div>`;
const searchText = (...text) => escape(text.join(' ').toLowerCase()).replace(/"/g, '&quot;');

// startColor -> Start color
const label = (arg) => {
  const words = arg.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);
  return words[0].toUpperCase() + words.slice(1);
};

function control({ arg, type, value, unit, min, max, step, options }) {
  if (type === 'select') {
    const choices = options.map((option) => `<option${option === value ? ' selected' : ''}>${option}</option>`).join('');
    return `<label><span>${label(arg)}</span><select name="${arg}" autocomplete="off">${choices}</select></label>`;
  }
  const limits = type === 'range' ? ` min="${min}" max="${max}" step="${step}" data-unit="${unit}"` : '';
  return `<label><span>${label(arg)}</span><input type="${type}" name="${arg}"${limits} value="${value}" autocomplete="off"><output>${value}${unit}</output></label>`;
}

function controlsForm(id, controls) {
  return `
            <form class="controls" data-mixin="${id}" aria-label="Adjust ${id}" hidden>
              ${controls.map(control).join('\n              ')}
              <div class="actions"><button type="reset">Reset</button><button type="button" class="share">Copy link</button></div>
            </form>`;
}

function specimen({ names, note, how, scss, html = '<div class="demo tile"></div>', striped, controls, deprecated }) {
  const id = names[0];
  const values = controls?.map(({ arg, value, unit }) => `--${arg}: ${value}${unit}`).join('; ');
  const info = deprecated
    ? `<p class="deprecated">Use plain CSS instead: <code>${escape(deprecated)}</code></p>`
    : `<p class="support">${escape(support(id))}</p>`;
  const css = compileExample(scss, deprecated);

  return `
        <article class="specimen" id="${id}" data-search="${searchText(...names, note)}">
          <header>
            <h3>${names.join(' + ')}</h3>
            <p>${escape(note)}</p>
          </header>
          <div class="try">
            <div class="stage${striped ? ' striped' : ''}"${values ? ` style="${values}"` : ''}>${html.replace(/\bdemo\b/g, `demo-${id}`)}</div>${controls ? controlsForm(id, controls) : ''}
          </div>
          <div class="code" data-tabs>
            <div class="panes">
              <div class="pane-css"><span>CSS</span>${code(`${id} CSS`, highlight(css), 'output')}</div>
              <div class="pane-sass"><span>With Sass</span>${code(`${id} SCSS`, highlight(scss), 'input')}</div>
            </div>${how ? `
            <p class="how">${escape(how)}</p>` : ''}
            ${info}
          </div>
        </article>`;
}

const component = ({ id, title, note, scss, html }) => `
        <article class="component" id="${id}">
          <h3>${title}</h3>
          <p>${note}</p>
          <div class="preview">
${html}
          </div>
          <details>
            <summary>Show the code</summary>
            <div class="code">
              <div><span>HTML</span>${code(`${title} HTML`, escape(html))}</div>
              <div><span>CSS</span>${code(`${title} CSS`, highlight(compileExample(scss)))}</div>
              <div><span>With Sass</span>${code(`${title} SCSS`, highlight(scss))}</div>
            </div>
          </details>
        </article>`;

const section = ({ title, items }, className) => `
      <section data-group${className ? ` class="${className}"` : ''}>
        <h2>${title}</h2>${items.map(specimen).join('')}
      </section>`;

const navGroup = ({ title, items }) =>
  `        <div data-group><strong>${title}</strong>${items
    .map(({ names, note }) => `<a href="#${names[0]}" data-search="${searchText(...names, note)}">${names.join(' + ')}</a>`)
    .join('')}</div>`;

// The deprecated group, if there is one, comes last and only matters to people who use Sass.
const recipes = groups.filter(({ title }) => title !== 'Deprecated');
const deprecated = groups.filter(({ title }) => title === 'Deprecated').map((group) => ({ ...group, title: 'Deprecated mixins' }));

function renderCss() {
  return compile(
    [
      read('page.scss'),
      ...showcase.map(({ scss }) => scss),
      ...groups
        .flatMap((group) => group.items)
        .map(({ names, scss }) => scss.replace(/\.demo\b/g, `.demo-${names[0]}`)),
    ].join('\n'),
  );
}

const renderHtml = () => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Modern CSS recipes</title>
  <meta name="description" content="Copy and paste CSS for fluid type, smooth shadows, vivid gradients, container queries, accessible motion and more. Adjust each one live. Also available as Sass mixins.">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' rx='4' fill='%23b81d55'/%3E%3C/svg%3E">
  <link rel="alternate" type="text/markdown" href="llms.txt" title="Reference for AI agents">
  <link rel="stylesheet" href="demo.css">
  <script>try { document.documentElement.style.colorScheme = localStorage.getItem('theme') || '' } catch {}</script>
</head>
<body>
  <!-- Generated by demo/build.js. Edit the files in demo/ instead. -->
  <header class="hero">
    <div class="top">
      <strong>sass-css-mixins</strong>
      <a href="#install">Sass</a>
      <a href="#agents">AI agents</a>
      <a href="${repo}">GitHub</a>
      <button type="button" id="theme" hidden>Dark mode</button>
    </div>
    <div class="hero-main">
      <div>
        <h1>Modern CSS recipes</h1>
        <p class="lead">The CSS that is easy to get slightly wrong, tested in Chrome, Firefox and Safari. Adjust it, see how it works and copy it. Use the plain CSS, or the Sass mixins.</p>
        <div class="links">
          <a class="primary" href="#recipes">Browse recipes</a>
          <a href="#components">See them combined</a>
        </div>
      </div>
      <div class="art">
        ${art}
      </div>
    </div>
  </header>

  <div class="page">
    <nav class="index" aria-label="Recipes">
      <div class="index-bar" hidden>
        <input type="search" id="search" placeholder="Search recipes" aria-label="Search recipes" autocomplete="off">
        <button type="button" id="menu" aria-expanded="false" aria-controls="index-list">Menu</button>
      </div>
      <div id="index-list" class="index-list">
${recipes.map(navGroup).join('\n')}
        <div data-intro><strong>Put together</strong><a href="#components">Components</a></div>
        <div data-intro><strong>Use it</strong><a href="#install">Sass</a><a href="#defaults">Project defaults</a><a href="#agents">AI agents</a></div>
${deprecated.map(navGroup).join('')}
      </div>
    </nav>

    <main id="recipes">
${recipes.map((group) => section(group)).join('\n')}

      <section id="components" data-intro>
        <h2>Components</h2>${showcase.map(component).join('')}
      </section>

      <section class="install" id="install" data-intro>
        <h2>Use it with Sass</h2>
        <p>The library has every recipe as a mixin, in one file. Install it from npm, or copy <a href="${repo}/blob/master/css3-mixins.scss">css3-mixins.scss</a> into your project. You need Dart Sass 1.71 or later for <code>pkg:</code> URLs.</p>
        ${snippet('install command', 'npm install sass-css-mixins')}
        ${snippet('usage', highlight(usage))}

        <h2 id="defaults">Project defaults</h2>
        <p>Set your own look once, where you first load the library. You can change ${parseDefaults()
          .map(({ name }) => `<code>${name}</code>`)
          .join(', ')}.</p>
        ${snippet('project defaults', highlight(defaultsUsage))}

        <h2 id="agents">Use it with AI agents</h2>
        <p>Agents can use the recipes as plain CSS or as mixins. Give yours the skill, or point it at <a href="llms.txt">llms.txt</a>. Both hold every recipe with its exact CSS, arguments and browser support.</p>
        ${snippet('skill install command', 'npx skills add dellacmatt/sass-css-mixins')}
      </section>
${deprecated.map((group) => section(group, 'old')).join('')}

      <p id="no-results" hidden>No recipe matches that. Try a word such as shadow, grid or focus.</p>
    </main>
  </div>

  <footer><div>Version ${version}. Created by <a href="https://dellac.io">Matt Dellac</a>. <a href="${repo}/blob/master/LICENSE">MIT License</a>. Browser data from <a href="https://github.com/mdn/browser-compat-data">MDN</a>.</div></footer>
  <p id="status" role="status"></p>
  <script src="demo.js"></script>
</body>
</html>
`;

function render() {
  const agentReference = reference(groups, compileExample, version);

  return {
    'docs/index.html': renderHtml(),
    'docs/demo.css': `${renderCss()}\n`,
    'docs/demo.js': read('client.js'),
    'docs/llms.txt': agentReference,
    'skills/sass-css-mixins/reference.md': agentReference,
  };
}

module.exports = { render, groups, showcase };

if (require.main === module) {
  const docs = path.join(root, 'docs');
  const font = path.dirname(require.resolve('@fontsource-variable/bricolage-grotesque/package.json'));
  fs.mkdirSync(docs, { recursive: true });
  for (const [file, content] of Object.entries(render())) fs.writeFileSync(path.join(root, file), content);
  fs.copyFileSync(path.join(font, 'files/bricolage-grotesque-latin-wght-normal.woff2'), path.join(docs, 'bricolage.woff2'));
  fs.copyFileSync(path.join(font, 'LICENSE'), path.join(docs, 'bricolage-LICENSE.txt'));
  fs.writeFileSync(path.join(docs, '.nojekyll'), '');
}
