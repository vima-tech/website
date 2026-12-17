import type { APIRoute } from 'astro';
import { cases } from '../data/projects';
import { fetchSanity } from '../lib/sanity';

export const GET: APIRoute = async ({ site }) => {
  let slugs: string[];
  try {
    slugs = await fetchSanity<string[]>(
      `*[_type == "post" && defined(slug.current) && slug.current != ""] | order(slug.current asc).slug.current`,
    );
  } catch {
    return new Response('Sitemap temporarily unavailable', {
      status: 503,
      headers: { 'Retry-After': '300' },
    });
  }

  const paths = [
    '/', '/about', '/projects', '/blog', '/contact',
    ...cases.map(({ id }) => `/projects/${id}`),
    ...slugs.map((slug) => `/blog/${encodeURIComponent(slug)}`),
  ];
  const urls = [...new Set(paths)].map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`);
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
  ].join('\n');

  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, stale-if-error=86400',
    },
  });
};
