/*
 * 文件作用：Hero 3D 键盘（M5）—— @react-three/fiber 程序化键盘：深色底座 + 69 颗 InstancedMesh 键帽
 *           （navy/lime 配色）+ 彩虹 RGB 底光（emissive plane，随时间流动）+ Bloom 辉光。
 *           外层 tiltGroup 固定俯仰 + 鼠标视差，内层 spinGroup 缓慢自转，整体缩放到相机取景内。
 *           仅在桌面/非减少动效时由 Hero 挂载。
 * 创建日期：2026-07-06
 */

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Instances, Instance, RoundedBox } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { buildKeyboard, type KeyColor } from "./keyboardLayout";

const KEY_HEX: Record<KeyColor, string> = {
	dark: "#282a36",
	indigo: "#3d3da0",
	lime: "#c8f94a",
};

// 生成横向彩虹渐变纹理（供底光平面使用）
function useRainbowTexture() {
	return useMemo(() => {
		const c = document.createElement("canvas");
		c.width = 512;
		c.height = 8;
		const ctx = c.getContext("2d")!;
		const g = ctx.createLinearGradient(0, 0, 512, 0);
		const stops = ["#ff2e97", "#ff7a2e", "#f8f84a", "#5cff8f", "#00e5ff", "#5b5bf0", "#8b5cf6", "#ff2e97"];
		stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, 512, 8);
		const tex = new THREE.CanvasTexture(c);
		tex.wrapS = THREE.RepeatWrapping;
		tex.wrapT = THREE.RepeatWrapping;
		return tex;
	}, []);
}

function KeyboardModel() {
	const tiltRef = useRef<THREE.Group>(null);
	const spinRef = useRef<THREE.Group>(null);
	const rainbow = useRainbowTexture();
	const { keys, width, depth } = useMemo(() => buildKeyboard(), []);

	// 缩放到目标宽度，使整块键盘落在相机取景内
	const scale = 8.5 / width;

	useFrame((state, delta) => {
		const spin = spinRef.current;
		const tilt = tiltRef.current;
		// 缓慢左右摆动（±0.4 rad），始终正面朝向观众、键帽可见，不转到背面
		if (spin) spin.rotation.y = Math.sin(state.clock.elapsedTime * 0.32) * 0.4;
		if (tilt) {
			// 正俯仰让键帽顶面朝向相机（俯视 3/4）；鼠标视差叠加，clamp 幅度
			tilt.rotation.x = THREE.MathUtils.lerp(tilt.rotation.x, 0.52 - state.pointer.y * 0.12, 0.06);
			tilt.rotation.z = THREE.MathUtils.lerp(tilt.rotation.z, state.pointer.x * 0.1, 0.06);
		}
		rainbow.offset.x -= delta * 0.16;
	});

	return (
		<group ref={tiltRef} rotation={[0.52, 0, 0]} scale={scale}>
			<group ref={spinRef}>
				{/* 底座 */}
				<RoundedBox args={[width + 0.8, 0.7, depth + 0.8]} radius={0.16} smoothness={4} position={[0, -0.35, 0]}>
					<meshStandardMaterial color="#0c0d12" roughness={0.5} metalness={0.4} />
				</RoundedBox>

				{/* 彩虹 RGB 底光（键帽间隙透出，Bloom 放大） */}
				<mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
					<planeGeometry args={[width + 0.1, depth + 0.1]} />
					<meshBasicMaterial map={rainbow} toneMapped={false} />
				</mesh>

				{/* 键帽（InstancedMesh，逐键配色） */}
				<Instances limit={keys.length}>
					<boxGeometry args={[1, 0.5, 0.92]} />
					<meshStandardMaterial roughness={0.4} metalness={0.05} />
					{keys.map((k, i) => (
						<Instance key={i} position={[k.x, 0.3, k.z]} scale={[k.w, 1, 1]} color={KEY_HEX[k.color]} />
					))}
				</Instances>
			</group>
		</group>
	);
}

export default function KeyboardHero3D() {
	return (
		<Canvas
			className="!absolute inset-0"
			camera={{ position: [0, 4.2, 11.5], fov: 40 }}
			dpr={[1, 1.8]}
			gl={{ antialias: true, alpha: true }}
		>
			<ambientLight intensity={0.9} />
			<directionalLight position={[4, 9, 6]} intensity={2.2} />
			<directionalLight position={[-6, 4, -3]} intensity={0.8} color="#5b5bf0" />
			<pointLight position={[0, 3, 3]} intensity={4} decay={0} color="#dfffa0" />

			<KeyboardModel />

			<EffectComposer>
				<Bloom intensity={0.9} luminanceThreshold={0.5} luminanceSmoothing={0.3} mipmapBlur radius={0.6} />
			</EffectComposer>
		</Canvas>
	);
}
