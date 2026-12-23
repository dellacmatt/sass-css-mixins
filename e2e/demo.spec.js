const { test, expect } = require('@playwright/test');

const style = (locator, property) =>
  locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);
const setRange = (locator, value) =>
  locator.evaluate((input, next) => {
    input.value = next;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, String(value));

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await page.goto('/');
});
test.afterEach(() => expect(errors).toEqual([]));

test('the browser accepts all the CSS on the page', async ({ page }) => {
  const rejected = await page.evaluate(() => {
    // Needed by one browser and ignored by the others, or not allowed outside @font-face and @property.
    const skip = ['-webkit-backdrop-filter', '-webkit-user-select', 'src', 'font-display', 'font-weight', 'syntax', 'inherits', 'initial-value'];
    const found = [];
    for (const pre of document.querySelectorAll('.output')) {
      for (const [line, property, value] of pre.textContent.matchAll(/^\s+([\w-]+): (.+);$/gm)) {
        if (!skip.includes(property) && !CSS.supports(property, value)) found.push(line.trim());
      }
    }
    return found;
  });
  // These have a documented fallback while browsers catch up.
  const optional = /^(animation-timeline|animation-range|interpolate-size|transition: .*overlay)/;
  expect(rejected.filter((line) => !optional.test(line))).toEqual([]);
});

test('no horizontal scrolling at any width', async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `at ${width}px`).toBe(0);
  }
});

test('auto-grid and container-up respond to their own width', async ({ page }) => {
  const grid = page.locator('.demo-auto-grid');
  const columns = async () => (await style(grid, 'grid-template-columns')).split(' ').length;
  expect(await columns()).toBeGreaterThan(1);
  await grid.evaluate((element) => (element.parentElement.style.width = '140px'));
  expect(await columns()).toBe(1);

  const card = page.locator('.demo-query-container-card');
  expect(await style(card, 'display')).toBe('flex');
  await card.evaluate((element) => (element.closest('.resizer').style.width = '160px'));
  expect(await style(card, 'display')).toBe('block');
});

test('glass, light-dark and gradient-text take effect', async ({ page }) => {
  const blur = await page.locator('.demo-glass').evaluate((element) => {
    const computed = getComputedStyle(element);
    return computed.backdropFilter || computed.webkitBackdropFilter;
  });
  expect(blur).toContain('blur(8px)');
  expect(await style(page.locator('.demo-light-dark').first(), 'background-color')).toBe('rgb(255, 255, 255)');
  expect(await style(page.locator('.demo-light-dark').last(), 'background-color')).toBe('rgb(22, 33, 58)');
  expect(await style(page.locator('.demo-gradient-text'), 'background-clip')).toBe('text');
});

test('tap-target catches clicks outside the control', async ({ page }) => {
  const control = page.locator('.demo-tap-target');
  await control.scrollIntoViewIfNeeded();
  const hit = await control.evaluate((element) => {
    const box = element.getBoundingClientRect();
    return document.elementFromPoint(box.left - 15, box.top + box.height / 2) === element;
  });
  expect(hit).toBe(true);
});

test('popover-transition opens and fully closes', async ({ page }) => {
  const popover = page.locator('#invite');
  await page.getByRole('button', { name: 'Invite someone' }).click();
  await expect(popover).toBeVisible();
  await expect(popover).toHaveCSS('opacity', '1');
  await popover.getByRole('button', { name: 'Got it' }).click();
  await expect(popover).toBeHidden();
});

test('scroll-fade only fades the side with more to see', async ({ page }) => {
  const list = page.locator('.demo-scroll-fade');
  await list.scrollIntoViewIfNeeded();
  test.skip(!(await page.evaluate(() => CSS.supports('animation-timeline', 'scroll()'))), 'Needs scroll-driven animations');
  // How many pixels there are to see above and below.
  const rest = async () => [await style(list, '--scroll-fade-start'), await style(list, '--scroll-fade-end')].map((value) => Math.round(parseFloat(value)));
  const total = await list.evaluate((element) => element.scrollHeight - element.clientHeight);
  await expect.poll(rest).toEqual([0, total]);
  await list.evaluate((element) => element.scrollTo(0, element.scrollHeight));
  await expect.poll(rest).toEqual([total, 0]);
  // Everything fits, so there is nothing to hint at.
  await list.evaluate((element) => element.replaceChildren(element.firstElementChild));
  await expect.poll(rest).toEqual([0, 0]);
});

test('accordion-transition opens to the full height and closes', async ({ page }) => {
  const closed = page.locator('.demo-accordion-transition').last();
  const height = () => closed.evaluate((element) => element.offsetHeight);
  const before = await height();
  await closed.locator('summary').click();
  await expect.poll(height).toBeGreaterThan(before + 40);
  await expect(closed.locator('p')).toBeVisible();
  await closed.locator('summary').click();
  await expect.poll(height).toBe(before);
});

test('line-clamp cuts the text', async ({ page }) => {
  const text = page.locator('.demo-line-clamp');
  expect(await text.evaluate((element) => Math.round(element.offsetHeight / parseFloat(getComputedStyle(element).lineHeight)))).toBe(3);
  expect(await text.evaluate((element) => element.scrollHeight > element.offsetHeight)).toBe(true);
});

