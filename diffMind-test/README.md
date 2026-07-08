# TERPORT Z11 — 产品展示站

一个以购买转化为核心的单页长滚屏展示站，围绕 Amazon 商品 **TERPORT Z11 无线机械键盘**（B0CCJPP6TZ，墨西哥站）打造。深色赛博科技视觉，GSAP 滚动动效 + Three.js 粒子氛围层。

## 技术栈

- **Next.js 14**（App Router, SSG）+ React 18 + TypeScript
- **Tailwind CSS 3.4**（自定义赛博设计令牌，见 `tailwind.config.ts`）
- **GSAP 3.12 + ScrollTrigger + @gsap/react**（滚动动效、时间轴、视差、pin）
- **Three.js 0.160 + @react-three/fiber 8**（粒子氛围层）
- **Lenis**（平滑滚动，与 ScrollTrigger 协同）
- swiper（评价轮播）、hls.js（视频）、lucide-react（图标）

## 运行

```bash
npm install
npm run dev        # http://localhost:3000（或 -p 指定端口）
npm run build      # 生产构建（SSG）
```

> 调试提示：访问 `/?nomotion` 可关闭全部动效与平滑滚动、直接渲染动画终态（用于截图 / 无障碍验证）。

## 页面模块（13 个）

01 Navbar · 02 Hero · 03 Key Highlights · 04 Feature Showcase(sticky) · 05 Video ·
06 Specs · 07 Gallery(masonry+lightbox) · 08 Use Cases · 09 Horizontal Scroll ·
10 DIY Keycaps · 11 Reviews · 12 Purchase CTA · 13 Footer

## 素材来源

**全部产品素材唯一来源**：`https://www.amazon.com.mx/dp/B0CCJPP6TZ?th=1`
结构化数据见 `lib/product-data.ts`（西语原文已译为英文，规格数值与页面一致，无伪造）。
图片均取 Amazon CDN 原始最高分辨率（`._AC_SL1500_` / A+ 原图），`next/image` `quality={100}` 不压缩。

## Three.js 使用位置（仅氛围层，无 3D 产品模型）

粒子场组件 `components/three/ParticleField.tsx`，经 `components/three/Atmosphere.tsx` 挂载于三处：
Hero、Use Cases、Purchase CTA。颜色在电光蓝↔霓虹紫间渐变，鼠标轻微排斥。

## 素材回退处理

- **视频**：Amazon 仅提供 HLS(.m3u8) 流、无 mp4。用 hls.js 播放；一旦 CDN CORS 拦截或播放失败，`VideoShowcase` 无缝回退为高清图轮播（`videoFallbackImages`），不留空白。
- **变体**：该商品为单一 SKU，无购买变体。Module 10 改为展示 A+ 原文提到的真实 **DIY 键帽配色**（全黑/全蓝/蓝黑）。
- **评分分布**：页面未给精确百分比，按 8 条可见评价统计；总评分 4.6 / 341 来自页面汇总。

## 性能与可访问性

- GSAP 全部经 `useGSAP({ scope })` 自动 `revert()`，手动 ScrollTrigger 实例 `.kill()`，防内存泄漏。
- Three.js 由 R3F 自动 `dispose()`；移动端粒子数降至桌面 40%。
- `prefers-reduced-motion` / `?nomotion`：关闭平滑滚动与动效、直接渲染终态。
- 移动端降级：sticky/横向 pin 在 `md` 以下改为纵向堆叠 / 原生横向滚动（`gsap.matchMedia`）。
- 图片懒加载，Hero 主图 `priority` 预加载；Amazon CDN 域名在 `next.config.mjs` 放行。

## 声明

本项目为技术展示（fan showcase），非官方店铺。所有产品信息来自 Amazon listing B0CCJPP6TZ。
