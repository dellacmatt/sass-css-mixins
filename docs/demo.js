// Runs on the demo page as docs/demo.js: live controls, copy buttons, search,
// share links and the dark mode switch.
// `outputs` repeats what the mixins compile to, so the page does not have to
// load a Sass compiler. The tests compare every one with the real output.
(() => {
  const number = (value) => String(Number(value.toFixed(10)));
  const round = (value) => Math.round(value * 10000) / 10000;
  // Sass writes fully opaque colors as they were given.
  const rgba = (hex, alpha) =>
    alpha >= 1 ? hex : `rgba(${[1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)).join(', ')}, ${number(alpha)})`;
  const rule = (...lines) => `.demo {\n${lines.map((line) => `  ${line};`).join('\n')}\n}`;

  const gradient = (direction) => (start, end) =>
    rule(`background-color: ${start}`, `background-image: linear-gradient(${direction}, ${start}, ${end})`);

  const outputs = {
    'auto-grid': (min, gap) =>
      rule('display: grid', `grid-template-columns: repeat(auto-fit, minmax(min(${min}, 100%), 1fr))`, `gap: ${gap}`),
    wrapper: (max, gutter) => rule(`width: min(${max}, 100% - 2 * ${gutter})`, 'margin-inline: auto'),
    stack: (space) => `.demo > * {\n  margin-block: 0;\n}\n.demo > * + * {\n  margin-block-start: ${space};\n}`,
    'fluid-type': (min, max) => {
      const [low, high] = [parseFloat(min) / 16, parseFloat(max) / 16];
      const slope = (high - low) / (1280 / 16 - 320 / 16);
      return rule(
        `font-size: clamp(${number(Math.min(low, high))}rem, ${number(round(low - slope * 20))}rem + ${number(round(slope * 100))}vw, ${number(Math.max(low, high))}rem)`,
      );
    },
    'smooth-shadow': (distance, opacity, color, layers) => {
      const shadows = Array.from({ length: Number(layers) }, (_, index) => {
        const step = (index + 1) / layers;
        const y = round(parseFloat(distance) * step * step);
        return `0 ${number(y)}px ${number(y * 2)}px ${rgba(color, round(opacity / layers))}`;
      });
      return rule(`box-shadow: ${shadows.join(', ')}`);
    },
    'vivid-gradient': (start, end, direction) =>
      rule(
        `background-color: ${start}`,
        `background-image: linear-gradient(${direction}, ${start}, ${end})`,
        `background-image: linear-gradient(${direction} in oklch, ${start}, ${end})`,
      ),
    'gradient-text': (start, end, direction) =>
      rule(
        `background-image: linear-gradient(${direction}, ${start}, ${end})`,
        '-webkit-background-clip: text',
        'background-clip: text',
        'color: transparent',
      ) + `\n@media print {\n  .demo {\n    color: ${start};\n  }\n}`,
    'gradient-border': (start, end, width, radius) =>
      rule(
        `border: ${width} solid transparent`,
        `border-radius: ${radius}`,
        `background: linear-gradient(#fff, #fff) padding-box, linear-gradient(to right, ${start}, ${end}) border-box`,
      ),
    glass: (color, opacity, blur) =>
      rule(
        `background-color: ${rgba(color, Number(opacity))}`,
        `border: 1px solid ${rgba(color, opacity / 2)}`,
        `-webkit-backdrop-filter: blur(${blur}) saturate(1.5)`,
        `backdrop-filter: blur(${blur}) saturate(1.5)`,
      ),
    'background-gradient': gradient('to bottom'),
    'background-horizontal': gradient('to right'),
    'background-horizontal-inverse': gradient('to left'),
    'background-radial': (start, startPosition, end, endPosition) =>
      rule(`background: radial-gradient(ellipse at center, ${start} ${startPosition}, ${end} ${endPosition})`),
    'background-size': (width, height) => rule(`background-size: ${width} ${height}`),
    'background-opacity': (color, opacity) => rule(`background: ${rgba(color, Number(opacity))}`),
    'border-radius': (radius) => rule(`border-radius: ${radius}`),
    'border-radius-separate': (topLeft, topRight, bottomLeft, bottomRight) =>
      rule(
        `border-top-left-radius: ${topLeft}`,
        `border-top-right-radius: ${topRight}`,
        `border-bottom-right-radius: ${bottomRight}`,
        `border-bottom-left-radius: ${bottomLeft}`,
      ),
    'double-borders': (one, two, radius) =>
      rule(`border: 1px solid ${one}`, `box-shadow: 0 0 0 1px ${two}`, `border-radius: ${radius}`),
    'triple-borders': (one, two, three, radius) =>
      rule(`border: 1px solid ${one}`, `box-shadow: 0 0 0 1px ${two}, 0 0 0 2px ${three}`, `border-radius: ${radius}`),
    'box-shadow': (x, y, blur, color) => rule(`box-shadow: ${x} ${y} ${blur} ${color}`),
    'text-shadow': (x, y, blur, color) => rule(`text-shadow: ${x} ${y} ${blur} ${color}`),
    'line-clamp': (lines) =>
      rule('display: -webkit-box', '-webkit-box-orient: vertical', `-webkit-line-clamp: ${lines}`, 'overflow: hidden'),
    box: (orient, pack, align) => {
      const positions = { start: 'flex-start', end: 'flex-end', justify: 'space-between' };
      return rule(
        'display: flex',
        `flex-direction: ${orient === 'vertical' ? 'column' : 'row'}`,
        `justify-content: ${positions[pack] ?? pack}`,
        `align-items: ${positions[align] ?? align}`,
      );
    },
    columns: (count, gap) => rule(`column-count: ${count}`, `column-gap: ${gap}`),
    rotate: (angle) => rule(`transform: rotate(${angle})`),
    opacity: (opacity) => rule(`opacity: ${opacity}`),
  };

  const write = (name, values) => `.demo {\n  @include ${name}(${values.join(', ')});\n}`;
  const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // Marks at-rules and property names in CSS and Sass.
  const highlight = (code) =>
    escape(code)
      .replace(/@(?:include )?[\w-]+/g, '<b>$&</b>')
      .replace(/^( +)([\w-]+)(?=: .*;$)/gm, '$1<i>$2</i>');

  if (typeof module !== 'undefined') {
    module.exports = { outputs, write, escape, highlight };
    return;
  }

  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

  // Copying

  const status = $('#status');

  async function copy(button, text, fallback) {
    const label = button.dataset.label ?? (button.dataset.label = button.textContent);
    let message = 'Copied';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      message = fallback();
    }
    button.textContent = message;
    status.textContent = message;
    clearTimeout(button.timer);
    button.timer = setTimeout(() => {
      button.textContent = label;
      status.textContent = '';
    }, 1500);
  }

  for (const pre of $$('pre[data-copy]')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-button';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', `Copy ${pre.getAttribute('aria-label')}`);
    pre.before(button);
    button.addEventListener('click', () =>
      copy(button, pre.textContent, () => {
        // No clipboard access: select the code so it can be copied by hand.
        getSelection().selectAllChildren(pre);
        return 'Selected';
      }),
    );
  }

  // One switch between CSS and Sass for the whole page

  const setLanguage = (language) => {
    document.documentElement.dataset.lang = language;
    for (const button of $$('.tab-bar button')) button.setAttribute('aria-pressed', button.value === language);
  };

  for (const code of $$('.code[data-tabs]')) {
    const bar = document.createElement('div');
    bar.className = 'tab-bar';
    for (const [value, text] of [['css', 'CSS'], ['sass', 'Sass']]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.value = value;
      button.textContent = text;
      button.addEventListener('click', () => {
        // Every example changes height, so keep this one where it is.
        const before = button.getBoundingClientRect().top;
        setLanguage(value);
        scrollBy({ top: button.getBoundingClientRect().top - before, behavior: 'instant' });
        try {
          localStorage.setItem('language', value);
        } catch {
          // Storage can be turned off. The choice then lasts until the page closes.
        }
      });
      bar.append(button);
    }
    $('.panes', code).prepend(bar);
    code.classList.add('tabs');
  }

  let language = 'css';
  try {
    if (localStorage.getItem('language') === 'sass') language = 'sass';
  } catch {
    // Storage can be turned off.
  }
  setLanguage(language);

  // Live controls

  for (const form of $$('form.controls')) {
    const name = form.dataset.mixin;
    const specimen = form.closest('.specimen');
    const stage = $('.stage', specimen);
    const inputs = $$('input, select', form);
    const style = document.head.appendChild(document.createElement('style'));

    const update = () => {
      const values = inputs.map((input) => input.value + (input.dataset.unit ?? ''));
      const css = outputs[name](...values);
      inputs.forEach((input, index) => {
        stage.style.setProperty(`--${input.name}`, values[index]);
        const output = $('output', input.parentElement);
        if (output) output.value = values[index];
      });
      $('.input', specimen).innerHTML = highlight(write(name, values));
      $('.output', specimen).innerHTML = highlight(css);
      style.textContent = css.replace(/\.demo\b/g, `.demo-${name}`);
    };

    // A shared link carries the settings of the mixin it points to.
    if (location.hash === `#${name}` && location.search) {
      const shared = new URLSearchParams(location.search);
      for (const input of inputs) {
        const value = shared.get(input.name);
        const valid =
          input.type === 'color' ? /^#[\da-f]{6}$/i.test(value)
          : input.type === 'range' ? value?.trim() && Number.isFinite(Number(value))
          : [...input.options].some((option) => option.value === value);
        if (valid) input.value = value;
      }
      update();
    }

    $('.share', form).addEventListener('click', (event) => {
      const link = new URL(location.href);
      link.search = new URLSearchParams(inputs.map((input) => [input.name, input.value]));
      link.hash = name;
      copy(event.currentTarget, link.href, () => {
        history.replaceState(null, '', link);
        return 'See address bar';
      });
    });

    form.hidden = false;
    form.addEventListener('input', update);
    form.addEventListener('submit', (event) => event.preventDefault());
    // The values only change after the reset event.
    form.addEventListener('reset', () => setTimeout(update));
  }

  // Search and the phone menu

  const index = $('.index');
  const search = $('#search');
  const menu = $('#menu');
  const openMenu = (open) => {
    index.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
  };

  index.classList.add('ready');
  $('.index-bar').hidden = false;
  menu.addEventListener('click', () => openMenu(!index.classList.contains('open')));
  index.addEventListener('click', (event) => event.target.closest('a') && openMenu(false));
  index.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && index.classList.contains('open')) {
      openMenu(false);
      menu.focus();
    }
  });

  // Marks the recipe that is being read.
  const links = new Map($$('.index a').map((link) => [link.hash.slice(1), link]));
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) links.get(target.id)?.setAttribute('aria-current', 'true');
        else links.get(target.id)?.removeAttribute('aria-current');
      }
    },
    { rootMargin: '-30% 0px -70% 0px' },
  );
  for (const specimen of $$('.specimen')) observer.observe(specimen);

  search.addEventListener('input', () => {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    const matches = (element) => words.every((word) => element.dataset.search.includes(word));
    let count = 0;

    for (const element of $$('[data-search]')) {
      element.hidden = !matches(element);
      if (!element.hidden && element.matches('.specimen')) count++;
    }
    for (const group of $$('[data-group]')) {
      group.hidden = !$$('[data-search]', group).some((element) => !element.hidden);
    }
    for (const element of $$('[data-intro]')) element.hidden = words.length > 0;

    $('#no-results').hidden = count > 0;
    status.textContent = words.length > 0 ? `${count} ${count === 1 ? 'result' : 'results'}` : '';
    if (words.length > 0) $('#recipes').scrollIntoView({ block: 'start', behavior: 'instant' });
  });

  // Dark mode. The page follows the system until someone presses the button.

  const theme = $('#theme');
  const root = document.documentElement;
  const isDark = () =>
    root.style.colorScheme ? root.style.colorScheme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const showTheme = () => {
    theme.textContent = isDark() ? 'Light mode' : 'Dark mode';
  };

  theme.hidden = !CSS.supports('color', 'light-dark(#000, #fff)');
  showTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', showTheme);
  theme.addEventListener('click', () => {
    root.style.colorScheme = isDark() ? 'light' : 'dark';
    try {
      localStorage.setItem('theme', root.style.colorScheme);
    } catch {
      // Storage can be turned off. The choice then lasts until the page closes.
    }
    showTheme();
  });
})();
