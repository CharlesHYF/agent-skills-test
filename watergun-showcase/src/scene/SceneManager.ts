/**
 * 场景管理器 SceneManager
 * 作用: 封装 Three.js 渲染器、相机、影棚级光照(IBL 环境反射 + 阴影)、科技网格地面
 *       与 bloom 后处理; 实现按需渲染(仅在有变化时渲染, 静止时不做 GPU 绘制),
 *       并提供尺寸自适应取景与射线拾取。
 * 创建日期: 2026-07-02
 */
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

const FLOOR_Y = -1.2

export class SceneManager {
	readonly scene = new THREE.Scene()
	readonly camera: THREE.PerspectiveCamera

	private renderer: THREE.WebGLRenderer
	private composer: EffectComposer
	private bloomPass: UnrealBloomPass
	private target = new THREE.Vector3(0, 0.6, 0)
	private raycaster = new THREE.Raycaster()
	private pointer = new THREE.Vector2()

	private needsRender = true
	private useBloom = true
	private raf = 0
	private frameCallbacks: (() => void)[] = []

	constructor(private canvas: HTMLCanvasElement) {
		// 容错: 极少数环境(如标签页尚未真正可见)下 innerWidth/innerHeight 读数为 0,
		// 直接相除会得到 NaN 并一路传导到相机坐标; 兜底一个安全默认值
		const w = window.innerWidth || 1280
		const h = window.innerHeight || 720
		const dpr = Math.min(window.devicePixelRatio || 1, 1.75)

		this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
		this.renderer.setPixelRatio(dpr)
		this.renderer.setSize(w, h)
		this.renderer.shadowMap.enabled = true
		this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
		this.renderer.toneMapping = THREE.ACESFilmicToneMapping
		this.renderer.toneMappingExposure = 1.08

		this.setupBackdrop()

		this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 200)
		this.frameCamera()
		this.camera.lookAt(this.target)

		this.setupEnvironment()
		this.setupLights()
		this.setupFloor()

