// What Google reads on the home pages: the title and the structured data
// (SITE.md, "Search").
import { test, expect } from '@playwright/test';

for (const path of ['/', '/en']) {
  test(`home ${path} has the site, company and app as JSON-LD`, async ({ page }) => {
    await page.goto(path);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(blocks).toHaveLength(1);
    const graph = JSON.parse(blocks[0])['@graph'];
    expect(graph.map((n) => n['@type'])).toEqual(['WebSite', 'Organization', 'MobileApplication']);
    for (const n of graph) expect(n.alternateName).toContain('Tandu');
    const org = graph[1];
    expect(org.sameAs).toEqual(expect.arrayContaining([
      expect.stringContaining('play.google.com'), expect.stringContaining('apps.apple.com'),
    ]));
    expect(org.sameAs.some((u) => /^https:\/\/www\.facebook\.com\/?$/.test(u))).toBe(false);
    expect(org).toMatchObject({ taxID: '517374344', email: 'contact@tandu.me', address: { postalCode: '9988500', addressCountry: 'IL' } });
    const logo = await page.request.get(org.logo.replace('https://www.tandu.me', ''));
    expect(logo.ok()).toBe(true);
  });
}

test('the Hebrew home title says שידוכים', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/שידוכים/);
});

test('other pages have no JSON-LD', async ({ page }) => {
  await page.goto('/FAQ');
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});

test('the canonical address and the sitemap are on www.tandu.me', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.tandu.me');
  const sitemap = await (await page.request.get('/sitemap.xml')).text();
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(locs.length).toBeGreaterThan(0);
  for (const loc of locs) expect(loc.startsWith('https://www.tandu.me')).toBe(true);
  expect(await (await page.request.get('/robots.txt')).text()).toContain('Sitemap: https://www.tandu.me/sitemap.xml');
});

// The footer names the company on every page: Google Ads checks for a
// visible business identity (tandu-general#285).
for (const [path, name] of [['/', 'Tandu Me בע"מ'], ['/en/FAQ', 'Tandu Me LTD'], ['/the-manifest', 'ח.פ. 517374344']]) {
  test(`the footer of ${path} shows the company details`, async ({ page }) => {
    await page.goto(path);
    const company = page.locator('footer .company');
    await expect(company).toContainText(name);
    await expect(company).toContainText('517374344');
    await expect(company).toContainText('9988500');
    await expect(company.locator('a')).toHaveAttribute('href', 'mailto:contact@tandu.me');
    await expect(page.locator('footer a[href*="facebook.com"]')).toHaveCount(0);
  });
}

// Google shows a favicon in search results and ads only when it is square
// and 48 px or a multiple of it. A favicon that breaks this shows a globe.
test('the favicons are square, and /favicon.ico is an icon', async ({ page }) => {
  await page.goto('/');
  const icons = await page.locator('link[rel="icon"][type="image/png"]').evaluateAll((ls) => ls.map((l) => ({ href: l.href, sizes: l.getAttribute('sizes') })));
  expect(icons.length).toBeGreaterThan(0);
  for (const { href, sizes } of icons) {
    const size = await page.evaluate(async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      return { w: img.naturalWidth, h: img.naturalHeight };
    }, href);
    expect(size.w).toBe(size.h);
    expect(size.w % 48).toBe(0);
    expect(sizes).toBe(`${size.w}x${size.h}`);
  }
  const ico = await page.request.get('/favicon.ico', { maxRedirects: 0 });
  expect(ico.status()).toBe(200);
  expect([...(await ico.body()).subarray(0, 4)]).toEqual([0, 0, 1, 0]);
});
