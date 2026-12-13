// Capture the live Wix pages as the 1:1 reference: a full-page screenshot,
// the HTML, and a JSON dump of every visible element's box and style, at the
// three gate widths. Output goes to tests/wix-reference/ (git-ignored).
// Usage: node tests/capture-wix.mjs [page ...]
import { chromium, devices } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const OUT = new URL('./wix-reference/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const PAGES = { home: '/', 'how-it-works': '/how-it-works', faq: '/FAQ', 'the-team': '/the-team', 'the-manifest': '/the-manifest' };
const WIDTHS = { 390: 844, 768: 1024, 1280: 800 };
const only = process.argv.slice(2);

const dump = () => {
  const out = [];
  const vis = (el) => { const s = getComputedStyle(el); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0; };
  for (const el of document.querySelectorAll('body *')) {
    if (!vis(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    const s = getComputedStyle(el);
    const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();
    const tag = el.tagName.toLowerCase();
    const media = ['img', 'svg', 'iframe', 'video', 'wow-image', 'a', 'button'].includes(tag);
    const bg = s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none';
    if (!text && !media && !bg && s.borderTopWidth === '0px') continue;
    out.push({
      tag, id: el.id || undefined, text: text || undefined,
      x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height),
      font: text ? `${s.fontWeight} ${s.fontSize}/${s.lineHeight} ${s.fontFamily}` : undefined,
      ls: text && s.letterSpacing !== 'normal' ? s.letterSpacing : undefined,
      color: text ? s.color : undefined, align: text ? s.textAlign : undefined, dir: text ? s.direction : undefined,
      bg: bg ? `${s.backgroundColor} ${s.backgroundImage !== 'none' ? s.backgroundImage.slice(0, 200) : ''}`.trim() : undefined,
      radius: s.borderRadius !== '0px' ? s.borderRadius : undefined,
      border: s.borderTopWidth !== '0px' ? `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}` : undefined,
      shadow: s.boxShadow !== 'none' ? s.boxShadow : undefined,
      href: el.getAttribute('href') || undefined,
      src: el.currentSrc || el.getAttribute('src') || undefined,
      fit: tag === 'img' ? `${s.objectFit} ${s.objectPosition}` : undefined,
    });
  }
  return out;
};

const browser = await chromium.launch();
for (const [w, h] of Object.entries(WIDTHS)) {
  const ctx = await browser.newContext(
    +w < 768 ? { ...devices['iPhone 13'], viewport: { width: +w, height: h } } : { viewport: { width: +w, height: h }, deviceScaleFactor: 1 },
  );
  for (const [name, path] of Object.entries(PAGES)) {
    if (only.length && !only.includes(name)) continue;
    const page = await ctx.newPage();
    await page.goto('https://www.tandu.me' + path, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(3000);
    // Scroll through the page so lazy images load, then back to the top.
    for (let i = 0; i < 40; i++) {
      const done = await page.evaluate(() => { scrollBy(0, innerHeight * 0.7); return innerHeight + scrollY >= document.body.scrollHeight - 2; });
      await page.waitForTimeout(250);
      if (done) break;
    }
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}${name}-${w}.png`, fullPage: true });
    writeFileSync(`${OUT}${name}-${w}.json`, JSON.stringify(await page.evaluate(dump), null, 0).replace(/\},\{/g, '},\n{'));
    writeFileSync(`${OUT}${name}-${w}.html`, await page.content());
    console.log('captured', name, w);
    await page.close();
  }
  await ctx.close();
}
await browser.close();
