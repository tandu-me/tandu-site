// Where the store buttons go (SITE.md, "Campaign links on the site"). The
// prod host is served from the local dist/ through a route, so the script
// sees the host www.tandu.me.
import { test, expect } from '@playwright/test';

const PHONE = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const COMPUTER = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

async function open(browser, ua, url, local) {
  const context = await browser.newContext({ userAgent: ua });
  const page = await context.newPage();
  await page.route('https://www.tandu.me/**', async (route) => {
    const u = new URL(route.request().url());
    const res = await page.request.fetch(local + u.pathname + u.search);
    await route.fulfill({ response: res });
  });
  await page.goto(url);
  const stores = await page.locator('a[data-store]').evaluateAll((as) => as.map((a) => a.href));
  const faq = await page.locator('header a[href^="/FAQ"]').first().getAttribute('href').catch(() => null);
  await context.close();
  return { stores, faq };
}

test('a phone on the prod site goes through the site code', async ({ browser, baseURL }) => {
  for (const ua of [PHONE, IPHONE]) {
    const { stores } = await open(browser, ua, 'https://www.tandu.me/', baseURL);
    expect(stores.length).toBeGreaterThan(0);
    for (const h of stores) expect(h).toBe('https://go.tandu.me/BWKigxD/install');
  }
});

test('a computer on the prod site keeps the store links', async ({ browser, baseURL }) => {
  const { stores } = await open(browser, COMPUTER, 'https://www.tandu.me/', baseURL);
  for (const h of stores) expect(h).toMatch(/^https:\/\/(play\.google\.com|apps\.apple\.com)\//);
});

test('a code in the URL wins over the site code, and stays on internal links', async ({ browser, baseURL }) => {
  const { stores, faq } = await open(browser, PHONE, 'https://www.tandu.me/?c=K7QX4M', baseURL);
  for (const h of stores) expect(h).toBe('https://go.tandu.me/K7QX4M/install');
  expect(faq).toContain('c=K7QX4M');
});

test('the site code does not go on internal links', async ({ browser, baseURL }) => {
  const { faq } = await open(browser, PHONE, 'https://www.tandu.me/', baseURL);
  expect(faq).toBe('/FAQ');
});

test('a phone on another host keeps the store links', async ({ browser, baseURL }) => {
  const { stores } = await open(browser, PHONE, baseURL + '/', baseURL);
  for (const h of stores) expect(h).toMatch(/^https:\/\/(play\.google\.com|apps\.apple\.com)\//);
});
