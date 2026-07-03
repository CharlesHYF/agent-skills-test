/**
 * 占位水枪 PlaceholderGun
 * 作用: 在真实分件 glb 就位前, 用几个简单几何体拼出可辨认的玩具水枪轮廓
 *       (枪管/机身/护圈手柄/扳机/水箱), 验证 Product 接口、径向爆炸、点击特写
 *       等整条交互链路。真实模型到位后在 main.ts 换成 ModelProduct 即可。
 * 创建日期: 2026-07-02
 */
import * as THREE from 'three'
import { computeExplodeParts, applyExplode, ExplodablePart } from './explode'
import type { LayerAnchor, Product, PartInfo } from './types'

interface PartDef {
	name: string
	geo: THREE.BufferGeometry
	color: number
	pos: [number, number, number]
	rot?: [number, number, number]
}

const HIGHLIGHT_EMISSIVE = new THREE.Color(0x6ea8ff)
const FOCUS_LIFT = 0.35

export class PlaceholderGun implements Product {
	readonly root = new THREE.Group()

	private parts: ExplodablePart[] = []
	private mats: THREE.MeshStandardMaterial[] = []
	private disposables: { dispose(): void }[] = []
	private focusedIndex: number | null = null
	private explodeT = 0
	private explodeScale = 1.5

	async load(): Promise<void> {
		const defs: PartDef[] = [
			{ name: '枪管', geo: new THREE.CylinderGeometry(0.16, 0.18, 1.6, 16), color: 0xf2c9d8, pos: [0.9, 0.5, 0], rot: [0, 0, Math.PI / 2] },
			{ name: '导轨', geo: new THREE.BoxGeometry(0.9, 0.1, 0.22), color: 0x7fe3c3, pos: [0.6, 0.68, 0] },
			{ name: '机身', geo: new THREE.BoxGeometry(1.1, 0.55, 0.5), color: 0x9db8e8, pos: [-0.1, 0.42, 0] },
			{ name: '护圈手柄', geo: new THREE.TorusGeometry(0.42, 0.09, 12, 24, Math.PI * 1.3), color: 0xe9e07a, pos: [-0.55, -0.15, 0], rot: [0, 0, -0.5] },
			{ name: '扳机', geo: new THREE.BoxGeometry(0.12, 0.28, 0.18), color: 0xe06fa8, pos: [-0.28, 0.02, 0] },
			{ name: '水箱', geo: new THREE.CylinderGeometry(0.32, 0.32, 0.9, 20), color: 0xc77fe0, pos: [-0.75, -0.55, 0.55] },
			{ name: '箱盖', geo: new THREE.CylinderGeometry(0.34, 0.34, 0.12, 20), color: 0xf2c9d8, pos: [-0.75, -1.02, 0.55] },
			{ name: '软管', geo: new THREE.TorusGeometry(0.22, 0.05, 10, 20, Math.PI), color: 0xbcd7f2, pos: [-0.55, -0.15, 0.4], rot: [Math.PI / 2, 0, 0] },
		]

		const partObjs: THREE.Object3D[] = []
		for (const d of defs) {
			const mat = new THREE.MeshStandardMaterial({ color: d.color, roughness: 0.5, metalness: 0.1 })
			this.mats.push(mat)
			this.disposables.push(d.geo, mat)
			const mesh = new THREE.Mesh(d.geo, mat)
			mesh.position.set(...d.pos)
			if (d.rot) mesh.rotation.set(...d.rot)
			mesh.castShadow = true
			mesh.receiveShadow = true
			mesh.name = d.name
			this.root.add(mesh)
			partObjs.push(mesh)
		}

		this.parts = computeExplodeParts(partObjs, this.root)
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
		return { label: p.obj.name, sub: '占位部件', color: '#' + (this.mats[index]?.color.getHexString() ?? '6ea8ff') }
	}

	getPickTargets(): THREE.Object3D[] {
		return this.parts.map((p) => p.obj)
	}

	getLayers(): LayerAnchor[] {
		return this.parts.map((p) => ({ name: p.obj.name, obj: p.obj }))
	}

	update(): void {}

	dispose(): void {
		for (const d of this.disposables) d.dispose()
		this.root.clear()
	}

	private setHighlight(index: number, on: boolean): void {
		const p = this.parts[index]
		const mat = this.mats[index]
		mat.emissive = on ? HIGHLIGHT_EMISSIVE.clone() : new THREE.Color(0x000000)
		mat.emissiveIntensity = on ? 0.6 : 0
		const lift = on ? FOCUS_LIFT : 0
		const e = Math.max(0, Math.min(1, this.explodeT))
		const amount = e * this.explodeScale * (0.5 + p.distance * 0.6)
		p.obj.position.copy(p.basePos).addScaledVector(p.direction, amount + lift)
	}
}
