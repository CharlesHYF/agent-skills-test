/**
 * 文件作用：Three.js 粒子场氛围层 —— 缓慢上浮的粒子，颜色在电光蓝↔霓虹紫间渐变，
 *           鼠标靠近产生轻微排斥。仅作背景氛围，禁止承载 3D 产品模型。
 *           移动端粒子数降至桌面 40%，unmount 由 R3F 自动 dispose。
 * 创建日期：2026-07-06
 */
"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

type ParticleFieldProps = {
	/** 桌面端粒子数 */
	count?: number;
	/** 上浮速度 */
	rise?: number;
	className?: string;
};

// 粒子点云：位置随机，颜色蓝紫插值，逐帧上浮 + 鼠标排斥
function Points({ count, rise }: { count: number; rise: number }) {
	const ref = useRef<THREE.Points>(null);
	const { viewport, pointer } = useThree();

	// 生成初始位置与颜色（仅一次）
	const { positions, colors } = useMemo(() => {
		const positions = new Float32Array(count * 3);
		const colors = new Float32Array(count * 3);
		const cyan = new THREE.Color("#2F80FF");
		const violet = new THREE.Color("#CBFF2E");
		const tmp = new THREE.Color();
		for (let i = 0; i < count; i++) {
			positions[i * 3] = (Math.random() - 0.5) * 16;
			positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
			positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
			tmp.copy(cyan).lerp(violet, Math.random());
			colors[i * 3] = tmp.r;
			colors[i * 3 + 1] = tmp.g;
			colors[i * 3 + 2] = tmp.b;
		}
		return { positions, colors };
	}, [count]);

	useFrame((_, delta) => {
		const pts = ref.current;
		if (!pts) return;
		const pos = pts.geometry.attributes.position as THREE.BufferAttribute;
		const arr = pos.array as Float32Array;
		// 鼠标世界坐标（近似）
		const mx = (pointer.x * viewport.width) / 2;
		const my = (pointer.y * viewport.height) / 2;
		for (let i = 0; i < count; i++) {
			const ix = i * 3;
			// 上浮，越界后从底部回收
			arr[ix + 1] += rise * delta;
			if (arr[ix + 1] > 6) arr[ix + 1] = -6;
			// 鼠标排斥
			const dx = arr[ix] - mx;
			const dy = arr[ix + 1] - my;
			const dist2 = dx * dx + dy * dy;
			if (dist2 < 4) {
				const f = (1 - dist2 / 4) * 0.04;
				arr[ix] += dx * f;
				arr[ix + 1] += dy * f;
			}
		}
		pos.needsUpdate = true;
		pts.rotation.y += delta * 0.02;
	});

	return (
		<points ref={ref}>
			<bufferGeometry>
				<bufferAttribute
					attach="attributes-position"
					args={[positions, 3]}
				/>
				<bufferAttribute attach="attributes-color" args={[colors, 3]} />
			</bufferGeometry>
			<pointsMaterial
				size={0.045}
				sizeAttenuation
				vertexColors
				transparent
				opacity={0.85}
				depthWrite={false}
				blending={THREE.AdditiveBlending}
			/>
		</points>
	);
}

export default function ParticleField({
	count = 2600,
	rise = 0.6,
	className,
}: ParticleFieldProps) {
	// 移动端降至 40%，尊重减少动态偏好则不渲染（由父层决定回退）
	const isMobile =
		typeof window !== "undefined" && window.innerWidth < 768;
	const finalCount = isMobile ? Math.floor(count * 0.4) : count;

	return (
		<div className={className} aria-hidden>
			<Canvas
				camera={{ position: [0, 0, 8], fov: 60 }}
				dpr={[1, 2]}
				gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
			>
				<Points count={finalCount} rise={rise} />
			</Canvas>
		</div>
	);
}
