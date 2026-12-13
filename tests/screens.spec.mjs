// Each page in each language at 390, 768 and 1280 px, compared with the
// approved screenshots in tests/screens/. Reduced motion shows each
// animation in its final state, and the comparison stops CSS animations.
import { test, expect } from '@playwright/test';

const pages = {
  home: { he: '/', en: '/en' },
  'how-it-works': { he: '/how-it-works', en: '/en/how-it-works' },
  faq: { he: '/FAQ', en: '/en/FAQ' },
  'the-team': { he: '/the-team', en: '/en/the-team' },
  'the-manifest': { he: '/the-manifest' },
};
const sizes = [[390, 844], [768, 1024], [1280, 800]];

for (const [name, langs] of Object.entries(pages)) {
  for (const [lang, path] of Object.entries(langs)) {
    for (const [width, height] of sizes) {
      test(`${lang} ${name} ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto(path, { waitUntil: 'load' });
        // Scroll to the end, so lazy images load, then back to the top.
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += innerHeight) {
            scrollTo(0, y);
            await new Promise((ok) => setTimeout(ok, 50));
          }
          scrollTo(0, 0);
          await Promise.all([...document.images].map((i) => i.complete || new Promise((ok) => { i.onload = i.onerror = ok; })));
          await document.fonts.ready;
        });
        await expect(page).toHaveScreenshot(`${lang}-${name}-${width}.png`, { fullPage: true, timeout: 30000 });
      });
    }
  }
}
