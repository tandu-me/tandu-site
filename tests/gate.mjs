// npm run gate: the checks before a branch lands (SITE.md, "Delivery").
//   1. astro build
//   2. html-validate on dist/, and a check of the links between pages
//   3. the nginx routes in the image (tests/routes.sh, needs Docker)
//   4. screenshots of each page at 390/768/1280 against tests/screens/
// --screens-only runs 1 and 4; --update writes the screenshots as approved.
import { spawn } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './lib/static.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const args = process.argv.slice(2);
const screensOnly = args.includes('--screens-only');
const update = args.includes('--update');

function run(cmd, cmdArgs) {
  return new Promise((ok) => {
    const p = spawn(cmd, cmdArgs, { cwd: root, stdio: 'inherit' });
    p.on('close', (code) => ok(code ?? 1));
  });
}
function fail(step) {
  console.error(`\ngate: FAILED at ${step}`);
  process.exit(1);
}
async function files(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await files(p)));
    else out.push(p);
  }
  return out;
}

// A link to a path of the site must open a file in dist/ (the nginx lookup:
// the file, or its index.html). /faq and /en/faq are nginx routes.
async function checkLinks(htmlFiles) {
  const routes = new Set(['/faq', '/en/faq']);
  let bad = 0;
  for (const f of htmlFiles) {
    const html = await readFile(f, 'utf8');
    for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (!url.startsWith('/') || url.startsWith('//')) continue;
      const path = decodeURIComponent(url.split(/[?#]/)[0]);
      if (routes.has(path)) continue;
      const p = join(dist, path);
      if (!isFile(p) && !isFile(join(p, 'index.html'))) {
        console.error(`broken link in ${relative(dist, f)}: ${url}`);
        bad++;
      }
    }
  }
  return bad;
}
function isFile(p) {
  try { return statSync(p).isFile(); } catch { return false; }
}

console.log('gate 1/4: astro build');
if (await run('npx', ['astro', 'build'])) fail('astro build');

if (!screensOnly) {
  console.log('\ngate 2/4: html-validate and links');
  const html = (await files(dist)).filter((f) => f.endsWith('.html'));
  if (await run('npx', ['html-validate', ...html.map((f) => relative(root, f))])) fail('html-validate');
  const bad = await checkLinks(html);
  if (bad) fail(`the link check (${bad} broken)`);
  console.log(`links: ${html.length} pages, no broken links`);

  console.log('\ngate 3/4: nginx routes');
  if (await run('bash', ['tests/routes.sh'])) fail('the nginx routes');
}

console.log(`\ngate 4/4: screenshots and layout${update ? ' (update)' : ''}`);
const server = await serve(dist, 19404);
const code = await run('npx', ['playwright', 'test', ...(update ? ['--update-snapshots'] : [])]);
server.close();
if (code) fail('the screenshots or the layout (the diffs are in test-results/)');
console.log('\ngate: all passed');
