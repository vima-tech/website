import type { APIRoute } from 'astro';
import { cases } from '../data/projects';
import { fetchSanity } from '../lib/sanity';
import { siteDescription, siteName } from '../lib/site';

export const prerender = false;

// llms.txt（https://llmstxt.org）：给 AI 搜索与问答引擎的站点导读，文章链接指向 Markdown 版
export const GET: APIRoute = async ({ site }) => {
  const posts = await fetchSanity<any[]>(
    `*[_type == "post" && defined(slug.current)] | order(publishedAt desc){title, "slug": slug.current, excerpt, publishedAt, "md": defined(body) && !(body[0]._type == "block")}`,
  ).catch(() => []);
  const abs = (p: string) => new URL(p, site).href;
  const one = (s?: string) => (s || '').replace(/\s+/g, ' ').trim();
  const lines = [
    `# ${siteName}`,
    '',
    `> ${siteDescription}`,
    '',
    '## 页面',
    '',
    `- [服务与价格](${abs('/services')})：三类合作的适合对象、交付内容、周期和起步价`,
    `- [关于](${abs('/about')})：个人经历与能力`,
    `- [项目](${abs('/projects')})：按行业浏览开发案例、工具和研究原型`,
    ...cases.map((c) => `- [${c.name}](${abs(`/projects/${c.id}`)})：${one(c.subtitle)}`),
    `- [联系](${abs('/contact')})`,
    '',
    '## 文章',
    '',
    ...posts.map((p) => {
      const href = abs(`/blog/${encodeURIComponent(p.slug)}${p.md ? '.md' : ''}`);
      return `- [${one(p.title)}](${href})（${(p.publishedAt || '').slice(0, 10)}）：${one(p.excerpt)}`;
    }),
    '',
  ];
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  });
};
