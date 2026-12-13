// sitemap.xml: every page in each language, with its hreflang pair.
import type { APIRoute } from 'astro';
import { paths } from '../lib/site';

const site = 'https://tandu.me';
const url = (p: string) => site + (p === '/' ? '' : p);

export const GET: APIRoute = () => {
  const rows: string[] = [];
  for (const pair of Object.values(paths)) {
    for (const p of [pair.he, pair.en]) {
      if (!p) continue;
      const alt = pair.he && pair.en
        ? [`hreflang="he" href="${url(pair.he)}"`, `hreflang="en" href="${url(pair.en)}"`, `hreflang="x-default" href="${url(pair.he)}"`]
            .map((a) => `\n    <xhtml:link rel="alternate" ${a}/>`).join('')
        : '';
      rows.push(`  <url>\n    <loc>${url(p)}</loc>${alt}\n  </url>`);
    }
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${rows.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
