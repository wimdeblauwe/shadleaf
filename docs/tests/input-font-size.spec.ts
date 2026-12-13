import {expect, test, type Page} from '@playwright/test';
import {openShowcase, skins} from './showcase';

// iOS Safari zooms the page in when a form control with text under 16px gets the focus. On a coarse pointer every
// control that takes the focus to type or pick is at least 16px in every skin, also wider than md (an iPad); a fine
// pointer keeps the skin's own size.

const controls = ['.input', '.textarea', '.input-group-input', '.input-group-textarea', '.native-select', '.select',
  '.combobox-input', '.combobox-select', '.calendar-select'];

const fontSizes = (page: Page) => page.evaluate(controls => Object.fromEntries(controls.map(selector => [selector,
  [...document.querySelectorAll(selector)].map(element => parseFloat(getComputedStyle(element).fontSize))])), controls);

for (const skin of skins) {
  test.describe(`${skin} on a touch screen`, () => {
    test.use({hasTouch: true});

    test('every text-entry control is at least 16px, wider than md too', async ({page}) => {
      await openShowcase(page, skin, 'light');
      expect(await page.evaluate(() => matchMedia('(pointer: coarse) and (width >= 48rem)').matches)).toBe(true);
      for (const [selector, sizes] of Object.entries(await fontSizes(page))) {
        expect(sizes.length, selector).toBeGreaterThan(0);
        expect(Math.min(...sizes), selector).toBeGreaterThanOrEqual(16);
      }
    });

    test('the text of a select still fits its height', async ({page}) => {
      await openShowcase(page, skin, 'light');
      const overflowing = await page.evaluate(() => [
        ...document.querySelectorAll('.native-select:not([multiple]), .select, .combobox-select:not([multiple])'),
      ].flatMap(element => {
        const style = getComputedStyle(element);
        const height = element.getBoundingClientRect().height;
        if (!height) return [];
        const room = height - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
            - parseFloat(style.borderTopWidth) - parseFloat(style.borderBottomWidth);
        return parseFloat(style.lineHeight) > room + 0.5 ? [`${element.className} ${style.lineHeight} in ${room}px`] : [];
      }));
      expect(overflowing).toEqual([]);
    });
  });
}

test.describe('with a mouse', () => {
  test('the skin keeps its own size', async ({page}) => {
    await openShowcase(page, 'vega', 'light');
    const sizes = await fontSizes(page);
    expect(sizes['.native-select'][0]).toBe(14);
    expect(sizes['.input'][0]).toBe(14);
  });

  test('mira keeps the 10px of its small native select', async ({page}) => {
    await openShowcase(page, 'mira', 'light');
    const size = await page.evaluate(() => getComputedStyle(
        document.querySelector('.native-select-wrapper[data-size="sm"] > .native-select')!).fontSize);
    expect(size).toBe('10px');
  });
});
