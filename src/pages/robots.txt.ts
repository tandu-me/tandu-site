// robots.txt: the whole site is open to search engines. The staging host
// sends X-Robots-Tag: noindex from nginx instead (SITE.md, "The server").
import type { APIRoute } from 'astro';
import { origin } from '../lib/site';

export const GET: APIRoute = () => new Response(`User-agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
