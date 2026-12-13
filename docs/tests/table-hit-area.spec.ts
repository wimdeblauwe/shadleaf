import {expect, test} from '@playwright/test';
import {openShowcase, skins} from './showcase';
import {hits} from './hit-area';

// On a coarse pointer the hit area of a button in a table's last column grows from its end edge only, and in the last
// row from its bottom edge only, so it does not stick out of the scrolling container and make a table that fits scroll.

const scenario = '[data-scenario="table--row-actions"]';
const lastRow = `${scenario} tbody > tr:last-child > td:last-child .button`;

for (const skin of skins) {
  test.describe(`${skin} on a touch screen`, () => {
    test.use({hasTouch: true});

    test('a button in the last cell grows inwards only, and the table does not scroll', async ({page}) => {
      await openShowcase(page, skin, 'light');
      // Beyond the end and the bottom edge: not the button. Before the start and the top edge: still the button.
      expect(await hits(page, lastRow, 'end', 'centre', 3)).toBe(false);
      expect(await hits(page, lastRow, 'centre', 'bottom', 3)).toBe(false);
      expect(await hits(page, lastRow, 'start', 'centre', 3)).toBe(true);
      expect(await hits(page, lastRow, 'centre', 'top', 3)).toBe(true);

      const overflow = await page.locator(`${scenario} .table-container`).evaluate(container => ({
        x: container.scrollWidth - container.clientWidth,
        y: container.scrollHeight - container.clientHeight,
      }));
      expect(overflow).toEqual({x: 0, y: 0});
    });
  });
}
