/**
 * DOM 叠层 overlay
 * 作用: 构建首屏标题、拆解分步字幕、拆解控制条(复原/滑块/拆解演示)、
 *       单部件特写标注卡与加载态。拆解与滚动解耦: 滚动不驱动拆解。
 * 创建日期: 2026-07-02
 */
import type { PartInfo } from '../product/types'

export interface Overlay {
	caption: HTMLElement
	slider: HTMLInputElement
	titleChars: HTMLElement[]
	showHud(info: PartInfo): void
	hideHud(): void
	hideLoading(): void
	wireControls(onExplode: () => void, onReset: () => void, onSlider: (v: number) => void): void
}

function splitTitle(el: HTMLElement): HTMLElement[] {
	const text = el.textContent ?? ''
	el.textContent = ''
	const chars: HTMLElement[] = []
	for (const ch of text) {
		const span = document.createElement('span')
		span.className = 'char'
		span.textContent = ch
		el.appendChild(span)
		chars.push(span)
	}
	return chars
}

export function buildOverlay(overlayEl: HTMLElement): Overlay {
	overlayEl.innerHTML = `
		<div class="vignette"></div>
		<section class="section hero">
			<div class="hero__kicker">AI 组件分割 · 展示</div>
			<h1 class="hero__title" id="heroTitle">玩具水枪</h1>
			<p class="hero__sub">由 AI 自动分割部件的玩具水枪模型。拖拽转动查看, 用下方滑块或「拆解演示」按部件距中心方向径向炸开, 点击任意部件查看信息。</p>
			<div class="hero__hint">拖拽转动 · 滑块/按钮拆解 · 点击部件查看</div>
		</section>
	`

	const titleEl = overlayEl.querySelector<HTMLElement>('#heroTitle')!
	const titleChars = splitTitle(titleEl)

	const caption = document.createElement('div')
	caption.className = 'caption'
	overlayEl.appendChild(caption)

	const controls = document.createElement('div')
	controls.className = 'controls'
	const btnReset = document.createElement('button')
	btnReset.className = 'btn'
	btnReset.textContent = '复原'
	const slider = document.createElement('input')
	slider.className = 'slider'
	slider.type = 'range'
	slider.min = '0'
	slider.max = '1'
	slider.step = '0.001'
	slider.value = '0'
	slider.setAttribute('aria-label', '拆解进度')
	const btnExplode = document.createElement('button')
	btnExplode.className = 'btn'
	btnExplode.textContent = '拆解演示'
	controls.append(btnReset, slider, btnExplode)
	overlayEl.appendChild(controls)

	const hud = document.createElement('div')
	hud.className = 'hud'
	overlayEl.appendChild(hud)

	const loading = document.createElement('div')
	loading.className = 'loading'
	loading.textContent = '正在加载模型 …'
	overlayEl.appendChild(loading)

	return {
		caption,
		slider,
		titleChars,
		showHud(info: PartInfo): void {
			hud.innerHTML =
				`<div class="hud__key">${info.label}</div>` +
				`<div class="hud__row"><span>信息</span><b>${info.sub}</b></div>` +
				`<div class="hud__row"><span>标识色</span><b style="color:${info.color}">${info.color}</b></div>`
			hud.classList.add('is-visible')
		},
		hideHud(): void {
			hud.classList.remove('is-visible')
		},
		hideLoading(): void {
			loading.classList.add('is-hidden')
			window.setTimeout(() => loading.remove(), 700)
		},
		wireControls(onExplode: () => void, onReset: () => void, onSlider: (v: number) => void): void {
			btnExplode.addEventListener('click', onExplode)
			btnReset.addEventListener('click', onReset)
			slider.addEventListener('input', () => onSlider(Number(slider.value)))
		},
	}
}
