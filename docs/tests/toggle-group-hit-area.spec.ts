import {expect, test} from '@playwright/test';
import {openShowcase, skins} from './showcase';
import {hitArea, hits} from './hit-area';

// A toggle and a toggle group's items below lg are at least 44 by 44 pixels to hit on a coarse pointer, through their
// input's invisible ::after. The items of a joined group (spacing="0") only grow across the group, so none takes a tap
// on the edge of its neighbour.

const toggle = '[data-scenario="toggle--default"] .toggle-input';
const spaced = '[data-scenario="toggle-group--default"] .toggle-group-item:first-child > .toggle-input';
const joined = '[data-scenario="toggle-group--spacing"] .toggle-group[data-spacing="0"]';
const vertical = '[data-scenario="toggle-group--vertical"] .toggle-group';

for (const skin of skins) {
  test.describe(`${skin} on a touch screen`, () => {
    test.use({hasTouch: true});

    test('a toggle and a spaced item are at least 44 by 44 pixels to hit', async ({page}) => {
      await openShowcase(page, skin, 'light');
      for (const selector of [toggle, spaced]) {
        const area = await hitArea(page, selector);
        expect(area.position, selector).toBe('absolute');
        expect(area.height, selector).toBeGreaterThanOrEqual(44);
        expect(area.width, selector).toBeGreaterThanOrEqual(44);
        expect(area.visible.height, selector).toBeLessThan(44);
      }
    });

    test('joined items grow across the group only', async ({page}) => {
      await openShowcase(page, skin, 'light');
      const row = await hitArea(page, `${joined} > .toggle-group-item:nth-child(2) > .toggle-input`);
      expect(row.height).toBeGreaterThanOrEqual(44);
      expect(row.width).toBeCloseTo(row.visible.width, 0);

      const column = await hitArea(page, `${vertical} > .toggle-group-item:nth-child(2) > .toggle-input`);
      expect(column.height).toBeCloseTo(column.visible.height, 0);
    });

    test('a tap on the edge of a joined item presses that item, not its neighbour', async ({page}) => {
      await openShowcase(page, skin, 'light');
      // 2 pixels inside the first item's end edge, and inside the first vertical item's bottom edge.
      expect(await hits(page, `${joined} > .toggle-group-item:first-child > .toggle-input`, 'end', 'centre', -2))
          .toBe(true);
      expect(await hits(page, `${vertical} > .toggle-group-item:first-child > .toggle-input`, 'centre', 'bottom', -2))
          .toBe(true);
    });
  });
}

test.describe('with a mouse', () => {
  test('the hit area is the visible toggle', async ({page}) => {
    await openShowcase(page, 'vega', 'light');
    expect((await hitArea(page, toggle)).content).toBe('none');
    expect((await hitArea(page, spaced)).content).toBe('none');
  });
});
