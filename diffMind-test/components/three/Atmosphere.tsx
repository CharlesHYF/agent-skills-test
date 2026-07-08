/**
 * 文件作用：Three.js 氛围层挂载器 —— 动态导入粒子场（ssr:false），
 *           减少动态偏好时回退为纯 CSS 蓝紫渐变，保证性能与可访问性。
 * 创建日期：2026-07-06
 */
"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const ParticleField = dynamic(() => import("./ParticleField"), {
	ssr: false,
});

type AtmosphereProps = {
	count?: number;
	rise?: number;
	className?: string;
};

export default function Atmosphere({
	count,
	rise,
	className = "absolute inset-0 -z-10",
}: AtmosphereProps) {
	const [enabled, setEnabled] = useState(false);

	useEffect(() => {
		// 尊重减少动态偏好：关闭粒子，仅留静态渐变
		const reduce = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		setEnabled(!reduce);
	}, []);

	// 底层始终有一层 CSS 渐变，作为回退与视觉兜底
	return (
		<div className={className}>
			<div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(203,255,46,0.10),transparent_60%),radial-gradient(circle_at_20%_10%,rgba(47,128,255,0.14),transparent_55%)]" />
			{enabled && (
				<ParticleField
					count={count}
					rise={rise}
					className="absolute inset-0"
				/>
			)}
		</div>
	);
}
