import type {Page} from '@playwright/test';

// The touch hit area of a control: the invisible ::after that button.css, toggle.css, checkbox.css and radio-group.css
// give it on a coarse pointer, next to the box it shows.
export const hitArea = (page: Page, selector: string) => page.evaluate(selector => {
  const element = document.querySelector(selector)!;
  const visible = element.getBoundingClientRect();
  const after = getComputedStyle(element, '::after');
  return {
    visible: {width: visible.width, height: visible.height},
    content: after.content,
    width: parseFloat(after.width),
    height: parseFloat(after.height),
    position: after.position,
  };
}, selector);

// Whether a point, in pixels from the element's visible box, is on the element (or its ::after) for hit testing.
export const hits = (page: Page, selector: string, x: 'start' | 'centre' | 'end', y: 'top' | 'centre' | 'bottom',
                     offset: number) => page.evaluate(({selector, x, y, offset}) => {
  const element = document.querySelector(selector)!;
  element.scrollIntoView({block: 'center', inline: 'center'});
  const box = element.getBoundingClientRect();
  const rtl = getComputedStyle(element).direction === 'rtl';
  const px = x === 'centre' ? box.left + box.width / 2
      : (x === 'end') !== rtl ? box.right + offset : box.left - offset;
  const py = y === 'centre' ? box.top + box.height / 2 : y === 'bottom' ? box.bottom + offset : box.top - offset;
  return document.elementFromPoint(px, py) === element;
}, {selector, x, y, offset});
