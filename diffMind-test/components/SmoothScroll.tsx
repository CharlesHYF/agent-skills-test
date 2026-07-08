/**
 * 文件作用：平滑滚动 Provider —— 初始化 Lenis，并把滚动驱动交给 GSAP ticker，
 *           使 ScrollTrigger 与平滑滚动同步。挂载在根布局包裹全站。
 * 创建日期：2026-07-06
 */
"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { syncGSAPWithLenis, ScrollTrigger } from "@/lib/gsap";

// 静态验证开关：URL 带 ?nomotion 时，让所有「减少动态」查询返回 true，
// 全站直接渲染动画终态（用于预览截图/无障碍验证，规避预览标签冻结 rAF 的问题）。
// 该逻辑在模块加载阶段执行，早于各 section 挂载，故其 reduced-motion 判断会命中。
if (
	typeof window !== "undefined" &&
	new URLSearchParams(window.location.search).has("nomotion")
) {
	const orig = window.matchMedia.bind(window);
	window.matchMedia = ((q: string) =>
		q.includes("reduced-motion")
			? ({
					matches: true,
					media: q,
					onchange: null,
					addEventListener() {},
					removeEventListener() {},
					addListener() {},
					removeListener() {},
					dispatchEvent() {
						return false;
					},
				} as MediaQueryList)
			: orig(q)) as typeof window.matchMedia;
}

export default function SmoothScroll({
	children,
}: {
	children: React.ReactNode;
}) {
	useEffect(() => {
		// 尊重用户「减少动态效果」偏好：开启则不启用平滑滚动
		const reduceMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		if (reduceMotion) return;

		const lenis = new Lenis({
			duration: 1.1,
			easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
			smoothWheel: true,
		});

		syncGSAPWithLenis(lenis);

		// 首帧刷新 ScrollTrigger，避免初始定位偏差
		ScrollTrigger.refresh();

		return () => {
			lenis.destroy();
		};
	}, []);

	return <>{children}</>;
}
