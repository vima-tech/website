# 关于页品牌标识的源文件

关于页（`src/pages/about.astro`）那一排标识的原始文件，放在这里防止丢失。网页实际加载的是 `public/images/` 里压缩、裁剪后的版本，改图时先改这里的源文件，再按下表重新导出。

| 标识 | 源文件 | 来源 | 页面用的文件与生成方式 |
| --- | --- | --- | --- |
| 纬蚂科技 | （`public/images/vima-logo.png` 本身即原图） | 公司标识 | `vima-logo.png`；深色主题 `vima-logo-light.png` |
| so.onl | `so-onl/so-onl-blink.webp`（眨眼动图，2172×724，14 帧） | 2026-11-17 设计稿输出 | `so-onl-blink.webp`：裁掉左右透明边、缩到 200px 高；深色主题 `so-onl-blink-light.webp`：HSL 明度取反（深色字变浅、红鼻子不变） |
| 河北工厂网 | `hebei-factory/logo.svg`（图形）、`lockup.html`（图形＋中英文字标及动画）、`space-grotesk-latin-wght-normal.woff2`（英文副标字体） | hbneijuan 项目 `app/public/logo.svg`、`Logo.tsx`、`Navbar.tsx` | 运行 `hebei-factory/render.sh` 逐帧截图合成 `hebei-factory-lockup.webp` 与深色主题 `hebei-factory-lockup-light.webp`（每 8 秒一轮：横梁盘回螺线再展开） |
| 校服SHOP | `xiaofushop/xiaofushop-app-icon.png`（1254×1254） | XiaoFuShop 项目 `outputs/品牌设计/` | `xiaofushop-icon.webp`：缩到 200×200、切圆角，深浅主题共用 |
