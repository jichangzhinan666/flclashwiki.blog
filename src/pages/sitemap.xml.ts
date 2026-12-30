import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import brandsData from '../data/normalized/brands.json';
import { SITE, absoluteUrl, pageUpdated } from '../lib/site';
import type { Brand } from '../lib/types';

/** 只列出可索引、canonical 且真实构建的页面；lastmod 取页面的实质更新日期。 */
const STATIC_PATHS = [
  '/',
  '/what-is-flclash/',
  '/download/',
  '/guides/',
  '/wiki/',
  '/troubleshooting/',
  '/subscription-risk/',
  '/airports/',
  '/compatibility/',
  '/compare/',
  '/tests/',
  '/methodology/',
  '/about/',
  '/disclosure/',
  '/changelog/',
];

export const GET: APIRoute = async () => {
  const guides = await getCollection('guides');
  const brands = brandsData as Brand[];

  const staticEntries = STATIC_PATHS.map((path) => ({ path, lastmod: pageUpdated(path) }));

  const guideEntries = guides
    .sort((a, b) => a.data.order - b.data.order)
    .map((g) => ({
      path: `/guides/${g.id}/`,
      lastmod: g.data.updatedAt,
    }));

  const brandEntries = brands.map((b) => ({
    path: `/airports/${b.slug}/`,
    lastmod: b.verifiedAt || SITE.lastVerifiedDate,
  }));

  const all = [...staticEntries, ...guideEntries, ...brandEntries];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${all
  .map(
    (item) => `  <url>
    <loc>${absoluteUrl(item.path)}</loc>
    <lastmod>${item.lastmod}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
