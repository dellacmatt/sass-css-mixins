# Working on this repository

A Sass library in one file, `css3-mixins.scss`, with a demo page for GitHub Pages. The demo page is a collection of CSS recipes for everyone: plain CSS comes first, and Sass is one way to use it.

## Commands

- `npm install`
- `npm test` compiles every mixin and checks the generated files
- `npm run build` regenerates them
- `npm run test:browsers` tests the demo page in Chrome, Firefox and Safari's engine. Run `npx playwright install` once first

## Where things are

- `css3-mixins.scss`: the library, and the only file users load
- `demo/specimens.js`: the examples, used by the demo page and the agent reference
- `demo/showcase.js`: the complete components on the demo page
- `demo/support.js`: the CSS features each mixin needs. Versions come from MDN's browser-compat-data
- `demo/page.scss`, `demo/build.js`: the demo page
- `demo/client.js`: the page's script. Its `outputs` mirror the mixins so that sliders work without a Sass compiler, and the tests compare them with the real output
- `demo/reference.js`: the agent reference, including its setup and rules text
- `skills/sass-css-mixins/SKILL.md`: the skill, written by hand
- Generated, never edit: `docs/index.html`, `docs/demo.css`, `docs/demo.js`, `docs/llms.txt`, `skills/sass-css-mixins/reference.md`

## Adding or changing a mixin

1. Write it in `css3-mixins.scss` with a SassDoc comment: a description, then `@param {Type} $name [default] - Text` for every argument. The agent reference is built from this.
2. Add an example to `demo/specimens.js`, with a `how` that explains the CSS in a sentence or two. If its arguments are worth playing with, use `controls` and add the mixin to `outputs` in `demo/client.js`.
3. If it uses anything newer than 2020, list the features and the fallback in `demo/support.js`.
4. Add its expected output to `test/mixins.test.js`.
5. Add a row to the README table, and to the table in `SKILL.md` if it solves a new problem.
6. Add a line to `CHANGELOG.md`.
7. Run `npm run build`, then `npm test` and `npm run test:browsers`.

## Rules

- A new mixin has to save several lines, or something easy to get wrong. If plain CSS is as short, leave it out.
- Loading the library must output no CSS.
- No warnings from the current Dart Sass. The tests run on Sass 1 and 2, and both have to generate the same files.
- Only add a prefix or fallback that a current browser needs.
- Put animation behind `motion-safe`.
- Changing the order or meaning of arguments is a breaking change.
- Deprecate before removing: `@include -deprecate('name', 'plain css;')` plus a `@deprecated` line with the same text. Removal waits for the next major version.

## Releasing

Only release when the maintainer asks for it.

1. Give the version an entry in `CHANGELOG.md`.
2. Run `npm version <version>`. It also rebuilds the demo page, commits everything and creates the tag.
3. Push the commit and the tag. The Release workflow tests, publishes to npm and creates the GitHub release. Creating the release with a new tag on GitHub's releases page works too.

The workflow signs in through npm trusted publishing. That needs a one time setup on npmjs.com, in the package settings: repository `dellacmatt/sass-css-mixins`, workflow `release.yml`, with `npm publish` as an allowed action. Until that is done, run `npm publish --access public` by hand before pushing the tag. The workflow skips versions that are already on npm.
