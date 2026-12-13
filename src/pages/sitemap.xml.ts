import type { APIRoute } from 'astro';
import { getSite } from '../lib/content';

export const GET: APIRoute = async ({ site: astroSite }) => {
  const { ajustes } = await getSite();
  const base = ajustes.seo.urlSitio || astroSite?.href;
  const escape = (v: string) => v.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  const urls = base && ajustes.seo.indexable ? [new URL('/', base).href] : [];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls
    .map((u) => `<url><loc>${escape(u)}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>`)
    .join('')}</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
