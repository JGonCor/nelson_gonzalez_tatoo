import type { APIRoute } from 'astro';
import { getSite } from '../lib/content';

export const GET: APIRoute = async ({ site: astroSite }) => {
  const { ajustes } = await getSite();
  const base = ajustes.seo.urlSitio || astroSite?.href;
  const lines = [
    'User-agent: *',
    ajustes.seo.indexable ? 'Allow: /' : 'Disallow: /',
    'Disallow: /keystatic',
    'Disallow: /api/',
    ...(base && ajustes.seo.indexable ? [`Sitemap: ${new URL('/sitemap.xml', base).href}`] : []),
  ];
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
