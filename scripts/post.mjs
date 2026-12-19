#!/usr/bin/env node
// 本地 Markdown ⇄ Sanity 博客文章。无第三方依赖，Node 18+。
//
//   node scripts/post.mjs list                       列出线上文章（slug、日期、分类、标题）
//   node scripts/post.mjs pull <slug>                把线上文章拉成 content/posts/<slug>.md，改完再 publish
//   node scripts/post.mjs publish <file.md> [--dry-run] [--no-verify]
//                                                    发布：按 slug 找到已有文章就只更新文件里写了的字段，没有就新建；
//                                                    发完轮询线上页面，直到能看到标题（CDN 约 1 分钟）
//
// 文件格式：开头 --- 包住的头信息，一行一个 key: value；之后全是正文 Markdown（正文里可写 HTML）。
//   title（必填） slug（必填，小写字母数字和 -） category（分类名称，如 实战笔记） excerpt（摘要，也是 SEO 描述）
//   renamedFrom（选填：改网址时写旧 slug，按旧 slug 找到原文章并改成新 slug；旧网址的 301 跳转写在 src/middleware.ts）
//   publishedAt（如 2026-12-18T10:00:00+08:00，不写则用现在） author（作者名，默认 renmk）
//
// 写入凭据：环境变量 SANITY_TOKEN，或 `npx -y @sanity/cli login` 登录后保存在 ~/.config/sanity/config.json 的令牌。
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PROJECT = 'k2j30muc', DATASET = 'production', API = 'v2024-01-01';
const SITE = 'https://www.mengkai.ren';
const ROOT = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const POSTS_DIR = path.join(ROOT, 'content', 'posts');
const FIELDS = ['title', 'slug', 'category', 'excerpt', 'publishedAt', 'author', 'renamedFrom'];

const die = (m) => { console.error('✗ ' + m); process.exit(1); };

function token() {
  if (process.env.SANITY_TOKEN) return process.env.SANITY_TOKEN;
  try {
    const t = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config/sanity/config.json'), 'utf8')).authToken;
    if (t) return t;
  } catch {}
  die('没有写入凭据：先运行 `npx -y @sanity/cli login`（浏览器登录一次），或设置环境变量 SANITY_TOKEN');
}

async function query(groq, params = {}, auth = false) {
  const u = new URL(`https://${PROJECT}.api.sanity.io/${API}/data/query/${DATASET}`);
  u.searchParams.set('query', groq);
  for (const [k, v] of Object.entries(params)) u.searchParams.set('$' + k, JSON.stringify(v));
  const r = await fetch(u, { headers: auth ? { Authorization: 'Bearer ' + token() } : {} });
  if (!r.ok) die(`查询失败 ${r.status}: ${await r.text()}`);
  return (await r.json()).result;
}

async function mutate(mutations) {
  const r = await fetch(`https://${PROJECT}.api.sanity.io/${API}/data/mutate/${DATASET}?returnIds=true`, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ mutations }),
  });
  if (!r.ok) {
    const t = await r.text();
    if (t.includes('projectUserNotFound')) die('当前登录的 Sanity 账号不是本项目成员：`npx -y @sanity/cli logout` 后换建项目的那个账号登录（--provider google|github|sanity），或用项目的 Editor 令牌设 SANITY_TOKEN');
    die(`写入失败 ${r.status}: ${t}`);
  }
  return r.json();
}

