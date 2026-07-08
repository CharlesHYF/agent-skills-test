# 组件开发契约（子 Agent 必读）

TERPORT Z11 展示站，赛博科技风。每个 Module 是 `components/sections/` 下一个独立 `.tsx` 文件。
**只写你负责的那个文件，不要动 page.tsx、不要改 lib/ 或已有组件、不要装依赖。**

## 编码规范（charles-coding）
- **Tab 缩进**（不是空格）。
- 文件顶部必须有中文注释块：文件作用 + `创建日期：2026-07-06`。
- 中文注释；函数需注释功能。
- 交互/动画组件用 `"use client";`（放在文件头注释块之后、import 之前）。
- 双引号，无分号可省则不强求（跟随现有代码：带分号）。

## 可用技术
- Next 14 App Router + React 18 + TS。
- 动画：GSAP + ScrollTrigger（**必须** `import { gsap } from "@/lib/gsap"` 或 `import { gsap, ScrollTrigger } from "@/lib/gsap"`，插件已注册）。
- React 动画用 `import { useGSAP } from "@gsap/react"`，配 `useRef` 作 scope，**自动 cleanup**：
  ```tsx
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => { /* gsap 动画，选择器限 scope 内 */ }, { scope: ref });
  ```
  event handler 里创建的动画要用 useGSAP 回调的第二参 `contextSafe` 包裹。
- 手动 ScrollTrigger 实例记得在 useGSAP 内 `return () => st.kill()`。
- 图片：`next/image` 的 `<Image>`，`quality={100}`，禁止压缩；远程域名已配 m.media-amazon.com。
- 图标：`lucide-react`。轮播：`swiper`（`swiper/react`）。
- Tailwind：用下面的设计令牌类名。

## 设计令牌（tailwind.config）
- 背景：`bg-ink`(#0A0A0F 页面) `bg-ink-800`(#0F0F1A 区块) `bg-ink-700`(面板) `bg-ink-600`(#2A2A3E 描边灰)
- 强调：`text-cyan`/`bg-cyan`(#00D4FF)、`text-violet`/`bg-violet`(#7B2FFF)
- 文字：`text-chalk`(#F0F4FF 主) `text-muted`(#8892A4 次)
- 字体：`font-display`(标题) `font-sans`(正文) `font-mono`(数据/参数)
- 效果类：`shadow-glow` `shadow-glow-violet` `shadow-glow-lg`、`rounded-panel`(16px)
- 渐变：`bg-cyber-gradient`(蓝→紫)、工具类 `.text-gradient`(渐变文字)、`.glass`(玻璃拟态)、`bg-grid-scan bg-grid`(网格)
- 动画类：`animate-pulse-glow` `animate-scanline` `animate-float`

## 可复用组件（直接 import）
- `@/components/ui/CTAButton` — props: `href, variant?("primary"|"ghost"), external?, pulse?, className?`
- `@/components/ui/GlowPanel` — props: `interactive?, className?`（玻璃卡片容器）
- `@/components/ui/SectionHeader` — props: `eyebrow?, title, subtitle?, align?("left"|"center"), className?`
- `@/components/ui/Tag` — 小 pill
- `@/components/animations/Reveal` — props: `stagger?, y?, delay?, start?, as?, className?`（入场淡入包裹）
- `@/components/three/Atmosphere` — props: `count?, rise?, className?`（Three 粒子氛围层，含 reduced-motion 回退）
- `@/lib/utils` 的 `cn(...)` 合并类名

## 产品数据 `import { product } from "@/lib/product-data"`
关键字段（全部真实抓取自 Amazon B0CCJPP6TZ，已译英）：
- `product.brand`="TERPORT" `product.model`="Z11" `product.title` `product.subtitle` `product.tagline`
- `product.rating`=4.6 `product.reviewCount`=341 `product.price`="$854.05" `product.originalPrice`="$899.00" `product.discount`="-5%" `product.currencyNote`="MXN"
- `product.buyLink`（Amazon 链接，外链）
- `product.heroImages`[9] `product.detailImages`[11] `product.gallery`[14]（图片 URL，原始高清）
- `product.heroTags`[5]（string）
- `product.keyFeatures`[6]：`{icon(lucide名), title, description}`
- `product.features`[4]：`{title, description, stat:{value,label}, image}`（Sticky 用）
- `product.specs`[17]：`{label, value}`
- `product.aPlusSections`[3]：`{title, description, image}`
- `product.useCases`[4]：`{title, description, tags:string[], image}`
- `product.keycapCombos`[4]：`{name, color(hex), image}`（DIY 键帽配色，替代"变体"）
- `product.videos`[3]（.m3u8 HLS URL）`product.videoPoster` `product.videoFallbackImages`[5]
- `product.reviews`[8]：`{author, rating, title, body, date}`
- `product.ratingBreakdown`[5]：`{stars, count}`
- `product.trustBadges`[3]（string）

## 通用要求
- 每个 section 用 `<section id="...">` 包裹，锚点 id 见各自任务。
- 移动端要能用：sticky/横向滚动在 `md` 以下降级为纵向堆叠。
- 外链 Amazon 一律 `target="_blank" rel="noopener noreferrer"`（用 CTAButton external 即可）。
- 组件默认导出（`export default function Xxx()`）。
- 不要伪造任何数据；只用 product 里的字段。
