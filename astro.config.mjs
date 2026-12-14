// The marketing site (SITE.md). Static output: one HTML file per page, in a
// folder of its own, so nginx serves /how-it-works from how-it-works/index.html.
import { defineConfig } from 'astro/config';

// Layout units (src/styles/global.css): u(N) is N px of the 390 px phone
// design, f(N) the same for type and vertical rhythm. Each breakpoint sets
// --u and --f, so one set of numbers serves 390, 768 and 1280.
// p(N) is N px, scaled on desktop by --d (global.css): for components whose
// px sizes apply at every width, such as the hero chat.
const units = {
  postcssPlugin: 'tandu-units',
  Declaration(decl) {
    if (!/(^|[^\w-])[ufp]\(/.test(decl.value)) return;
    decl.value = decl.value.replace(/(^|[^\w-])([ufp])\((-?[\d.]+)\)/g, (_, pre, unit, n) => `${pre}calc(${n} * var(--${unit}))`);
  },
};

// The desktop layout scales with the window, as Wix does: a px value in a
// `@media (min-width: 1024px)` block is px of the 1280 px design, and becomes
// calc(N * var(--d)), with --d = 100vw / 1280 (src/styles/global.css). At
// 1280 px nothing changes; at 1080 px each size is 84%, so the header and the
// hero keep the 1280 px arrangement.
const desktop = {
  postcssPlugin: 'tandu-desktop-scale',
  Declaration(decl) {
    if (decl.prop === '--d' || !/\dpx/.test(decl.value)) return;
    let at = decl.parent;
    while (at && !(at.type === 'atrule' && at.name === 'media' && /min-width:\s*1024px/.test(at.params))) at = at.parent;
    if (!at) return;
    decl.value = decl.value.replace(/(^|[^\w.-])(-?\d*\.?\d+)px\b/g, (_, pre, n) => `${pre}calc(${n} * var(--d))`);
  },
};

export default defineConfig({
  site: 'https://www.tandu.me',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'directory', inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
  vite: { css: { postcss: { plugins: [units, desktop] } } },
});
