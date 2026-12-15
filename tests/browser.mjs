// The browser step of the gate, run inside the Playwright container
// (tests/gate.mjs starts it). It serves dist/ on port 19404 and runs the
// Playwright tests. One Linux image for everyone gives the same screenshots
// on macOS and on Windows. The arguments go to `playwright test`.
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './lib/static.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const server = await serve(join(root, 'dist'), 19404);
// The JS entry, not node_modules/.bin: on a Windows host .bin has Windows shims.
const cli = join(root, 'node_modules', '@playwright', 'test', 'cli.js');
const p = spawn(process.execPath, [cli, 'test', ...process.argv.slice(2)], { cwd: root, stdio: 'inherit' });
p.on('close', (code) => {
  server.close();
  process.exit(code ?? 1);
});
