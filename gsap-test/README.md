# TERPORT Z11 · Landing

	品牌营销单页，把 TERPORT Z11 65% 机械键盘（西语 LATAM 布局）导流到 Amazon 下单。
	暗色赛博质感，配色锚定实机（深空黑 + 靛蓝键帽 + 霓虹青柠招牌色），RGB 彩虹仅用于 RGB 展示区。

## 技术栈

	Vite + React 18 + TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger（滚动叙事）·
	Three.js / @react-three/fiber + drei + postprocessing（Hero 程序化 3D 键盘 + Bloom）· lucide-react。

## 开发

```bash
npm install
npm run dev      # 本地开发
npm run build    # 生产构建（tsc -b && vite build）
npm run preview  # 预览产物
```

## 结构

	src/config/product.ts   价格 / Amazon 链接 / 评分等常量（改价只改这里）
	src/i18n/es.ts          西语文案库（网站全部可见文案）
	src/data/reviews.ts     真实公开评价（不含具名真人 / 头像）
	src/lib/                gsap 单例、WebGL 检测
	src/hooks/              reduced-motion、媒体查询
	src/three/              程序化 3D 键盘场景与布局
	src/components/         Navbar、CTA、Reveal、Counter、Keycap、ErrorBoundary 等
	src/sections/           11 个 section（Hero … FinalCTA）

## 降级与无障碍

	- 3D 键盘仅在桌面 + 支持 WebGL + 非减少动效时渲染；否则回退高清实拍。3D 运行时报错由 ErrorBoundary 兜底降级。
	- 尊重 prefers-reduced-motion：关闭大位移动画，内容始终可见。
	- 语义化标签、图片西语 alt、FAQ 用原生 details、CTA 可聚焦。

## 调试参数（QA / 无障碍）

	- ?nomotion  强制静态（等价于 prefers-reduced-motion，内容不依赖动画即可见）
	- ?force3d   强制开启 Hero 3D（用于在非桌面环境验证 3D 场景）

## 素材

	public/product/*.jpg 抓取自 Amazon MX listing B0CCJPP6TZ（自家产品页素材）。
