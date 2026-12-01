import {expect, test, type Page} from '@playwright/test';
import previews from '../src/generated/previews.json' with {type: 'json'};
import {combinations, openShowcase} from './showcase';
import {openFixture} from './fixture';

// sl:code-block: js/components/code-block.js shows the copy button when the Clipboard API is there, and a click copies
// the text, shows a check mark and says "Copied" for a moment. On the showcase (localhost, a secure context), in every
// skin and theme: the button shows on hover and keyboard focus only, copies the text, and the text scrolls or wraps.
// In fixture pages: no button without Alpine, nor outside a secure context (the fixture's origin is plain http).

type Scenario = { id: string, html: string };
const scenarios = previews.scenarios as Scenario[];
const html = (id: string) => scenarios.find(scenario => scenario.id === id)!.html;

const scenario = (page: Page, id: string) => page.locator(`[data-scenario="${id}"]`);

for (const {skin, theme} of combinations) {
  test.describe(`${skin}, ${theme}`, () => {
    test.beforeEach(async ({page, context}) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await openShowcase(page, skin, theme);
    });

    test('the copy button shows on hover and copies the text', async ({page}) => {
      const block = scenario(page, 'code-block--default').locator('.code-block');
      const button = block.getByRole('button', {name: 'Copy'});
      await expect(button).toBeAttached();
      await page.mouse.move(0, 0);
      await expect(button).toHaveCSS('opacity', '0');

      await block.hover();
      await expect(button).toHaveCSS('opacity', '1');
      await button.click();
      await expect(button).toHaveAttribute('data-copied', 'true');
      await expect(block.getByRole('status')).toHaveText('Copied');
      expect(await page.evaluate(() => navigator.clipboard.readText()))
          .toBe(await block.locator('code').textContent());
      expect(await page.evaluate(() => navigator.clipboard.readText()))
          .toContain('at com.example.orders.OrderService.submit(OrderService.java:42)');

      await expect(button).not.toHaveAttribute('data-copied', /.*/, {timeout: 4000});
      await expect(block.getByRole('status')).toHaveText('');
    });

    test('Tab reaches the text and then the copy button, which shows', async ({page}) => {
      const block = scenario(page, 'code-block--default').locator('.code-block');
      const button = block.getByRole('button', {name: 'Copy'});
      await page.mouse.move(0, 0);
      await block.locator('.code-block-content').focus();
      await page.keyboard.press('Tab');
      await expect(button).toBeFocused();
      await expect(button).toHaveCSS('opacity', '1');
    });

    test('long lines scroll, or wrap with wrap', async ({page}) => {
      await page.setViewportSize({width: 480, height: 800});
      const overflows = (id: string) => scenario(page, id).locator('.code-block-content')
          .evaluate(pre => pre.scrollWidth > pre.clientWidth);
      expect(await overflows('code-block--default')).toBe(true);
      expect(await overflows('code-block--wrap')).toBe(false);
    });

    test('copy="false" has no button', async ({page}) => {
      await expect(scenario(page, 'code-block--no-copy').locator('.code-block-copy')).toHaveCount(0);
    });
  });
}

test('without Alpine there is no copy button', async ({page}) => {
  await openFixture(page, html('code-block--default'), {alpine: false});
  await expect(page.locator('.code-block-copy')).toBeHidden();
});

test('outside a secure context there is no copy button', async ({page}) => {
  const messages = await openFixture(page, html('code-block--default'));
  await expect(page.locator('.code-block')).toBeVisible();
  // slCodeBlock has started (Alpine gave the block its data), and found no Clipboard API.
  await page.waitForFunction(() => '_x_dataStack' in document.querySelector('.code-block')!);
  expect(await page.evaluate(() => window.isSecureContext)).toBe(false);
  await expect(page.locator('.code-block-copy')).toBeHidden();
  expect(messages).toEqual([]);
});
