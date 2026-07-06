/**
 * 文件作用：Three.js 粒子场氛围层（Hero 背景）—— 电光蓝-霓虹紫渐变粒子缓慢上浮，
 *          鼠标靠近产生轻微排斥；移动端粒子数降至 40%，nomotion 时渲染静态 CSS 渐变
 * 创建日期：2026-07-07
 */
'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { motionEnabled, isMobileViewport, isCoarsePointer } from '@/lib/motion'

const CYAN = new THREE.Color('#00D4FF')
const VIOLET = new THREE.Color('#7B2FFF')

/** 粒子点云本体：上浮漂移 + 鼠标排斥 */
function Particles({ count }: { count: number }) {
	const pointsRef = useRef<THREE.Points>(null)
	const { viewport, pointer } = useThree()

	// 初始位置、颜色、每粒子漂移速度（仅生成一次）
	const { positions, colors, speeds } = useMemo(() => {
		const positions = new Float32Array(count * 3)
		const colors = new Float32Array(count * 3)
		const speeds = new Float32Array(count)
		const c = new THREE.Color()
		for (let i = 0; i < count; i++) {
			positions[i * 3] = (Math.random() - 0.5) * 22
			positions[i * 3 + 1] = (Math.random() - 0.5) * 14
			positions[i * 3 + 2] = (Math.random() - 0.5) * 8
			c.copy(CYAN).lerp(VIOLET, Math.random())
			colors[i * 3] = c.r
			colors[i * 3 + 1] = c.g
			colors[i * 3 + 2] = c.b
			speeds[i] = 0.12 + Math.random() * 0.35
		}
		return { positions, colors, speeds }
	}, [count])

	const coarse = useMemo(() => isCoarsePointer(), [])

	useFrame((_, delta) => {
		const points = pointsRef.current
		if (!points) return
		const pos = points.geometry.attributes.position.array as Float32Array
		// 鼠标位置换算到场景坐标（粗指针设备跳过排斥计算）
		const mx = pointer.x * viewport.width * 0.5
		const my = pointer.y * viewport.height * 0.5
		for (let i = 0; i < count; i++) {
			const ix = i * 3
			// 缓慢上浮，越界后回到底部循环
			pos[ix + 1] += speeds[i] * delta
			if (pos[ix + 1] > 7) pos[ix + 1] = -7
			if (!coarse) {
				const dx = pos[ix] - mx
				const dy = pos[ix + 1] - my
				const distSq = dx * dx + dy * dy
				// 距离阈值内轻微排斥偏移
				if (distSq < 4 && distSq > 0.0001) {
					const force = (4 - distSq) * 0.012
					pos[ix] += dx * force
					pos[ix + 1] += dy * force
				}
			}
		}
		points.geometry.attributes.position.needsUpdate = true
		points.rotation.y += delta * 0.012
	})

	return (
		<points ref={pointsRef}>
			<bufferGeometry>
				<bufferAttribute attach="attributes-position" args={[positions, 3]} />
				<bufferAttribute attach="attributes-color" args={[colors, 3]} />
			</bufferGeometry>
			<pointsMaterial
				size={0.045}
				vertexColors
				transparent
				opacity={0.75}
				depthWrite={false}
				blending={THREE.AdditiveBlending}
				sizeAttenuation
			/>
		</points>
	)
}

/** 卸载时显式释放 GPU 资源 */
function DisposeOnUnmount() {
	const { gl } = useThree()
	useEffect(() => {
		return () => {
			gl.dispose()
		}
	}, [gl])
	return null
}

export default function ParticleField({ className }: { className?: string }) {
	const [enabled, setEnabled] = useState(false)
	const [count, setCount] = useState(2600)

	useEffect(() => {
		setEnabled(motionEnabled())
		// 移动端粒子数降至桌面端 40%
		if (isMobileViewport()) setCount(Math.round(2600 * 0.4))
	}, [])

	// 静态回退：nomotion / SSR 阶段显示同色系渐变底
	if (!enabled) {
		return (
			<div
				className={className}
				style={{
					background:
						'radial-gradient(ellipse 60% 50% at 30% 40%, rgba(0,212,255,0.10), transparent), radial-gradient(ellipse 50% 45% at 72% 60%, rgba(123,47,255,0.12), transparent)',
				}}
				aria-hidden
			/>
		)
	}

	return (
		<div className={className} aria-hidden>
			<Canvas camera={{ position: [0, 0, 9], fov: 55 }} dpr={[1, 1.75]} gl={{ antialias: false, alpha: true }}>
				<DisposeOnUnmount />
				<Particles count={count} />
			</Canvas>
		</div>
	)
}
