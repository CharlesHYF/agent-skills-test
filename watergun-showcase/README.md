# 玩具水枪 · 组件分割展示

	以 AI 组件分割生成的玩具水枪模型为主角的沉浸式单页展示: 转动查看、点击部件检视、径向爆炸拆解。用 Three.js 渲染、GSAP 编排动画。架构上通过 Product 可插拔接口, 加载真实分件 glb 模型或占位模型均可无缝切换。

## 快速开始

```bash
npm install
npm run dev      # 本地开发, 自动打开 http://localhost:5173
npm run build    # 类型检查 + 生产构建
```

## 放入模型素材

	将 AI 组件分割导出的 glb(务必用"分离模式"导出, 保留独立部件节点)放到 `public/assets/model.glb`。缺失时页面自动用占位模型运行, 方便先看交互效果。

## 目录结构

	src/scene/         场景基础设施(渲染器、相机、影棚光照、按需渲染)
	src/product/       Product 接口、通用 glb 加载与径向爆炸的 ModelProduct、占位 PlaceholderGun
	src/interaction/   转动操控与拆解控制
	src/ui/            DOM 叠层(标题、标注引导线、拆解控制条)

## 通用径向爆炸

	不依赖预先知道部件语义, 而是: 取整机包围盒中心, 每个部件的爆炸方向 = 归一化(部件中心 - 整机中心), 拆解进度驱动各部件沿此方向位移。因此任意 AI 分割出的部件数量与命名都能直接生成合理的爆炸视图。

## 可插拔产品架构

	页面只依赖 Product 接口。当前默认 PlaceholderGun(程序化占位)。真实分件 glb 就位后, 在 `main.ts` 中换成 `ModelProduct('/assets/model.glb')` 即可, 页面外壳无需改动。