		const renderPass = new RenderPass(this.scene, this.camera)
		this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.5, 0.5, 0.8)
		const outputPass = new OutputPass()
		this.composer = new EffectComposer(this.renderer)
		this.composer.setPixelRatio(dpr)
		this.composer.setSize(w, h)
		this.composer.addPass(renderPass)
		this.composer.addPass(this.bloomPass)
		this.composer.addPass(outputPass)

		window.addEventListener('resize', this.onResize)
	}

	// 程序化环境贴图(RoomEnvironment): 为材质提供柔和真实反射, 无需外部 HDRI
	private setupEnvironment(): void {
		const pmrem = new THREE.PMREMGenerator(this.renderer)
		const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
		this.scene.environment = envTex
		pmrem.dispose()
	}

	// 影棚三点光
	private setupLights(): void {
		this.scene.add(new THREE.AmbientLight(0x9099b0, 0.22))

		const key = new THREE.DirectionalLight(0xffffff, 2.1)
		key.position.set(7, 14, 8)
		key.castShadow = true
		key.shadow.mapSize.set(2048, 2048)
		key.shadow.camera.near = 1
		key.shadow.camera.far = 42
		key.shadow.camera.left = -12
		key.shadow.camera.right = 12
		key.shadow.camera.top = 12
		key.shadow.camera.bottom = -12
		key.shadow.bias = -0.0004
		key.shadow.normalBias = 0.02
		this.scene.add(key)

		const rim = new THREE.DirectionalLight(0x88aaff, 0.7)
		rim.position.set(-9, 5, -8)
		this.scene.add(rim)

		const fill = new THREE.DirectionalLight(0xffffff, 0.35)
		fill.position.set(0, 4, 12)
		this.scene.add(fill)
	}

	// 天幕: 竖直渐变背景 + 远处雾
	private setupBackdrop(): void {
		const c = document.createElement('canvas')
		c.width = 4
		c.height = 512
		const ctx = c.getContext('2d')!
		const g = ctx.createLinearGradient(0, 0, 0, 512)
		g.addColorStop(0, '#05060b')
		g.addColorStop(0.55, '#0c0e16')
		g.addColorStop(1, '#161a26')
		ctx.fillStyle = g
		ctx.fillRect(0, 0, 4, 512)
		const tex = new THREE.CanvasTexture(c)
		tex.colorSpace = THREE.SRGBColorSpace
		this.scene.background = tex
		this.scene.fog = new THREE.Fog(0x10131c, 26, 72)
	}

	// 地面: 科技网格 + 接触阴影 + 产品下方柔光池
	private setupFloor(): void {
		const floor = new THREE.Mesh(
			new THREE.PlaneGeometry(160, 160),
			new THREE.MeshStandardMaterial({ map: this.createGridTexture(), roughness: 0.9, metalness: 0.0 }),
		)
		floor.rotation.x = -Math.PI / 2
		floor.position.y = FLOOR_Y
		floor.receiveShadow = true
		this.scene.add(floor)

		const glow = new THREE.Mesh(
			new THREE.PlaneGeometry(24, 18),
			new THREE.MeshBasicMaterial({
				map: this.createRadialGlowTexture(),
				transparent: true,
				blending: THREE.AdditiveBlending,
				depthWrite: false,
			}),
		)
		glow.rotation.x = -Math.PI / 2
		glow.position.y = FLOOR_Y + 0.02
		this.scene.add(glow)
	}

	private createGridTexture(): THREE.CanvasTexture {
		const s = 512
		const c = document.createElement('canvas')
		c.width = s
		c.height = s
		const ctx = c.getContext('2d')!
		ctx.fillStyle = '#080910'
		ctx.fillRect(0, 0, s, s)
		ctx.strokeStyle = '#171b28'
		ctx.lineWidth = 1
		for (let i = 0; i <= s; i += 32) {
			ctx.beginPath()
			ctx.moveTo(i, 0)
			ctx.lineTo(i, s)
			ctx.moveTo(0, i)
			ctx.lineTo(s, i)
			ctx.stroke()
		}
		ctx.strokeStyle = '#232a3c'
		ctx.lineWidth = 2
		ctx.strokeRect(0, 0, s, s)
		const tex = new THREE.CanvasTexture(c)
		tex.colorSpace = THREE.SRGBColorSpace
		tex.wrapS = THREE.RepeatWrapping
		tex.wrapT = THREE.RepeatWrapping
		tex.repeat.set(26, 26)
		return tex
	}

	private createRadialGlowTexture(): THREE.CanvasTexture {
		const s = 256
		const c = document.createElement('canvas')
		c.width = s
		c.height = s
		const ctx = c.getContext('2d')!
		const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
		g.addColorStop(0, 'rgba(120, 150, 220, 0.32)')
		g.addColorStop(0.5, 'rgba(90, 115, 180, 0.12)')
		g.addColorStop(1, 'rgba(0, 0, 0, 0)')
		ctx.fillStyle = g
		ctx.fillRect(0, 0, s, s)
		const tex = new THREE.CanvasTexture(c)
		tex.colorSpace = THREE.SRGBColorSpace
		return tex
	}

	// 依据视口比例把相机摆到能放下整机的距离(窄屏/竖屏自动拉远)
	private frameCamera(): void {
		const vFov = (this.camera.fov * Math.PI) / 180
		const halfH = 4.4
		const halfW = 5.2
		const distH = halfH / Math.tan(vFov / 2)
		const hFov = 2 * Math.atan(Math.tan(vFov / 2) * this.camera.aspect)
		const distW = halfW / Math.tan(hFov / 2)
		let dist = Math.max(distH, distW) * 1.05
		if (!Number.isFinite(dist) || dist <= 0) dist = 14 // 兜底: 计算异常时退回一个合理默认距离
		const dir = new THREE.Vector3(0, 0.3, 1).normalize()
		this.camera.position.copy(this.target).add(dir.multiplyScalar(dist))
		this.camera.lookAt(this.target)
	}

	add(obj: THREE.Object3D): void {
		this.scene.add(obj)
	}

	setTarget(x: number, y: number, z: number): void {
		this.target.set(x, y, z)
	}

	getTarget(): THREE.Vector3 {
		return this.target
	}

	start(): void {
		const loop = (): void => {
			this.raf = requestAnimationFrame(loop)
			if (!this.needsRender) return
			this.needsRender = false
			this.renderFrame()
		}
		loop()
	}

	requestRender(): void {
		this.needsRender = true
	}

	renderNow(): void {
		this.renderFrame()
	}

	onFrame(fn: () => void): void {
		this.frameCallbacks.push(fn)
	}

	private renderFrame(): void {
		if (this.useBloom) this.composer.render()
		else this.renderer.render(this.scene, this.camera)
		for (const fn of this.frameCallbacks) fn()
	}

	setBloomEnabled(on: boolean): void {
		this.useBloom = on
		this.requestRender()
	}

	pick(clientX: number, clientY: number, objects: THREE.Object3D[]): THREE.Object3D | null {
		const rect = this.canvas.getBoundingClientRect()
		this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1
		this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1
		this.raycaster.setFromCamera(this.pointer, this.camera)
		const hits = this.raycaster.intersectObjects(objects, false)
		return hits.length > 0 ? hits[0].object : null
	}

	private onResize = (): void => {
		const w = window.innerWidth
		const h = window.innerHeight
		this.camera.aspect = w / h
		this.camera.updateProjectionMatrix()
		this.renderer.setSize(w, h)
		this.composer.setSize(w, h)
		if (w < 820) this.frameCamera()
		this.requestRender()
	}

	dispose(): void {
		cancelAnimationFrame(this.raf)
		window.removeEventListener('resize', this.onResize)
		this.renderer.dispose()
	}
}
