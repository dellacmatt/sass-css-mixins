// Builds the reference for AI agents from the SassDoc comments in the library
// and the examples on the demo page.
const fs = require('node:fs');
const path = require('node:path');

const { support } = require('./support');

const source = fs.readFileSync(path.join(__dirname, '../css3-mixins.scss'), 'utf8');

const rules = `## Without Sass

Every example below shows the plain CSS it compiles to. If the project does not use Sass, copy that CSS, rename \`.demo\` and change the values. Do not add Sass to a project just for this.

## With Sass

Install with \`npm install sass-css-mixins\`, or copy \`css3-mixins.scss\` into the project. Load it once per Sass file that uses it:

\`\`\`scss
@use 'pkg:sass-css-mixins' as *; // needs the Node package importer: sass --pkg-importer=node
@use 'path/to/css3-mixins' as *; // a copied file, or a load path
@use 'path/to/css3-mixins' as css3; // namespaced: @include css3.glass;
\`\`\`

Use Dart Sass 1.33 or later (\`pkg:\` URLs need 1.71). Ruby Sass and LibSass do not work. Prefer \`@use\` over the deprecated \`@import\`. Indented \`.sass\` files can load the same file.

## Rules

- Include mixins inside a style rule. The exception is \`font-face\`, which goes inside \`@font-face\`.
- \`motion-safe\` and \`container-up\` take a block of styles: \`@include motion-safe { ... }\`.
- Arguments are positional or named: \`@include smooth-shadow($opacity: 0.4)\`. Named arguments are safest for the long signatures.
- Do not add vendor prefixes or fallbacks by hand. The mixins include the ones that are still needed.
- Do not invent mixins. If it is not listed here, it does not exist; write plain CSS.
- Version 2.0 removed shorthands that are no shorter than plain CSS, such as \`opacity\`, \`border-radius\`, \`box-shadow\`, \`transition\` and \`keyframes\`. Write the plain CSS instead.
- Every color argument takes a Sass color or a CSS variable such as \`var(--brand)\`. With a variable, \`glass\` and \`smooth-shadow\` use \`color-mix()\`, which needs Chrome 111, Firefox 113 or Safari 16.2.
- \`fluid\` and \`fluid-type\` only accept px and rem. The output is in rem.
- \`light-dark\` needs \`color-scheme: light dark\` on \`:root\`. It also works for custom properties: \`@include light-dark(--text, #000, #fff)\`.
- \`container-up\` needs an ancestor with \`query-container\`. An element cannot query itself.
- \`smooth-shadow\`, \`double-borders\` and \`triple-borders\` all set \`box-shadow\`, so an element can only use one of them. \`gradient-border\` and \`vivid-gradient\` both set the background.`;

// Reads the settings that can be changed with @use ... with (...).
function parseDefaults() {
  const pattern = /((?:^\/\/\/.*\n)+)^(\$[\w-]+): (.+) !default;/gm;
  return [...source.matchAll(pattern)].map(([, comment, name, value]) => ({
    name,
    value,
    description: comment
      .trimEnd()
      .split('\n')
      .map((line) => line.replace(/^\/\/\/ ?/, ''))
      .filter((line) => !line.startsWith('@'))
      .join(' '),
  }));
}

// Reads every documented public mixin and function.
function parse() {
  const entries = [];
  const pattern = /((?:^\/\/\/.*\n)+)\n?^@(mixin|function) ([\w-]+)(\([^{]*\))? \{/gm;

  for (const [, comment, kind, name, args = ''] of source.matchAll(pattern)) {
    if (comment.includes('@access private')) continue;
    const lines = comment.trimEnd().split('\n').map((line) => line.replace(/^\/\/\/ ?/, ''));
    const firstTag = lines.findIndex((line) => line.startsWith('@'));
    const end = firstTag === -1 ? lines.length : firstTag;
    const params = [];
    let inParam = false;

    for (const line of lines.slice(end)) {
      const param = line.match(/^@param \{(.+?)\} (\$[\w-]+)(?: \[.*?\])? - (.+)$/);
      if (param) params.push({ type: param[1], name: param[2], text: param[3] });
      else if (inParam && line.startsWith('  ')) params.at(-1).text += ` ${line.trim()}`;
      inParam = Boolean(param) || (inParam && line.startsWith('  '));
    }

    entries.push({
      kind,
      name,
      signature: `@${kind} ${name}${args}`,
      description: lines.slice(0, end).join(' ').trim(),
      params,
      deprecated: lines.find((line) => line.startsWith('@deprecated'))?.replace('@deprecated ', ''),
      content: /^@content/m.test(lines.join('\n')),
    });
  }

  return entries;
}

function describe({ kind, name, signature, description, params, content, deprecated }, example) {
  return [
    `### ${name}`,
    deprecated && `Deprecated. Use plain CSS instead: \`${deprecated}\``,
    description,
    `\`${signature}\`${content ? ' takes a block of styles.' : ''}`,
    params.map((param) => `- \`${param.name}\` (${param.type}): ${param.text}`).join('\n'),
    kind === 'mixin' && !deprecated && `Browsers: ${support(name)}`,
    example,
  ]
    .filter(Boolean)
    .join('\n\n');
}

function reference(groups, compile, version) {
  const entries = new Map(parse().map((entry) => [entry.name, entry]));
  const sections = groups.map(({ title, items }) => {
    const text = items.flatMap(({ names, how, scss, deprecated }) =>
      names.map((name, index) => {
        const isLast = index === names.length - 1;
        const example = `${how ? `How it works: ${how}\n\n` : ''}\`\`\`scss\n${scss}\n\`\`\`\n\nCompiles to:\n\n\`\`\`css\n${compile(scss, deprecated)}\n\`\`\``;
        return describe(entries.get(name), isLast ? example : `See the example under \`${names.at(-1)}\`.`);
      }),
    );
    return `## ${title}\n\n${text.join('\n\n')}`;
  });
  const functions = [...entries.values()].filter((entry) => entry.kind === 'function');
  const fluid = '```scss\n.demo {\n  padding: fluid(16px, 48px);\n}\n```\n\nCompiles to:\n\n```css\n' + compile('.demo {\n  padding: fluid(16px, 48px);\n}') + '\n```';

  return `# Sass CSS Mixins ${version}

> Sass mixins for fluid type, smooth shadows, vivid gradients, container queries, accessible motion and more. One file, no dependencies, plain CSS out.

This is the complete reference. It is generated from the library, so every signature and every output below is exact.

${rules}

## Project defaults

Set these once, where the library is first loaded. Every mixin then uses them.

\`\`\`scss
@use 'pkg:sass-css-mixins' as * with (
  $default-radius: 12px,
  $default-shadow-color: var(--shadow)
);
\`\`\`

Sass only allows \`with\` on the first load. In a larger project, put it in one file that others load with \`@forward\`.

${parseDefaults().map(({ name, value, description }) => `- \`${name}: ${value}\`: ${description}`).join('\n')}

## Functions

${functions.map((entry) => describe(entry, fluid)).join('\n\n')}

${sections.join('\n\n')}
`;
}

module.exports = { parse, parseDefaults, reference };
