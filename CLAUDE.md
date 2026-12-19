# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> **接手运维先读 `docs/网站运维手册.md`**（2026-12-18 按代码与服务器实况核对：部署、发文章、服务器、排障、铁律）。本文件下面的架构描述部分已过期（实际为 SSR + Node 适配器、Inter 字体、手动深色切换），以手册和代码为准。

## Development Commands

### Primary Development
- `npm run dev` - Start Astro frontend dev server (http://localhost:4321)
- `npm run sanity-dev` - Start Sanity CMS Studio (http://localhost:3333)

Run these in separate terminals for simultaneous frontend and CMS development.

### Build & Deploy
- `npm run build` - Build Astro static site to `dist/`
- `npm run build-cms` - Build Sanity CMS and deploy to `public/cms/` (removes old `public/cms`, builds, then moves `sanity/dist/` → `public/cms/`)
- `npm run preview` - Preview production build locally

For production deployment, run both `npm run build` and `npm run build-cms`, then deploy the `dist/` directory. The CMS will be accessible at `/cms` path.

### Project Setup
- Root `npm install` - Install Astro dependencies
- `cd sanity && npm install` - Install Sanity CMS dependencies (separate package.json)

## Architecture

This is a hybrid static site using **Astro** for the frontend and **Sanity CMS** for headless content management.

### Tech Stack
- **Frontend**: Astro (static output), Vue.js components, Tailwind CSS
- **CMS**: Sanity Studio with custom schemas
- **Deployment**: Static site generation to `dist/`

### Key Architectural Points

**Dual Package Structure**: The `sanity/` directory has its own `package.json` and dependencies. When installing root dependencies, you must also run `cd sanity && npm install`.

**Sanity Integration**:
- Client configured in `src/lib/sanity.ts` with project ID `k2j30muc`, dataset `production`
- GROQ queries defined as exports in `src/lib/sanity.ts`:
  - `postsQuery` - All blog posts
  - `postBySlugQuery` - Single post by slug
  - `projectsQuery` - All projects (ordered by `order` field)
  - `projectBySlugQuery` - Single project by slug
  - `aboutQuery` - About page content
  - `featuredContentQuery` - Featured posts and projects for homepage
- Helper function `fetchSanity<T>()` wraps Sanity client fetch

**Astro Configuration**:
- Static output mode (`output: 'static'`)
- Site URL: `https://www.mengkai.ren`
- Vite SSR config marks `@sanity/client` as non-external for compatibility
- Integrations: Vue.js, Tailwind CSS

**Page Structure**:
- `src/pages/index.astro` - Homepage
- `src/pages/blog/index.astro` - Blog listing
- `src/pages/blog/[slug].astro` - Blog post detail
- `src/pages/projects/index.astro` - 「工作」页：时间轴 + 各工作线详情 + Sanity 里的早期作品
- `src/pages/projects/[slug].astro` - Project detail
- `src/pages/about.astro` - About page
- `src/pages/cms.astro` - CMS redirect/iframe page
- `src/layouts/Layout.astro` - Base layout with Header/Footer, SEO meta tags

**Component Organization** (2026-11 MG 风格改版后):
- `src/components/` - Header, Footer, Mark (站标), HeroShapes (首屏几何插画), Metro (多线时间轴 SVG), LineList (时间轴图例), PostRow (文章列表行), CatShape (分类形状), MarkdownContent / PortableText (正文渲染)
- `src/data/worklines.ts` - 时间轴数据（各工作线、站点日期）；加新里程碑改这里即可
- `src/data/tools.ts` - 「AI 工具沉淀」列表（首页与工作页共用）；公开仓库才填 link
- `src/styles/global.css` - 设计令牌（颜色、字号阶梯、线路颜色 `--line-*`）与正文/代码块样式；深色模式跟随 `prefers-color-scheme`
- 字体：`@fontsource-variable/archivo` 自托管（仅拉丁字符），中文走系统字体，不依赖 Google Fonts

**Sanity Schemas** (`sanity/schemaTypes/`):
- `post.ts` - Blog articles with title, excerpt, body, coverImage, author, categories, publishedAt
- `project.ts` - Projects with title, description, body, thumbnail, gallery, technologies, liveUrl, githubUrl, featured flag, order field
- `author.ts` - Author profiles with name, bio, avatar, social links
- `category.ts` - Post categories
- `about.ts` - About page with bio, avatar, skills, experience, education, social
- `blockContent.ts` - Portable Text rich content schema

**Content Fetching Pattern**: Astro pages use the `fetchSanity()` helper with predefined GROQ queries at build time to fetch data from Sanity, then render statically.

### CMS Deployment Workflow

The CMS is built as a static SPA and deployed to `public/cms/` so it's accessible at the same domain after deployment. The `build-cms` script handles this automatically.

## 发文章（本地 Markdown → Sanity → 线上，2026-12-18 起）

博客页按请求实时读 Sanity，**发文章不用重新部署**；只有新增下载文件或改代码才要 `./deploy.sh`。

1. 写 `content/posts/<slug>.md`：头信息 `title`、`slug`、`category`（分类名称）、`excerpt`（也是 SEO 描述，120 字内说清读者能得到什么）、`publishedAt`；正文 Markdown，可写 HTML。改旧文章先 `node scripts/post.mjs pull <slug>`。
2. 需要附件：skill 用 `scripts/pack-skill.sh <skill 目录或已归档名称>`——源文件归档进 `skills/<名称>/`（知识积累，随 git 留档），再打成 `public/downloads/<名称>.skill`（自带敏感信息扫描），其他文件直接放 `public/downloads/`；正文写 `<p class="download"><a class="pill" href="/downloads/x.skill" download>下载 x.skill</a></p>`，然后 `./deploy.sh`。
3. `node scripts/post.mjs publish content/posts/<slug>.md`（先 `--dry-run` 看一眼）。按 slug 新建或只更新写到的字段，发完轮询线上页面直到看到标题。
4. 凭据：`SANITY_TOKEN` 或 `npx -y @sanity/cli login` 登录一次后的本机令牌，不入库。

SEO/GEO 已自动处理，写文章时不用管：文章页 BlogPosting + BreadcrumbList 结构化数据、`article:*` 元信息、`/blog/<slug>.md` 纯 Markdown 版、`/llms.txt` 站点导读、站点地图带 lastmod。写作上只需注意：标题含读者会搜的词，摘要写清结论，正文用小标题分段、关键数字写明，末尾可加“常见问题”。
