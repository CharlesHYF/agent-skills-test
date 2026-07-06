/**
 * 文件作用：Three.js 粒子波浪（购买转化区背景）—— 蓝紫渐变点阵自下而上涌动，
 *          营造"能量汇聚"氛围；移动端降密度，nomotion 时渲染静态渐变
 * 创建日期：2026-07-07
 */
'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { motionEnabled, isMobileViewport } from '@/lib/motion'

const CYAN = new THREE.Color('#00D4FF')
const VIOLET = new THREE.Color('#7B2FFF')

/** 波浪点阵：平面网格上的正弦波位移，整体向上缓涌 */
function Wave({ segments }: { segments: number }) {
	const pointsRef = useRef<THREE.Points>(null)

	const { positions, colors, gridCount } = useMemo(() => {
		const gridCount = segments * segments
		const positions = new Float32Array(gridCount * 3)
		const colors = new Float32Array(gridCount * 3)
		const c = new THREE.Color()
		let i = 0
		for (let x = 0; x < segments; x++) {
			for (let z = 0; z < segments; z++) {
				positions[i * 3] = (x / (segments - 1) - 0.5) * 26
				positions[i * 3 + 1] = 0
				positions[i * 3 + 2] = (z / (segments - 1) - 0.5) * 12
				// 颜色按横向位置在蓝紫间渐变
				c.copy(CYAN).lerp(VIOLET, x / (segments - 1))
				colors[i * 3] = c.r
				colors[i * 3 + 1] = c.g
				colors[i * 3 + 2] = c.b
				i++
			}
		}
		return { positions, colors, gridCount }
	}, [segments])

	useFrame(({ clock }) => {
		const points = pointsRef.current
		if (!points) return
		const t = clock.getElapsedTime()
		const pos = points.geometry.attributes.position.array as Float32Array
		for (let i = 0; i < gridCount; i++) {
			const x = pos[i * 3]
			const z = pos[i * 3 + 2]
			// 双正弦叠加形成起伏的波面
			pos[i * 3 + 1] = Math.sin(x * 0.45 + t * 0.9) * 0.7 + Math.cos(z * 0.6 + t * 0.7) * 0.5
		}
		points.geometry.attributes.position.needsUpdate = true
	})

	return (
		<points ref={pointsRef} position={[0, -2.4, 0]} rotation={[0.5, 0, 0]}>
			<bufferGeometry>
				<bufferAttribute attach="attributes-position" args={[positions, 3]} />
				<bufferAttribute attach="attributes-color" args={[colors, 3]} />
			</bufferGeometry>
			<pointsMaterial
				size={0.06}
				vertexColors
				transparent
				opacity={0.6}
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

export default function WaveField({ className }: { className?: string }) {
	const [enabled, setEnabled] = useState(false)
	const [segments, setSegments] = useState(72)

	useEffect(() => {
		setEnabled(motionEnabled())
		// 移动端网格密度约降至 40%（72^2 -> 46^2）
		if (isMobileViewport()) setSegments(46)
	}, [])

	if (!enabled) {
		return (
			<div
				className={className}
				style={{
					background:
						'radial-gradient(ellipse 80% 55% at 50% 100%, rgba(123,47,255,0.16), transparent), radial-gradient(ellipse 60% 40% at 50% 90%, rgba(0,212,255,0.10), transparent)',
				}}
				aria-hidden
			/>
		)
	}

	return (
		<div className={className} aria-hidden>
			<Canvas camera={{ position: [0, 1.5, 9], fov: 55 }} dpr={[1, 1.75]} gl={{ antialias: false, alpha: true }}>
				<DisposeOnUnmount />
				<Wave segments={segments} />
			</Canvas>
		</div>
	)
}
