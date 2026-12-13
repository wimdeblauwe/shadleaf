import {expect, test} from '@playwright/test';
import {openShowcase, skins} from './showcase';
import {hitArea} from './hit-area';

// Every button size below lg and icon-lg looks as it is but is at least 44 by 44 pixels to hit on a coarse pointer (an
// invisible ::after); a fine pointer keeps the visible box, and lg and icon-lg need nothing.

const sizes = '[data-scenario="button--icon-sizes"]';
const textSizes = '[data-scenario="button--sizes"]';
const iconSm = `${sizes} .button[data-size="icon-sm"]`;

for (const skin of skins) {
  test.describe(`${skin} on a touch screen`, () => {
    test.use({hasTouch: true});

    test('an icon-sm button is at least 44 by 44 pixels to hit, and looks the same', async ({page}) => {
      await openShowcase(page, skin, 'light');
      expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);
      const area = await hitArea(page, iconSm);

      expect(area.position).toBe('absolute');
      expect(area.width).toBeGreaterThanOrEqual(44);
      expect(area.height).toBeGreaterThanOrEqual(44);
      expect(area.visible.width).toBeLessThan(44);
    });

    test('a tap just outside the visible button presses it', async ({page}) => {
      await openShowcase(page, skin, 'light');
      const button = page.locator(iconSm);
      await button.evaluate(element => {
        element.addEventListener('click', () => element.setAttribute('data-pressed', 'true'));
      });
      await button.scrollIntoViewIfNeeded();
      const box = (await button.boundingBox())!;
      // Above the button, where its neighbours are not: 4 pixels beyond the visible edge, inside the 44.
      await page.touchscreen.tap(box.x + box.width / 2, box.y - 4);
      await expect(button).toHaveAttribute('data-pressed', 'true');
    });

    test('icon-xs and icon reach 44 pixels too, icon-lg is left alone', async ({page}) => {
      await openShowcase(page, skin, 'light');
      for (const size of ['icon-xs', 'icon']) {
        const area = await hitArea(page, `${sizes} .button[data-size="${size}"]`);
        expect(area.height, size).toBeGreaterThanOrEqual(44);
      }
      const large = await hitArea(page, `${sizes} .button[data-size="icon-lg"]`);
      expect(large.content).toBe('none');
    });

    test('text buttons below lg are 44 pixels high to hit, lg is left alone', async ({page}) => {
      await openShowcase(page, skin, 'light');
      for (const size of ['xs', 'sm']) {
        const area = await hitArea(page, `${textSizes} .button[data-size="${size}"]`);
        expect(area.height, size).toBeGreaterThanOrEqual(44);
        expect(area.visible.height, size).toBeLessThan(44);
      }
      const regular = await hitArea(page, `${textSizes} .button:not([data-size])`);
      expect(regular.height).toBeGreaterThanOrEqual(44);
      const large = await hitArea(page, `${textSizes} .button[data-size="lg"]`);
      expect(large.content).toBe('none');
    });
  });
}

test.describe('with a mouse', () => {
  test('the hit area is the visible button', async ({page}) => {
    await openShowcase(page, 'vega', 'light');
    expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(false);
    expect((await hitArea(page, iconSm)).content).toBe('none');
    expect((await hitArea(page, `${textSizes} .button[data-size="sm"]`)).content).toBe('none');

    const button = page.locator(iconSm);
    await button.evaluate(element => {
      element.addEventListener('click', () => element.setAttribute('data-pressed', 'true'));
    });
    await button.scrollIntoViewIfNeeded();
    const box = (await button.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y - 4);
    await expect(button).not.toHaveAttribute('data-pressed', 'true');
  });
});
