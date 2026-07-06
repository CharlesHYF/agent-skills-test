# TERPORT Z11 键盘产品展示站（fable-diffMind-test）

	基于 Amazon 商品页 [B0CCJPP6TZ](https://www.amazon.com.mx/dp/B0CCJPP6TZ?th=1) 构建的单页长滚屏产品展示网站。深空黑 + 电光蓝/霓虹紫的 Cyber Tech 视觉基调，13 个页面模块，购买转化导向（全部 CTA 跳转 Amazon 商品页）。

## 技术栈

	Next.js 14 (App Router, SSG) · React 18 · Tailwind CSS 3.4 · GSAP 3 + ScrollTrigger + @gsap/react · Three.js 0.160 + @react-three/fiber 8 · Lenis · Swiper · lucide-react

## 快速开始

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # SSG 生产构建
```

	附加开关：任意 URL 加 `?nomotion`（如 `/?nomotion`）可关闭全部 GSAP/Lenis/Three.js 动效，页面以静态终态呈现（同时自动响应系统 prefers-reduced-motion）。用于无 RAF 的预览环境截图与无障碍降级。

## 素材来源与映射

	全部产品素材（图片/视频/文案/规格/评价）均抓取自上述 Amazon 商品页（抓取日期 2026-07-07），已本地化存储于 `public/assets/`，无任何第三方或伪造素材。

| 本地文件 | 内容 | 用途 |
| --- | --- | --- |
| `images/hero/hero-01..09.jpg` | 9 张主图（1500px，URL 尺寸段还原高清） | Hero / 特性展示 / 画廊 / 场景 |
| `images/aplus/aplus-01..13.jpg` | A+ 页面图（去尺寸段还原原图） | 画廊 / 横向滚动 / 键帽定制 / CTA 背景 |
| `videos/video-main.mp4` | 官方主视频 1920×1080 / 31s | 视频区主视频 |
| `videos/video-v1..v4.mp4` | 4 条竖版实拍短片（HLS 转存 mp4） | 视频区可切换列表 |
| `images/video-poster.jpg` | 视频封面 | 视频 poster / 移动端点击播放 |

	规格数值与页面 100% 一致；listing 图中的补充参数（45g 触发力 / 2.4mm 触发行程 / 4.4mm 总行程 / 5000 万次寿命 / 90% 空腔音消除等）同样来自商品页图片文案。评价为页面可见的 8 条真实评价（西语译英，含 1 条 3 星差评，未编造）。

## 回退处理记录

| 情形 | 回退方案 |
| --- | --- |
| 页面无颜色/轴体变体（单一 negro/azul 配色） | Module 10 改为「键帽定制 Style Studio」：展示附赠反色键帽组的三种组合风格，文案如实标注单配色 |
| 视频为 HLS（m3u8）无 mp4 直链 | ffmpeg `-c copy` 无损转存 mp4 本地化，原生 `<video>` 播放 |
| 官方规格表 `huano_red` 与 A+ 图 `Outemu red` 表述不一致 | 规格表保留官方技术表值（huano_red），叙事文案不指名品牌 |
| 评分直方图仅有百分比 | 按 75/14/6/3/2% 原样展示，不推算具体条数 |

## 工程要点

- **GSAP 内存管理**：所有动画经 `useGSAP`（自动 context revert + ScrollTrigger kill），事件回调用 `contextSafe` 包裹并在 cleanup 中移除监听
- **Lenis 协同**：`gsap.ticker` 驱动 `lenis.raf`，`lenis.on('scroll', ScrollTrigger.update)`，`lagSmoothing(0)`，避免双重 tick
- **Three.js 位置**：仅 3 处氛围层 —— Hero 粒子场（2600 粒子）、Use Cases 流光带（ShaderMaterial）、购买区粒子波浪；无任何 3D 产品模型
- **性能降级**：移动端粒子数降至 40%、鼠标视差按 `pointer: coarse` 禁用、Sticky/横向滚动在窄端降级、Canvas 卸载时显式 `gl.dispose()`
- **图片策略**：原始分辨率直出（原生 `<img>`，不经 Next 压缩），Hero 主图 `eager + fetchPriority=high`，其余懒加载
- **可访问性**：全部图片带 alt、视频带 aria-label 与静音/全屏控制、Tab 可聚焦导航、`prefers-reduced-motion` 全局降级

## 模块清单（13 Modules）

	01 Navbar（毛玻璃过渡）· 02 Hero（粒子背景+错位入场）· 03 Key Highlights · 04 Feature Showcase（ScrollTrigger pin）· 05 Video Showcase（幕布揭开）· 06 Specs（Tab+counter+进度条）· 07 Gallery（瀑布流+Lightbox）· 08 Use Cases（流光带+3D 翻转）· 09 Horizontal Scroll（pin 横移）· 10 Style Studio（键帽定制回退）· 11 Reviews（Swiper+评分分布）· 12 Purchase CTA（粒子波浪）· 13 Footer + 吸底购买栏
