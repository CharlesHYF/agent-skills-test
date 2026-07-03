/**
 * 通用分件模型 ModelProduct
 * 作用: 加载任意"分离模式"导出的分件 glb(如 AI 组件分割产出), 把顶层节点当作
 *       独立部件, 通用径向爆炸计算爆炸方向, 无需预先知道部件语义或命名。
 *       实现 Product 接口, 可直接替换占位模型 PlaceholderGun。
 * 创建日期: 2026-07-02
 */
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { computeExplodeParts, applyExplode, ExplodablePart } from './explode'
import type { LayerAnchor, Product, PartInfo } from './types'

// 单件高亮时的强调色(叠加自发光, 不破坏原材质)
const HIGHLIGHT_EMISSIVE = new THREE.Color(0x6ea8ff)
const FOCUS_LIFT = 0.35

export class ModelProduct implements Product {
	readonly root = new THREE.Group()

	private parts: ExplodablePart[] = []
	private meshMats = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>()
	private focusedIndex: number | null = null
	private explodeT = 0
	private explodeScale = 1.6

	constructor(private url: string) {}

	async load(): Promise<void> {
		const draco = new DRACOLoader()
		draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/')
		const loader = new GLTFLoader()
		loader.setDRACOLoader(draco)

		const gltf = await loader.loadAsync(this.url)
		const scene = gltf.scene

		// 归一化: 让模型居中并缩放到统一目视尺寸, 便于与占位模型/其它模型机位一致
		const box = new THREE.Box3().setFromObject(scene)
		const size = box.getSize(new THREE.Vector3())
		const center = box.getCenter(new THREE.Vector3())
		const maxDim = Math.max(size.x, size.y, size.z) || 1
		const scale = 3.2 / maxDim
		scene.position.sub(center)
		const wrapper = new THREE.Group()
		wrapper.add(scene)
		wrapper.scale.setScalar(scale)
		this.root.add(wrapper)

		// 顶层子节点视为独立部件(AI 分件通常每个部件是一个顶层节点/mesh)
		const partObjs = [...scene.children].filter((c) => c.type !== 'Light' && c.type !== 'Camera')
		for (const obj of partObjs) {
			obj.traverse((child) => {
				if (child instanceof THREE.Mesh) {
					child.castShadow = true
					child.receiveShadow = true
					this.meshMats.set(child, child.material)
				}
			})
			obj.userData.partIndex = partObjs.indexOf(obj)
		}
		this.parts = computeExplodeParts(partObjs, scene)

		// 按整机尺寸把爆炸幅度换算到归一化后的目视尺度
		this.explodeScale = 1.6
	}

	rotateTo(rx: number, ry: number): void {
		this.root.rotation.x = rx
		this.root.rotation.y = ry
	}

	setExplode(progress: number): void {
		this.explodeT = Math.max(0, Math.min(1, progress))
		applyExplode(this.parts, this.explodeT, this.explodeScale)
	}

	focusPart(index: number | null): PartInfo | null {
		if (this.focusedIndex !== null) this.setHighlight(this.focusedIndex, false)
		this.focusedIndex = index
		if (index === null) return null
		this.setHighlight(index, true)
		const p = this.parts[index]
		const name = p.obj.name || `部件 ${index + 1}`
		return { label: name, sub: `距中心 ${p.distance.toFixed(2)}`, color: '#6ea8ff' }
	}

	getPickTargets(): THREE.Object3D[] {
		return this.parts.map((p) => p.obj)
	}

	getLayers(): LayerAnchor[] {
		return this.parts.map((p, i) => ({ name: p.obj.name || `部件 ${i + 1}`, obj: p.obj }))
	}

	update(): void {}

	dispose(): void {
		this.root.clear()
		this.meshMats.clear()
	}

	// 高亮: 遍历部件内网格叠加自发光, 并沿爆炸方向额外抬升
	private setHighlight(index: number, on: boolean): void {
		const p = this.parts[index]
		p.obj.traverse((child) => {
			if (!(child instanceof THREE.Mesh)) return
			const mat = child.material
			const mats = Array.isArray(mat) ? mat : [mat]
			for (const m of mats) {
				if (!(m instanceof THREE.MeshStandardMaterial)) continue
				m.emissive = on ? HIGHLIGHT_EMISSIVE.clone() : new THREE.Color(0x000000)
				m.emissiveIntensity = on ? 0.5 : 0
			}
		})
		const lift = on ? FOCUS_LIFT : 0
		const base = p.basePos.clone()
		const e = Math.max(0, Math.min(1, this.explodeT))
		const amount = e * this.explodeScale * (0.5 + p.distance * 0.6)
		p.obj.position.copy(base).addScaledVector(p.direction, amount + lift)
	}
}
