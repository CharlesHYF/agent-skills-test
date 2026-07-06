/**
 * 文件作用：Three.js 抽象流动光带（使用场景区背景）—— ShaderMaterial 噪声流光平面，
 *          颜色呼应品牌蓝紫主色；nomotion 时渲染静态渐变
 * 创建日期：2026-07-07
 */
'use client'

import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { motionEnabled } from '@/lib/motion'

/** 流光平面：片元着色器内做横向流动的伪噪声光带 */
function Ribbon() {
	const matRef = useRef<THREE.ShaderMaterial>(null)

	useFrame(({ clock }) => {
		if (matRef.current) matRef.current.uniforms.uTime.value = clock.getElapsedTime()
	})

	return (
		<mesh scale={[16, 9, 1]}>
			<planeGeometry args={[1, 1]} />
			<shaderMaterial
				ref={matRef}
				transparent
				depthWrite={false}
				blending={THREE.AdditiveBlending}
				uniforms={{
					uTime: { value: 0 },
					uCyan: { value: new THREE.Color('#00D4FF') },
					uViolet: { value: new THREE.Color('#7B2FFF') },
				}}
				vertexShader={/* glsl */ `
					varying vec2 vUv;
					void main() {
						vUv = uv;
						gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
					}
				`}
				fragmentShader={/* glsl */ `
					uniform float uTime;
					uniform vec3 uCyan;
					uniform vec3 uViolet;
					varying vec2 vUv;

					// 简易一维伪噪声
					float hash(float n) { return fract(sin(n) * 43758.5453123); }
					float noise(float x) {
						float i = floor(x);
						float f = fract(x);
						return mix(hash(i), hash(i + 1.0), smoothstep(0.0, 1.0, f));
					}

					void main() {
						// 三条横向流动光带，纵向位置由噪声轻微起伏
						float glow = 0.0;
						for (int k = 0; k < 3; k++) {
							float fk = float(k);
							float y = 0.25 + fk * 0.25 + (noise(vUv.x * 3.0 + uTime * 0.25 + fk * 7.0) - 0.5) * 0.18;
							float d = abs(vUv.y - y);
							glow += smoothstep(0.06, 0.0, d) * (0.5 + 0.5 * noise(vUv.x * 6.0 - uTime * 0.5 + fk * 13.0));
						}
						vec3 color = mix(uCyan, uViolet, vUv.x);
						gl_FragColor = vec4(color * glow, glow * 0.35);
					}
				`}
			/>
		</mesh>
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

export default function FlowRibbon({ className }: { className?: string }) {
	const [enabled, setEnabled] = useState(false)

	useEffect(() => {
		setEnabled(motionEnabled())
	}, [])

	if (!enabled) {
		return (
			<div
				className={className}
				style={{
					background:
						'linear-gradient(100deg, transparent 20%, rgba(0,212,255,0.07) 40%, rgba(123,47,255,0.09) 60%, transparent 80%)',
				}}
				aria-hidden
			/>
		)
	}

	return (
		<div className={className} aria-hidden>
			<Canvas camera={{ position: [0, 0, 5], fov: 60 }} dpr={[1, 1.5]} gl={{ antialias: false, alpha: true }}>
				<DisposeOnUnmount />
				<Ribbon />
			</Canvas>
		</div>
	)
}
