// npm run gate: the checks before a branch lands (SITE.md, "Delivery").
//   1. astro build
//   2. html-validate on dist/, and a check of the links between pages
//   3. the nginx routes in the image (tests/routes.sh, needs Docker)
//   4. screenshots of each page at 390/768/1280 against tests/screens/, and
//      the layout and search tests, in the Playwright container (needs Docker)
// --screens-only runs 1 and 4; --update writes the screenshots as approved.
// --no-docker runs 1 and 2 and finds the Git bash (the Windows check in
// .github/workflows/windows.yml; GitHub's Windows runner has no Linux Docker).
// It runs on macOS and on Windows (ELIANA.md).
import { spawn, spawnSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const args = process.argv.slice(2);
const screensOnly = args.includes('--screens-only');
const update = args.includes('--update');
const noDocker = args.includes('--no-docker');

const windows = process.platform === 'win32';

// On Windows, npx is a .cmd file, and Node starts a .cmd file only in a shell.
function run(cmd, cmdArgs) {
  return new Promise((ok) => {
    const p = spawn(cmd, cmdArgs, { cwd: root, stdio: 'inherit', shell: windows && cmd === 'npx' });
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

// The bash of Git for Windows. A bare `bash` on Windows can start the WSL
// bash, which has no Docker and no Windows paths.
function bash() {
  if (!windows) return 'bash';
  const out = spawnSync('git', ['--exec-path'], { encoding: 'utf8' }).stdout.trim();
  const p = join(out, '..', '..', '..', 'bin', 'bash.exe');
  if (!existsSync(p)) fail(`the nginx routes: no Git bash at ${p}`);
  return p;
}

// The Playwright image has the same version as @playwright/test.
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const image = `mcr.microsoft.com/playwright:v${pkg.devDependencies['@playwright/test']}-noble`;

console.log('gate 1/4: astro build');
if (await run('npx', ['astro', 'build'])) fail('astro build');

if (!screensOnly) {
  console.log('\ngate 2/4: html-validate and links');
  const html = (await files(dist)).filter((f) => f.endsWith('.html'));
  if (await run('npx', ['html-validate', ...html.map((f) => relative(root, f))])) fail('html-validate');
  const bad = await checkLinks(html);
  if (bad) fail(`the link check (${bad} broken)`);
  console.log(`links: ${html.length} pages, no broken links`);

  if (noDocker) {
    console.log(`\ngate: Git bash is ${bash()}`);
    console.log('gate: steps 1 and 2 passed; 3 and 4 need Docker and did not run');
    process.exit(0);
  }

  console.log('\ngate 3/4: nginx routes');
  if (await run(bash(), ['tests/routes.sh'])) fail('the nginx routes');
}

console.log(`\ngate 4/4: screenshots and layout${update ? ' (update)' : ''}`);
if (spawnSync('docker', ['info'], { stdio: 'ignore' }).status !== 0) {
  fail('the screenshots: Docker is not running. Start Docker Desktop, then run the gate again');
}
const code = await run('docker', [
  'run', '--rm', '--ipc=host', '-v', `${root}:/work`, '-w', '/work', image,
  'node', 'tests/browser.mjs', ...(update ? ['--update-snapshots'] : []),
]);
if (code) fail('the screenshots or the layout (the diffs are in test-results/)');
console.log('\ngate: all passed');
