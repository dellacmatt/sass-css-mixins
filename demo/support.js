// Browser support for each mixin, worked out from MDN's browser-compat-data.
const bcd = require('@mdn/browser-compat-data');

const browsers = { chrome: 'Chrome', edge: 'Edge', firefox: 'Firefox', safari: 'Safari' };

// The newest CSS features each mixin depends on, and what older browsers do.
const features = {
  'auto-grid': { needs: ['types.min', 'properties.grid-template-columns.repeat'], fallback: 'Older browsers show a single column.' },
  wrapper: { needs: ['types.min', 'properties.margin-inline'], fallback: 'Older browsers use the full width.' },
  stack: { needs: ['properties.margin-block', 'properties.margin-block-start'], fallback: 'Older browsers keep their default margins.' },
  'full-bleed': { needs: ['properties.margin-inline'], fallback: 'Older browsers do not center the element.' },
  'fluid-type': { needs: ['types.clamp'], fallback: 'Older browsers keep the inherited font size.' },
  'vivid-gradient': { needs: ['types.gradient.linear-gradient.interpolation_color_space'], fallback: 'Older browsers show a regular gradient.' },
  'gradient-text': { needs: ['properties.background-clip.text'], prefixed: true, fallback: 'Very old browsers may hide the text.' },
  glass: { needs: ['properties.backdrop-filter'], prefixed: true, fallback: 'Older browsers show the tint without the blur.' },
  'light-dark': { needs: ['types.color.light-dark'], fallback: 'Older browsers always show the light color.' },
  'visually-hidden': { needs: ['properties.clip-path.basic_shape'], fallback: 'Older browsers still hide it, down to one pixel.' },
  'focus-ring': { needs: ['selectors.focus-visible'], fallback: 'Older browsers show their own focus style.' },
  'tap-target': { needs: ['types.max'], fallback: 'Older browsers keep the original clickable area.' },
  'motion-safe': { needs: ['at-rules.media.prefers-reduced-motion'], fallback: 'Older browsers skip the styles, so nothing moves.' },
  'query-container': { needs: ['properties.container-type'], fallback: 'Older browsers skip container styles.' },
  'container-up': { needs: ['at-rules.container'], fallback: 'Older browsers skip container styles.' },
  'scroll-reveal': { needs: ['properties.animation-timeline.view', 'properties.animation-range'], fallback: 'Other browsers simply show the element.' },
  'accordion-transition': {
    needs: ['selectors.details-content', 'properties.interpolate-size', 'properties.transition-behavior'],
    fallback: 'Other browsers open and close it without animation.',
  },
  'scroll-fade': {
    needs: ['properties.animation-timeline.scroll', 'properties.animation-range', 'at-rules.property', 'properties.mask-image'],
    fallback: 'Other browsers show the edges without a fade.',
  },
  'line-clamp': { needs: ['properties.line-clamp'], prefixed: true, fallback: 'Older browsers show all the text.' },
  'popover-transition': {
    needs: ['at-rules.starting-style', 'properties.transition-behavior', 'selectors.popover-open'],
    fallback: 'Older browsers open and close it without animation.',
  },
};

function version(feature, browser, prefixed) {
  const compat = feature.split('.').reduce((data, key) => data?.[key], bcd.css)?.__compat;
  if (!compat) throw new Error(`No browser data for css.${feature}`);
  const versions = [compat.support[browser]]
    .flat()
    .filter((entry) => entry.version_added && entry.version_added !== 'preview' && !entry.flags && !entry.version_removed)
    .filter((entry) => !entry.prefix || (prefixed && entry.prefix === '-webkit-'))
    .map((entry) => parseFloat(entry.version_added));
  if (versions.length === 0) return Infinity;
  return Math.min(...versions);
}

function support(name) {
  const entry = features[name];
  if (!entry) return 'All current browsers.';
  const versions = Object.entries(browsers).map(([id, label]) => [
    label,
    Math.max(...entry.needs.map((feature) => version(feature, id, entry.prefixed))),
  ]);
  const yes = versions.filter(([, newest]) => newest !== Infinity).map((parts) => parts.join(' '));
  const no = versions.filter(([, newest]) => newest === Infinity).map(([label]) => label);
  return `${yes.join(', ')} and later.${no.length > 0 ? ` Not in ${no.join(' or ')} yet.` : ''} ${entry.fallback}`;
}

module.exports = { support, features };
