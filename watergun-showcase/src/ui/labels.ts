/**
 * 层标注 labels
 * 作用: 拆解时在各部件旁显示浮动标签(锚点圆点 + 引导线 + 文本), 投影跟随 3D 部件;
 *       按屏幕位置防重叠、出屏隐藏。部件数量可能较多(AI 分件不定量), 超过上限时采样显示。
 * 创建日期: 2026-07-02
 */
import * as THREE from 'three'
import type { LayerAnchor } from '../product/types'

const MAX_LABELS = 10

export interface LayerLabels {
	setProgress(p: number): void
	setActive(active: boolean): void
	reposition(camera: THREE.Camera): void
}

export function createLayerLabels(overlayEl: HTMLElement, allLayers: LayerAnchor[]): LayerLabels {
	// 部件过多时均匀采样, 避免标签堆满屏幕
	const layers =
		allLayers.length <= MAX_LABELS
			? allLayers
			: Array.from({ length: MAX_LABELS }, (_, i) => allLayers[Math.floor((i * allLayers.length) / MAX_LABELS)])

	const container = document.createElement('div')
	container.className = 'labels'
	const chips = layers.map((l) => {
		const chip = document.createElement('div')
		chip.className = 'label-chip'
		chip.innerHTML =
			`<span class="label-chip__dot"></span>` +
			`<span class="label-chip__line"></span>` +
			`<span class="label-chip__text">${l.name}</span>`
		container.appendChild(chip)
		return chip
	})
	overlayEl.appendChild(container)

	const tmp = new THREE.Vector3()
	let progress = 0
	let active = true

	const applyOpacity = (): void => {
		const vis = active ? Math.max(0, Math.min(1, (progress - 0.15) / 0.25)) : 0
		container.style.opacity = String(vis)
	}

	return {
		setProgress(p: number): void {
			progress = p
			applyOpacity()
		},
		setActive(a: boolean): void {
			active = a
			container.style.display = a ? '' : 'none'
			applyOpacity()
		},
		reposition(camera: THREE.Camera): void {
			if (!active || progress <= 0.15) return
			const w = window.innerWidth
			const h = window.innerHeight
			const items = layers.map((l, i) => {
				l.obj.getWorldPosition(tmp)
				tmp.project(camera)
				const onScreen = tmp.z < 1 && tmp.x > -1 && tmp.x < 1 && tmp.y > -1 && tmp.y < 1
				return { i, sx: (tmp.x * 0.5 + 0.5) * w, sy: (-tmp.y * 0.5 + 0.5) * h, onScreen }
			})
			const minGap = 36
			const vis = items.filter((it) => it.onScreen).sort((a, b) => a.sy - b.sy)
			for (let j = 1; j < vis.length; j++) {
				if (vis[j].sy - vis[j - 1].sy < minGap) vis[j].sy = vis[j - 1].sy + minGap
			}
			for (const it of items) {
				const chip = chips[it.i]
				if (!it.onScreen) {
					chip.style.display = 'none'
					continue
				}
				chip.style.display = ''
				const sx = Math.min(it.sx, w - 200)
				const sy = Math.max(24, Math.min(h - 24, it.sy))
				chip.style.transform = `translate(${sx}px, ${sy}px) translateY(-50%)`
			}
		},
	}
}
