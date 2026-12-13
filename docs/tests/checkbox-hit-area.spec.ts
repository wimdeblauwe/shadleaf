import {expect, test} from '@playwright/test';
import {openShowcase, skins} from './showcase';
import {hitArea} from './hit-area';

// A checkbox and a radio button are at least 44 by 44 pixels to hit on a coarse pointer (the input's invisible ::after,
// which every engine hit-tests on an appearance: none input), and look the same.

const checkbox = '[data-scenario="checkbox--default"] .checkbox';
const radio = '[data-scenario="radio-group--default"] .radio-group-item';

for (const skin of skins) {
  test.describe(`${skin} on a touch screen`, () => {
    test.use({hasTouch: true});

    test('a checkbox and a radio button are at least 44 by 44 pixels to hit', async ({page}) => {
      await openShowcase(page, skin, 'light');
      for (const selector of [checkbox, radio]) {
        const area = await hitArea(page, selector);
        expect(area.position, selector).toBe('absolute');
        expect(area.width, selector).toBeGreaterThanOrEqual(44);
        expect(area.height, selector).toBeGreaterThanOrEqual(44);
        expect(area.visible.width, selector).toBeLessThan(44);
      }
    });

    test('a tap just above a checkbox without a label around it checks it', async ({page}) => {
      await openShowcase(page, skin, 'light');
      const input = page.locator('#checkbox-notify');
      await input.scrollIntoViewIfNeeded();
      const box = (await input.boundingBox())!;
      await page.touchscreen.tap(box.x + box.width / 2, box.y - 8);
      await expect(input).toBeChecked();
    });
  });
}

test.describe('with a mouse', () => {
  test('the hit area is the visible box', async ({page}) => {
    await openShowcase(page, 'vega', 'light');
    expect((await hitArea(page, checkbox)).content).toBe('none');
    expect((await hitArea(page, radio)).content).toBe('none');
  });
});
