/**
 * Product 可插拔产品接口
 * 作用: 定义展示页外壳与具体产品实现之间的统一契约; 外壳只依赖此接口,
 *       底层无论是加载的分件 glb 还是程序化占位模型都可无痛替换
 * 创建日期: 2026-07-02
 */
import type * as THREE from 'three'

// 单部件特写信息: 供 DOM 叠层显示
export interface PartInfo {
	label: string // 部件显示名
	sub: string // 补充信息(如面数/材质/编号)
	color: string // 该部件代表色(css)
}

// 可标注的部件锚点: 名称 + 用于定位标签的代表对象
export interface LayerAnchor {
	name: string
	obj: THREE.Object3D
}

export interface Product {
	// 加载或构建几何资源
	load(): Promise<void>
	// 挂载到场景的根节点
	readonly root: THREE.Object3D
	// 转动到指定角度(弧度)
	rotateTo(rx: number, ry: number): void
	// 设置拆解进度 0..1: 各部件沿其爆炸方向位移
	setExplode(progress: number): void
	// 单部件特写: 传入部件索引升起并高亮, 传 null 复原; 返回该部件信息用于叠层
	focusPart(index: number | null): PartInfo | null
	// 返回可供点击拾取的对象, 每个对象 userData.partIndex 为部件索引
	getPickTargets(): THREE.Object3D[]
	// 返回部件锚点, 供拆解时显示标注(数量多时由调用方自行采样/限量)
	getLayers(): LayerAnchor[]
	// 每帧更新(idle 等)
	update(dt: number): void
	// 释放资源
	dispose(): void
}
