/**
 * 通用径向爆炸工具
 * 作用: 不依赖部件语义, 仅按几何位置计算爆炸方向与幅度 ——
 *       取整机包围盒中心, 每个部件的爆炸方向为"部件中心 - 整机中心"的归一化向量,
 *       从而对任意数量、任意命名的 AI 分割部件都能生成合理的爆炸视图。
 * 创建日期: 2026-07-02
 */
import * as THREE from 'three'

export interface ExplodablePart {
	obj: THREE.Object3D
	basePos: THREE.Vector3 // 静止时的局部位置
	direction: THREE.Vector3 // 世界系爆炸方向(单位向量)
	distance: number // 该部件到整机中心的距离(用于按距离缩放位移)
}

function easeOutCubic(x: number): number {
	return 1 - Math.pow(1 - x, 3)
}

/**
 * 为一组顶层部件计算爆炸参数
 * @param parts 顶层部件对象列表(每个是独立可移动的 Object3D)
 * @param root 部件的公共父节点(用于世界->局部方向换算)
 */
export function computeExplodeParts(parts: THREE.Object3D[], root: THREE.Object3D): ExplodablePart[] {
	root.updateWorldMatrix(true, true)

	// 整机世界包围盒中心
	const overallBox = new THREE.Box3()
	for (const p of parts) overallBox.expandByObject(p)
	const overallCenter = overallBox.getCenter(new THREE.Vector3())

	const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert()

	return parts.map((obj) => {
		const box = new THREE.Box3().setFromObject(obj)
		const center = box.getCenter(new THREE.Vector3())
		let dir = center.clone().sub(overallCenter)
		const distance = dir.length()
		dir = distance > 1e-4 ? dir.normalize() : new THREE.Vector3(0, 1, 0)
		// 方向转换到 root 的局部系(位移沿此方向施加在 obj.position 上, obj 是 root 的直接子级)
		const dirLocal = dir.clone().transformDirection(rootInv).normalize()
		return { obj, basePos: obj.position.clone(), direction: dirLocal, distance }
	})
}

/**
 * 按拆解进度把各部件沿其爆炸方向位移
 * @param scale 位移强度系数(整体爆炸幅度)
 */
export function applyExplode(parts: ExplodablePart[], progress: number, scale: number): void {
	const e = easeOutCubic(Math.max(0, Math.min(1, progress)))
	for (const p of parts) {
		const amount = e * scale * (0.5 + p.distance * 0.6)
		p.obj.position.copy(p.basePos).addScaledVector(p.direction, amount)
	}
}
