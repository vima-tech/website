import type { APIRoute } from 'astro';
import { marked } from 'marked';
import { parseFragment, serialize, type DefaultTreeAdapterTypes } from 'parse5';
import { fetchSanity } from '../lib/sanity';
import { siteName } from '../lib/site';

// 手记的 RSS 订阅：最新 30 篇，读 Sanity 实时数据，发文章无需重新部署。
const esc = (s = '') => s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);

// 订阅器没有原文页面的基础地址。解析 HTML 后统一处理 Markdown 和内嵌 HTML 的链接，
// 避免误改代码示例中的 href、src 或重复转义查询参数。
function renderContent(body: string, link: string) {
  const fragment = parseFragment(marked.parse(body, { async: false, gfm: true, breaks: true }));
  function resolveUrls(parent: DefaultTreeAdapterTypes.ParentNode) {
    for (const node of parent.childNodes) {
      if (!('tagName' in node)) continue;
      for (const attr of node.attrs) {
        if (attr.name !== 'href' && attr.name !== 'src') continue;
        if (URL.canParse(attr.value, link)) attr.value = new URL(attr.value, link).href;
      }
      resolveUrls(node);
    }
  }
  resolveUrls(fragment);
  return serialize(fragment);
}

export const GET: APIRoute = async ({ site }) => {
  let posts: { title: string; slug: string; excerpt?: string; body?: string; publishedAt?: string }[];
  try {
    posts = await fetchSanity(
      `*[_type == "post" && defined(slug.current) && slug.current != ""] | order(publishedAt desc)[0...30]{title, "slug": slug.current, excerpt, body, publishedAt}`,
    );
  } catch {
    return new Response('Feed temporarily unavailable', { status: 503, headers: { 'Retry-After': '300' } });
  }

  const items = posts.map((p) => {
    const link = new URL(`/blog/${encodeURIComponent(p.slug)}`, site).href;
    const html = typeof p.body === 'string' && p.body.trim() ? renderContent(p.body, link) : '';
    return [
      '    <item>',
      `      <title>${esc(p.title.trim())}</title>`,
      `      <link>${link}</link>`,
      `      <guid isPermaLink="true">${link}</guid>`,
      p.publishedAt ? `      <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>` : '',
      p.excerpt ? `      <description>${esc(p.excerpt.trim())}</description>` : '',
      html ? `      <content:encoded><![CDATA[${html.replaceAll(']]>', ']]]]><![CDATA[>')}]]></content:encoded>` : '',
      '    </item>',
    ].filter(Boolean).join('\n');
  });

  const feed = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">',
    '  <channel>',
    `    <title>${esc(siteName)} · 开发手记</title>`,
    `    <link>${new URL('/blog', site).href}</link>`,
    `    <atom:link href="${new URL('/rss.xml', site).href}" rel="self" type="application/rss+xml" />`,
    '    <description>任孟锴的开发记录与操作手册：AI 编码代理协作、需求拆解与软件交付。</description>',
    '    <language>zh-CN</language>',
    ...items,
    '  </channel>',
    '</rss>',
  ].join('\n');

  return new Response(feed, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, stale-if-error=86400',
    },
  });
};
