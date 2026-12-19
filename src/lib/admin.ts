// 留言后台的鉴权：浏览器和自动化脚本共用同一个密码（服务器 .env 的 ADMIN_PASSWORD）和同一套校验。
// - 浏览器：在 /admin/messages 输入密码，换一个只有服务器能读的 cookie（存密码的哈希，不存明文），7 天有效。
// - 自动化：请求 /api/contact 时带请求头 x-admin-password（从环境变量读取），不要把密码放进网址。
// 未设置 ADMIN_PASSWORD 时一律拒绝。
import { createHash, timingSafeEqual } from 'node:crypto';
import type { AstroCookies } from 'astro';

export const ADMIN_COOKIE = 'admin_session';
export const ADMIN_COOKIE_MAX_AGE = 7 * 24 * 3600;

const password = () => process.env.ADMIN_PASSWORD || import.meta.env.ADMIN_PASSWORD || '';
export const sessionToken = (pw: string) => createHash('sha256').update(`mengkai.ren admin:${pw}`).digest('hex');

function same(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function passwordOk(input: string | null | undefined) {
  const pw = password();
  return Boolean(pw) && same(input ?? '', pw);
}

export function adminOk(request: Request, cookies: AstroCookies) {
  const pw = password();
  if (!pw) return false;
  return passwordOk(request.headers.get('x-admin-password')) || same(cookies.get(ADMIN_COOKIE)?.value ?? '', sessionToken(pw));
}
