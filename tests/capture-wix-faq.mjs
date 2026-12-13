// Open each FAQ item on the live Wix page and record the answer text and
// style (the answers are not in the HTML until opened). Writes
// tests/wix-reference/faq-answers.json and faq-open-1280.png.
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const OUT = new URL('./wix-reference/', import.meta.url).pathname;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto('https://www.tandu.me/FAQ', { waitUntil: 'load' });
await page.waitForTimeout(3000);
const buttons = page.locator('button[aria-expanded]');
const n = await buttons.count();
const out = [];
for (let i = 0; i < n; i++) {
  const b = buttons.nth(i);
  const q = (await b.innerText()).trim();
  await b.click();
  await page.waitForTimeout(800);
  const id = await b.getAttribute('aria-controls');
  const a = await page.evaluate((id) => {
    const el = document.getElementById(id);
    if (!el) return null;
    const leaves = [...el.querySelectorAll('*')].filter((e) => e.children.length === 0 && e.textContent.trim());
    const st = leaves[0] ? getComputedStyle(leaves[0]) : null;
    const r = el.getBoundingClientRect();
    return { html: el.innerHTML, text: el.innerText, font: st && `${st.fontWeight} ${st.fontSize}/${st.lineHeight} ${st.fontFamily} ${st.color}`, box: [r.left, r.top + scrollY, r.width, r.height] };
  }, id);
  out.push({ q, a });
  if (i === 0) await page.screenshot({ path: OUT + 'faq-open-1280.png', fullPage: true });
  await b.click();
  await page.waitForTimeout(500);
}
writeFileSync(OUT + 'faq-answers.json', JSON.stringify(out, null, 1));
await browser.close();
