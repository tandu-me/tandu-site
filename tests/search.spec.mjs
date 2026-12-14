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
