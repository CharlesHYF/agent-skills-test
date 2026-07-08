# TERPORT 键盘产品展示站 — 项目 Spec

> 本文件记录项目关键决策与约束。完整需求以用户提供的 PRD v1.0 为准（TERPORT 键盘产品前端展示网站）。

## 1. 目标
基于 Amazon 墨西哥站商品页 `https://www.amazon.com.mx/dp/B0CCJPP6TZ?th=1`，
独立开发一个高质量、强科技感、以购买转化为核心目标的单页长滚屏产品展示站。
所有产品素材唯一来源为该 Amazon 页面，禁止第三方素材或伪造信息。

## 2. 关键决策（用户已拍板）
- **视觉方向**：严格照 PRD 赛博风 —— 深空黑 `#0A0A0F`/`#0F0F1A` + 电光蓝 `#00D4FF` + 霓虹紫 `#7B2FFF` + 光晕/脉冲/粒子。
  （注：此方向刻意覆盖了用户平时「克制高级、不要蓝紫科技模板」的偏好，仅限本项目。）
- **交付目标**：真正落地全站 —— 完整 13 个 Module + 全部动效 + 真实素材。

## 3. 技术栈（必选）
- Next.js ^14 (App Router, SSG) + React ^18 + TypeScript
- Tailwind CSS ^3.4
- GSAP ^3.12 + ScrollTrigger + @gsap/react ^2
- Three.js ^0.160 + @react-three/fiber ^8
- Lenis（平滑滚动，与 ScrollTrigger 协同）
- 补充：swiper、lucide-react、clsx、tailwind-merge

## 4. Three.js 边界（严格）
- ✅ 允许：粒子系统、ShaderMaterial 光晕/波纹/噪声背景、抽象几何光效、鼠标交互粒子。
- ❌ 禁止：任何键盘 3D 模型、3D 产品旋转/爆炸、仿真键帽 3D 对象。
- 仅作氛围层，使用于 Hero / CTA / Use Cases 三处。

## 5. 页面模块（13 个，单页长滚屏）
01 Navbar · 02 Hero · 03 Key Highlights Bar · 04 Feature Showcase (sticky) ·
05 Video Showcase · 06 Technical Specs · 07 Product Gallery (masonry) ·
08 Use Cases · 09 Horizontal Scroll Showcase · 10 Variants Showcase ·
11 Reviews · 12 Purchase CTA · 13 Footer

## 6. 硬约束
- 图片以 Amazon 原始最高分辨率使用（CDN URL 尺寸段替换为 `._SL1500_.`），禁止压缩。
- 规格数值与 Amazon 页面 100% 一致，不得伪造。
- 若有视频素材必须纳入设计；无法抓取的字段如实回退并记录，不留空白。
- 所有 GSAP 实例 unmount 时 `ctx.revert()` / ScrollTrigger `.kill()`；Three.js `renderer.dispose()`。
- 移动端：禁用鼠标视差、sticky 降级为堆叠、Three.js 可降级为 CSS 渐变；粒子数降至桌面 40%。
- 外链 Amazon 带 `target="_blank" rel="noopener noreferrer"`。

## 7. 工程结构
```
app/{layout.tsx,page.tsx,globals.css}
components/{sections/,ui/,three/,animations/}
lib/{gsap.ts,lenis.ts,product-data.ts}
public/assets/{images/,videos/}
tailwind.config.ts
```

## 8. 编码规范
遵循 charles-coding：Tab 缩进、中文注释、文件头注释块、命名、测试要求。
