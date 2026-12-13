// The marketing site (SITE.md). Static output: one HTML file per page, in a
// folder of its own, so nginx serves /how-it-works from how-it-works/index.html.
import { defineConfig } from 'astro/config';

// Layout units (src/styles/global.css): u(N) is N px of the 390 px phone
// design, f(N) the same for type and vertical rhythm. Each breakpoint sets
// --u and --f, so one set of numbers serves 390, 768 and 1280.
const units = {
  postcssPlugin: 'tandu-units',
  Declaration(decl) {
    if (!/(^|[^\w-])[uf]\(/.test(decl.value)) return;
    decl.value = decl.value.replace(/(^|[^\w-])([uf])\((-?[\d.]+)\)/g, (_, pre, unit, n) => `${pre}calc(${n} * var(--${unit}))`);
  },
};

export default defineConfig({
  site: 'https://tandu.me',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'directory', inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
  vite: { css: { postcss: { plugins: [units] } } },
});
