/**
 * 转动与特写操控 Controls
 * 作用: 桌面端用 OrbitControls 全方位轨道拖动 + 滚轮缩放 + 点击部件相机推近特写;
 *       移动端改为横向拖动转动 + 点按查看部件, 纵向滑动交给页面滚动。全程按需渲染。
 * 创建日期: 2026-07-02
 */
import gsap from 'gsap'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { SceneManager } from '../scene/SceneManager'
import type { Product, PartInfo } from '../product/types'

const FOCUS_OFFSET = new THREE.Vector3(2.0, 1.4, 2.8)
const CLICK_THRESHOLD = 6
const MOBILE_BASE_RX = -0.06

export class Controls {
	private isMobile: boolean
	private orbit?: OrbitControls
	private homePos = new THREE.Vector3()
	private homeTarget = new THREE.Vector3()
	private focusedIndex: number | null = null
	private zoomed = false

	private dragging = false
	private downX = 0
	private downY = 0
	private lastX = 0
	private rotY = 0

	constructor(
		private scene: SceneManager,
		private product: Product,
		private canvas: HTMLCanvasElement,
		private onFocusChange: (info: PartInfo | null) => void,
	) {
		this.isMobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 820
	}

	enable(): void {
		if (this.isMobile) this.enableMobile()
		else this.enableDesktop()
	}

	freezeOrbit(): void {
		if (this.orbit) this.orbit.enabled = false
	}

	private enableDesktop(): void {
		const orbit = new OrbitControls(this.scene.camera, this.canvas)
		orbit.enableDamping = false
		orbit.enablePan = false
		orbit.minDistance = 4
		orbit.maxDistance = 30
		orbit.minPolarAngle = 0.12
		orbit.maxPolarAngle = Math.PI * 0.86
		orbit.rotateSpeed = 0.85
		orbit.zoomSpeed = 0.9
		orbit.target.copy(this.scene.getTarget())
		orbit.update()
		orbit.addEventListener('change', () => this.scene.requestRender())
		this.orbit = orbit
		this.homePos.copy(this.scene.camera.position)
		this.homeTarget.copy(orbit.target)

		this.canvas.addEventListener('pointerdown', this.onDown)
		this.canvas.addEventListener('pointerup', this.onUp)
	}

	private onDown = (e: PointerEvent): void => {
		this.downX = e.clientX
		this.downY = e.clientY
	}

	private onUp = (e: PointerEvent): void => {
		const moved = Math.abs(e.clientX - this.downX) + Math.abs(e.clientY - this.downY)
		if (moved <= CLICK_THRESHOLD) this.handleClick(e.clientX, e.clientY, true)
	}

	private enableMobile(): void {
		this.canvas.style.touchAction = 'pan-y'
		this.product.rotateTo(MOBILE_BASE_RX, 0)
		this.canvas.addEventListener('pointerdown', this.onMobileDown)
		this.canvas.addEventListener('pointermove', this.onMobileMove)
		this.canvas.addEventListener('pointerup', this.onMobileUp)
	}

	private onMobileDown = (e: PointerEvent): void => {
		this.dragging = true
		this.downX = e.clientX
		this.downY = e.clientY
		this.lastX = e.clientX
	}

	private onMobileMove = (e: PointerEvent): void => {
		if (!this.dragging) return
		const dx = e.clientX - this.lastX
		this.lastX = e.clientX
		this.rotY += dx * 0.008
		this.product.rotateTo(MOBILE_BASE_RX, this.rotY)
		this.scene.requestRender()
	}

	private onMobileUp = (e: PointerEvent): void => {
		this.dragging = false
		const moved = Math.abs(e.clientX - this.downX) + Math.abs(e.clientY - this.downY)
		if (moved <= CLICK_THRESHOLD) this.handleClick(e.clientX, e.clientY, false)
	}

	private handleClick(x: number, y: number, zoom: boolean): void {
		const hit = this.scene.pick(x, y, this.product.getPickTargets())
		const idx = hit && typeof hit.userData.partIndex === 'number' ? (hit.userData.partIndex as number) : null

		if (idx === null || idx === this.focusedIndex) {
			if (this.zoomed || this.focusedIndex !== null) this.exitFocus(zoom)
			return
		}
		this.focusOn(idx, zoom)
	}

	private focusOn(idx: number, zoom: boolean): void {
		const info = this.product.focusPart(idx)
		this.focusedIndex = idx
		this.onFocusChange(info)
		this.scene.requestRender()
		if (!zoom || !this.orbit) return

		const p = new THREE.Vector3()
		this.product.getPickTargets()[idx].getWorldPosition(p)
		if (!this.zoomed) {
			this.homePos.copy(this.scene.camera.position)
			this.homeTarget.copy(this.orbit.target)
			this.zoomed = true
		}
		this.tweenCamera(p.clone().add(FOCUS_OFFSET), p)
	}

	private exitFocus(zoom: boolean): void {
		this.product.focusPart(null)
		this.focusedIndex = null
		this.onFocusChange(null)
		this.scene.requestRender()
		if (zoom && this.orbit && this.zoomed) this.tweenCamera(this.homePos.clone(), this.homeTarget.clone())
		this.zoomed = false
	}

	private tweenCamera(toPos: THREE.Vector3, toTarget: THREE.Vector3): void {
		if (!this.orbit) return
		const orbit = this.orbit
		orbit.enabled = false
		const cam = this.scene.camera
		gsap.killTweensOf(cam.position)
		gsap.killTweensOf(orbit.target)
		const onUpdate = (): void => {
			cam.lookAt(orbit.target)
			this.scene.requestRender()
		}
		gsap.to(cam.position, { x: toPos.x, y: toPos.y, z: toPos.z, duration: 0.85, ease: 'power3.inOut', onUpdate })
		gsap.to(orbit.target, {
			x: toTarget.x,
			y: toTarget.y,
			z: toTarget.z,
			duration: 0.85,
			ease: 'power3.inOut',
			onUpdate,
			onComplete: () => {
				orbit.update()
				orbit.enabled = true
			},
		})
	}
}
