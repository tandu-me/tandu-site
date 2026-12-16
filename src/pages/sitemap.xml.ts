// sitemap.xml: every Hebrew page.
import type { APIRoute } from 'astro';
import { origin as site, paths } from '../lib/site';
const url = (p: string) => site + (p === '/' ? '' : p);

export const GET: APIRoute = () => {
  const rows: string[] = [];
  // Only the Hebrew pages: the English pages are hidden from Google
  // (noindex in Base.astro).
  for (const pair of Object.values(paths)) {
    if (pair.he) rows.push(`  <url>\n    <loc>${url(pair.he)}</loc>\n  </url>`);
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
