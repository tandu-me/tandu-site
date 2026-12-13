// Renders the five English "how it works" mockups from template.html and
// steps.json into src/assets/how-it-works/en/step-N.png (1132x2158, the size
// of the Hebrew ones). Run from the repo root: node tools/hiw-en/render.mjs
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const root = fileURLToPath(new URL("../../", import.meta.url));
const TYPES = { ".html": "text/html", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2" };

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
  try {
    const body = await readFile(join(root, path));
    res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}`;

const steps = JSON.parse(await readFile(join(root, "tools/hiw-en/steps.json"), "utf8"));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1132, height: 2158 } });
for (let n = 1; n <= steps.length; n++) {
  await page.goto(`${base}/tools/hiw-en/template.html?step=${n}`);
  await page.waitForSelector("body[data-ready]");
  const ready = await page.getAttribute("body", "data-ready");
  if (ready !== "ok") throw new Error(`step ${n}: ${ready}; shorten its chat in steps.json`);
  const out = join(root, `src/assets/how-it-works/en/step-${n}.png`);
  await page.screenshot({ path: out, omitBackground: true });
  console.log(out);
}
await browser.close();
server.close();