function parse(file) {
  const src = fs.readFileSync(file, 'utf8');
  const m = src.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) die(`${file} 开头缺少 --- 头信息`);
  const meta = {};
  for (const line of m[1].split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const i = line.indexOf(':');
    if (i < 0) die(`头信息这一行看不懂：${line}`);
    const k = line.slice(0, i).trim(), v = line.slice(i + 1).trim().replace(/^(["'])(.*)\1$/, '$2');
    if (!FIELDS.includes(k)) die(`不认识的头信息字段 ${k}（可用：${FIELDS.join(' ')}）`);
    meta[k] = v;
  }
  if (!meta.title) die('缺 title');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(meta.slug || '')) die('slug 必填，只能是小写字母、数字和 -');
  return { meta, body: m[2].trim() + '\n' };
}

async function publish(file, { dryRun, verify }) {
  const { meta, body } = parse(file);
  const author = meta.author || 'renmk';
  const ref = await query(`{
    "post": *[_type=="post" && slug.current in [$slug, $old] && !(_id in path("drafts.**"))][0]._id,
    "cat": *[_type=="category" && title==$cat][0]._id,
    "author": *[_type=="author" && name==$author][0]._id,
    "cats": *[_type=="category"].title
  }`, { slug: meta.slug, old: meta.renamedFrom || meta.slug, cat: meta.category || '', author });
  if (meta.category && !ref.cat) die(`没有分类「${meta.category}」，现有：${ref.cats.join('、')}`);
  if (!ref.author) die(`没有作者「${author}」`);
  const at = meta.publishedAt ? new Date(meta.publishedAt) : new Date();
  if (isNaN(at)) die('publishedAt 不是有效时间');
  const set = {
    title: meta.title,
    slug: { _type: 'slug', current: meta.slug },
    body,
    author: { _type: 'reference', _ref: ref.author },
    publishedAt: at.toISOString(),
  };
  if (meta.excerpt) set.excerpt = meta.excerpt;
  if (ref.cat) set.categories = [{ _type: 'reference', _ref: ref.cat, _key: ref.cat.slice(0, 12) }];
  const id = ref.post || `post-${meta.slug}`;
  console.log(`${ref.post ? '更新' : '新建'} ${id} · ${meta.title} · 正文 ${body.length} 字`);
  if (dryRun) { console.log(JSON.stringify(set, null, 2).slice(0, 1500)); return; }
  await mutate([
    { createIfNotExists: { _id: id, _type: 'post', title: meta.title } },
    { patch: { id, set } },
  ]);
  const url = `${SITE}/blog/${meta.slug}`;
  console.log('✓ 已写入 Sanity →', url);
  if (!verify) return;
  const esc = meta.title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  for (let i = 0; i < 18; i++) {
    const r = await fetch(url, { headers: { 'Cache-Control': 'no-cache' } }).catch(() => null);
    const html = r && r.ok ? await r.text() : '';
    if (html.includes(esc)) {
      console.log(`✓ 线上已可见（${i * 10}s）`); return;
    }
    await new Promise((res) => setTimeout(res, 10000));
  }
  console.log('… 3 分钟内线上还没看到，多半是 CDN 缓存，稍后打开链接确认');
}

async function pull(slug) {
  const p = await query(`*[_type=="post" && slug.current==$slug][0]{title, "slug": slug.current, excerpt, publishedAt, body,
    "category": categories[0]->title, "author": author->name}`, { slug });
  if (!p) die(`线上没有 slug=${slug} 的文章`);
  if (typeof p.body !== 'string') die('这篇正文不是 Markdown（旧版富文本），不能拉成 md');
  fs.mkdirSync(POSTS_DIR, { recursive: true });
  const file = path.join(POSTS_DIR, `${slug}.md`);
  const head = FIELDS.filter((k) => p[k]).map((k) => `${k}: ${String(p[k]).replace(/\n/g, ' ')}`).join('\n');
  fs.writeFileSync(file, `---\n${head}\n---\n\n${p.body.trim()}\n`);
  console.log('✓', file);
}

async function list() {
  const rows = await query(`*[_type=="post"] | order(publishedAt desc){"slug": slug.current, publishedAt, "cat": categories[0]->title, title}`);
  for (const r of rows) console.log([(r.publishedAt || '').slice(0, 10), r.cat || '-', r.slug, (r.title || '').trim()].join('  '));
}

const [cmd, arg, ...rest] = process.argv.slice(2);
const flags = new Set([arg, ...rest].filter((x) => x?.startsWith('--')));
if (cmd === 'list') await list();
else if (cmd === 'pull' && arg) await pull(arg);
else if (cmd === 'publish' && arg && !arg.startsWith('--')) await publish(arg, { dryRun: flags.has('--dry-run'), verify: !flags.has('--no-verify') });
else { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 16).map((l) => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(cmd ? 1 : 0); }
