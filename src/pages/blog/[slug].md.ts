import type { APIRoute } from 'astro';
import { fetchSanity } from '../../lib/sanity';

export const prerender = false;

// 文章的纯 Markdown 版，给 AI 搜索与问答引擎直接读取（文章页 <head> 里有 rel="alternate" 指向这里）
export const GET: APIRoute = async ({ params, site }) => {
  const post = await fetchSanity<any>(
    `*[_type == "post" && slug.current == $slug][0]{title, excerpt, body, publishedAt, _updatedAt, "cats": categories[]->title}`,
    { slug: params.slug },
  ).catch(() => null);
  if (!post || typeof post.body !== 'string') return new Response('Not found', { status: 404 });
  const url = new URL(`/blog/${encodeURIComponent(params.slug!)}`, site).href;
  const day = (t?: string) => (t ? t.slice(0, 10) : '');
  const md = [
    `# ${post.title.trim()}`,
    '',
    `> 作者：任孟锴 · 发布：${day(post.publishedAt)} · 更新：${day(post._updatedAt)}${post.cats?.length ? ` · 分类：${post.cats.join('、')}` : ''}`,
    `> 原文：${url}`,
    '',
    post.excerpt ? `${post.excerpt.trim()}\n` : '',
    post.body.trim(),
    '',
  ].join('\n');
  return new Response(md, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  });
};
