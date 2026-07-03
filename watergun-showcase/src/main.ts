/**
 * 应用入口 main
 * 作用: 装配场景、产品(优先加载真实分件 glb, 缺失时自动回退占位模型)、
 *       DOM 叠层与交互。拆解由滑块/按钮驱动, 与滚动解耦。
 * 创建日期: 2026-07-02
 */
import gsap from 'gsap'
import { SceneManager } from './scene/SceneManager'
import { ModelProduct } from './product/ModelProduct'
import { PlaceholderGun } from './product/PlaceholderGun'
import { Controls } from './interaction/controls'
import { updateCaption, StoryStep } from './interaction/scrollStory'
import { buildOverlay } from './ui/overlay'
import { createLayerLabels } from './ui/labels'
import type { Product } from './product/types'

const MODEL_URL = '/assets/model.glb'

const STEPS: StoryStep[] = [
	{ at: 0.0, step: '01', title: '整机', desc: '完整状态, 拖拽转动可自由端详。' },
	{ at: 0.3, step: '02', title: '开始分离', desc: '各部件沿其相对整机中心的方向开始炸开。' },
	{ at: 0.6, step: '03', title: '结构展开', desc: '部件间距拉开, 内部结构逐渐清晰。' },
	{ at: 0.85, step: '04', title: '完全展开', desc: '全部部件按径向距离完全分离。' },
]

function clamp01(v: number): number {
	return v < 0 ? 0 : v > 1 ? 1 : v
}

// 尝试加载真实模型, 失败(文件缺失等)时回退占位模型, 保证页面始终可用
async function loadProductWithFallback(): Promise<Product> {
	const real = new ModelProduct(MODEL_URL)
	try {
		await real.load()
		return real
	} catch {
		const placeholder = new PlaceholderGun()
		await placeholder.load()
		return placeholder
	}
}

async function main(): Promise<void> {
	const canvas = document.querySelector<HTMLCanvasElement>('#scene')!
	const overlayEl = document.querySelector<HTMLElement>('#overlay')!

	const scene = new SceneManager(canvas)
	const overlay = buildOverlay(overlayEl)

	const product = await loadProductWithFallback()
	scene.add(product.root)

	const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
	if (reduceMotion) scene.setBloomEnabled(false)

	const labels = createLayerLabels(overlayEl, product.getLayers())
	scene.onFrame(() => labels.reposition(scene.camera))

	scene.start()

	const controls = new Controls(scene, product, canvas, (info) => {
		if (info) overlay.showHud(info)
		else overlay.hideHud()
	})
	controls.enable()

	const explodeProxy = { v: 0 }
	const setExplode = (v: number): void => {
		const p = clamp01(v)
		explodeProxy.v = p
		product.setExplode(p)
		labels.setProgress(p)
		updateCaption(overlay.caption, STEPS, p)
		if (Number(overlay.slider.value) !== p) overlay.slider.value = String(p)
		scene.requestRender()
	}
	const playExplode = (target: number): void => {
		gsap.to(explodeProxy, {
			v: target,
			duration: 1.4,
			ease: 'power2.inOut',
			overwrite: true,
			onUpdate: () => setExplode(explodeProxy.v),
		})
	}
	overlay.wireControls(
		() => playExplode(1),
		() => playExplode(0),
		(v) => {
			gsap.killTweensOf(explodeProxy)
			setExplode(v)
		},
	)

	overlay.hideLoading()

	const intro = gsap.timeline({ onUpdate: () => scene.requestRender() })
	intro
		.from(product.root.scale, { x: 0.85, y: 0.85, z: 0.85, duration: 1.1, ease: 'power3.out' }, 0)
		.from(product.root.rotation, { y: -0.6, duration: 1.2, ease: 'power3.out' }, 0)
		.from(overlay.titleChars, { yPercent: 120, opacity: 0, stagger: 0.04, duration: 0.7, ease: 'power3.out' }, 0.2)
	if (reduceMotion) intro.progress(1)

	if (import.meta.env.DEV) {
		;(window as unknown as { __gun: unknown }).__gun = { scene, product, controls, overlay, labels, intro }
	}
}

main()