test('controls change the example, the code and the CSS', async ({ page }) => {
  const specimen = page.locator('#smooth-shadow');
  await setRange(specimen.locator('[name="distance"]'), 60);
  await setRange(specimen.locator('[name="layers"]'), 1);
  await expect(specimen.locator('.input')).toContainText('smooth-shadow(60px, 0.35, #16213a, 1)');
  await expect(specimen.locator('.output')).toContainText('0 60px 120px rgba(22, 33, 58, 0.35)');
  expect(await style(page.locator('.demo-smooth-shadow'), 'box-shadow')).toContain('0px 60px 120px');
  await specimen.getByRole('button', { name: 'Reset' }).click();
  await expect(specimen.locator('.input')).toContainText('smooth-shadow(40px, 0.35, #16213a, 5)');
});

test('shared links restore settings and ignore bad values', async ({ page }) => {
  await page.goto('/?distance=12&opacity=0.6&color=%23ff0000&layers=2#smooth-shadow');
  await expect(page.locator('#smooth-shadow .input')).toContainText('smooth-shadow(12px, 0.6, #ff0000, 2)');
  await expect(page.locator('#smooth-shadow')).toBeInViewport();
  await page.goto('/?distance=lots&opacity=99&color=%3Cimg%3E&layers=#smooth-shadow');
  await expect(page.locator('#smooth-shadow .input')).toContainText('smooth-shadow(40px, 1, #16213a, 5)');
  await page.goto('/?orient=sideways&pack=end&align=end#box');
  await expect(page.locator('#box .input')).toContainText('box(horizontal, end, end)');
});

test('every recipe shows plain CSS before Sass', async ({ page }) => {
  const order = await page.locator('.specimen').evaluateAll((items) =>
    items.map((item) => [...item.querySelectorAll('pre')].map((pre) => pre.className).join()),
  );
  expect(new Set(order)).toEqual(new Set(['output,input']));
});

test('CSS and Sass share a panel, and the choice is remembered', async ({ page }) => {
  const glass = page.locator('#glass');
  await expect(glass.locator('.output')).toBeVisible();
  await expect(glass.locator('.input')).toBeHidden();
  const button = glass.getByRole('button', { name: 'Sass', exact: true });
  await button.scrollIntoViewIfNeeded();
  const top = () => button.evaluate((element) => Math.round(element.getBoundingClientRect().top));
  const before = await top();
  await button.click();
  expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(2);
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(glass.locator('.input')).toBeVisible();
  await expect(glass.locator('.output')).toBeHidden();
});

test('revealed and gradient text elements are there on paper', async ({ page }) => {
  await page.emulateMedia({ media: 'print' });
  const reveals = page.locator('.demo-scroll-reveal');
  for (let index = 0; index < (await reveals.count()); index++) expect(await style(reveals.nth(index), 'opacity')).toBe('1');
  expect(await style(page.locator('.demo-gradient-text'), 'color')).toBe('rgb(184, 29, 85)');
});

test('copy buttons copy', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chrome lets tests read the clipboard');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Copy glass CSS' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('backdrop-filter: blur(8px) saturate(1.5);');
  await page.locator('#glass').getByRole('button', { name: 'Sass', exact: true }).click();
  await page.getByRole('button', { name: 'Copy glass SCSS' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('.demo {\n  @include glass(#ffffff, 0.55, 8px);\n}');
  await page.locator('#glass').getByRole('button', { name: 'Copy link' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('http://127.0.0.1:4173/?color=%23ffffff&opacity=0.55&blur=8#glass');
});

test('search', async ({ page }) => {
  const search = page.getByRole('searchbox', { name: 'Search recipes' });
  await search.fill('shadow smooth');
  await expect(page.locator('.specimen:visible')).toHaveCount(1);
  await expect(page.locator('#components')).toBeHidden();
  await search.fill('zzz');
  await expect(page.getByText('No recipe matches that')).toBeVisible();
  await search.fill('');
  await expect(page.locator('.specimen:visible')).toHaveCount(await page.locator('.specimen').count());
});

test('phone menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  const link = page.locator('.index').getByRole('link', { name: 'glass' });
  await expect(link).toBeHidden();
  await menu.click();
  await link.click();
  await expect(link).toBeHidden();
  await expect(page.locator('#glass h3')).toBeInViewport();
});

test('dark mode follows the system and remembers a choice', async ({ page }) => {
  const background = () => style(page.locator('body'), 'background-color');
  expect(await background()).toBe('rgb(255, 255, 255)');
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await background()).toBe('rgb(13, 20, 38)');
  await page.getByRole('button', { name: 'Light mode' }).click();
  expect(await background()).toBe('rgb(255, 255, 255)');
  await page.reload();
  expect(await background()).toBe('rgb(255, 255, 255)');
});

test('nothing moves with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('text has enough contrast in both modes', async ({ page }) => {
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme });
    const weak = await page.evaluate(() => {
      const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const luminance = (color) => {
        canvas.fillStyle = color;
        canvas.fillRect(0, 0, 1, 1);
        const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data].map((value) => {
          const channel = value / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const background = (element) => {
        for (let node = element; node; node = node.parentElement) {
          const color = getComputedStyle(node).backgroundColor;
          if (color !== 'rgba(0, 0, 0, 0)') return color;
        }
      };
      return [...document.querySelectorAll('h1, h2, h3, p, a:not(.art a), .art span, button, label span, output, pre, pre b, pre i, .index strong')]
        .filter((element) => element.offsetHeight > 0 && !element.closest('.stage, .welcome'))
        .filter((element) => {
          const [one, two] = [getComputedStyle(element).color, background(element)].map(luminance).sort((a, b) => b - a);
          return (one + 0.05) / (two + 0.05) < 4.5;
        })
        .map((element) => `${element.tagName} ${element.className} ${element.textContent.trim().slice(0, 30)}`);
    });
    expect([...new Set(weak)], colorScheme).toEqual([]);
  }
});
