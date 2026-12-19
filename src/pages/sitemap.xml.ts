import type { APIRoute } from 'astro';
import { cases, stories } from '../data/projects';
import { fetchSanity } from '../lib/sanity';

export const GET: APIRoute = async ({ site }) => {
  let posts: { slug: string; mod?: string }[];
  try {
    posts = await fetchSanity<{ slug: string; mod?: string }[]>(
      `*[_type == "post" && defined(slug.current) && slug.current != ""] | order(slug.current asc){"slug": slug.current, "mod": _updatedAt}`,
    );
  } catch {
    return new Response('Sitemap temporarily unavailable', {
      status: 503,
      headers: { 'Retry-After': '300' },
    });
  }

  const lastmod = new Map(posts.map((p) => [`/blog/${encodeURIComponent(p.slug)}`, p.mod?.slice(0, 10)]));
  const paths = [
    '/', '/services', '/about', '/projects', '/blog', '/contact',
    ...[...cases, ...stories].map(({ id }) => `/projects/${id}`),
    ...lastmod.keys(),
  ];
  const urls = [...new Set(paths)].map((path) => {
    const mod = lastmod.get(path);
    return `  <url><loc>${new URL(path, site).href}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ''}</url>`;
  });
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
