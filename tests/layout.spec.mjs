// Layout rules that a screenshot at three widths does not hold: sizes
// between the approved widths.
import { test, expect } from '@playwright/test';

// The home hero chat: the phone stops growing at 360 px, so the box around
// it must stop growing too, or an empty area grows above the phone.
for (const width of [390, 511, 768, 1000]) {
  test(`hero chat has no gap above the phone at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/', { waitUntil: 'load' });
    const gap = await page.evaluate(() => {
      const box = document.querySelector('.hero-chat').getBoundingClientRect();
      const phone = document.querySelector('.hero-chat .phone').getBoundingClientRect();
      return phone.top - box.top;
    });
    expect(gap).toBeLessThan(160);
  });
}
