import { defineMiddleware } from 'astro:middleware';
import { translator } from './lib/i18n';

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;

  // 改过网址的文章：旧网址 301 到新网址（须先在 CMS 发布新 slug 再部署）
  const moved: Record<string, string> = { '/blog/pop-fctix5-rime': '/blog/pop-fcitx5-rime' };
  if (moved[pathname]) return context.redirect(moved[pathname], 301);

  // 裸域统一跳到 www，与 canonical、sitemap 保持同一个网址
  if (context.url.hostname === 'mengkai.ren') {
    return context.redirect(`https://www.mengkai.ren${pathname}${context.url.search}`, 301);
  }
  
  // 对于所有 /cms 开头的路径
  if (pathname.startsWith('/cms')) {
    // 如果已经是 index.html，直接返回
    if (pathname === '/cms/index.html') {
      return next();
    }
    
    // 如果是静态资源，让其正常处理
    if (pathname.match(/\.(js|css|json|png|jpg|jpeg|svg|ico|woff|woff2|ttf|eot|webmanifest|mjs)$/)) {
      return next();
    }
    
    // 如果是 /cms 或 /cms/，重定向到 /cms/structure
    if (pathname === '/cms' || pathname === '/cms/') {
      return context.redirect('/cms/structure', 302);
    }
    
    // 对于其他 /cms/* 路径（如 /cms/structure），获取 index.html 并返回
    const indexUrl = new URL('/cms/index.html', context.url.origin);
    const response = await fetch(indexUrl);
    return new Response(response.body, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
      },
    });
  }
  
  context.locals.en = context.cookies.get('lang')?.value === 'en';
  context.locals.t = translator(context.locals.en);
  const response = await next();
  if (response.headers.get('content-type')?.startsWith('text/html')) {
    response.headers.append('Vary', 'Cookie');
  }
  // 基础安全响应头；CSP 未加，页面里有内联脚本，需单独评估
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('Strict-Transport-Security', 'max-age=31536000');
  return response;
});
