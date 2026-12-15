// The browser step of the gate: screens, layout and search (tests/*.spec.mjs)
// (tests/browser.mjs starts the server of dist/ on port 19404 before it runs
// this, inside the Playwright container that tests/gate.mjs starts).
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  testMatch: '*.spec.mjs',
  outputDir: 'test-results',
  snapshotPathTemplate: 'tests/screens/{arg}{ext}',
  fullyParallel: true,
  workers: 4,
  reporter: [['line']],
  use: {
    baseURL: 'http://127.0.0.1:19404',
    deviceScaleFactor: 1,
    // Set here: the top-level reducedMotion option did not reach the page.
    contextOptions: { reducedMotion: 'reduce' },
  },
  expect: { toHaveScreenshot: { animations: 'disabled', caret: 'hide', maxDiffPixelRatio: 0.002 } },
});
