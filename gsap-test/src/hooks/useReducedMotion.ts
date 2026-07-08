/*
 * 文件作用：读取用户「减少动效」系统偏好，供动画与 3D 做降级判断。
 *           首帧即同步取值（lazy initializer），避免减少动效用户先应用入场态再回退的闪烁。
 *           另提供 ?nomotion URL 逃生舱，兼作 QA / 无障碍强制静态开关。
 * 创建日期：2026-07-06
 */

import { useEffect, useState } from "react";

function initialReduced(): boolean {
	if (typeof window === "undefined") return false;
	if (window.location.search.includes("nomotion")) return true;
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// 返回 true 表示应减少/关闭动效
export function useReducedMotion(): boolean {
	const [reduced, setReduced] = useState<boolean>(initialReduced);

	useEffect(() => {
		if (typeof window !== "undefined" && window.location.search.includes("nomotion")) return;
		const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
		const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
		mq.addEventListener("change", onChange);
		return () => mq.removeEventListener("change", onChange);
	}, []);

	return reduced;
}
