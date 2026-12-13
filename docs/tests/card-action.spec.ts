import {expect, test, type Page} from '@playwright/test';
import {openShowcase, skins} from './showcase';

// A card action beside a title alone lines up with the title: both are centred in one row. Beside a title and a
// description it spans both and sits at the top.

const centres = (page: Page, scenario: string) => page.locator(`[data-scenario="${scenario}"] .card-header`).evaluate(
    header => {
      const centre = (selector: string) => {
        const box = header.querySelector(selector)!.getBoundingClientRect();
        return {top: box.top, middle: box.top + box.height / 2};
      };
      return {title: centre('.card-title'), action: centre('.card-action')};
    });

for (const skin of skins) {
  test.describe(skin, () => {
    test('an action beside a title alone is centred on the title', async ({page}) => {
      await openShowcase(page, skin, 'light');
      const {title, action} = await centres(page, 'card--action');
      expect(Math.abs(title.middle - action.middle)).toBeLessThanOrEqual(1);
    });

    test('an action beside a title that wraps above its height stays at the top', async ({page}) => {
      await openShowcase(page, skin, 'light');
      await page.locator('[data-scenario="card--action"] .card-title').evaluate(title => {
        title.textContent = 'A title long enough to wrap onto several lines beside the action button';
      });
      const {title, action} = await centres(page, 'card--action');
      expect(Math.abs(title.top - action.top)).toBeLessThanOrEqual(1);
    });

    test('an action beside a title and a description is at the top', async ({page}) => {
      await openShowcase(page, skin, 'light');
      const {title, action} = await centres(page, 'card--default');
      expect(Math.abs(title.top - action.top)).toBeLessThanOrEqual(1);
    });
  });
}
