/*
 * 文件作用：通用媒体查询 Hook 与 useIsMobile 快捷方式 —— 供 3D 复杂度降级、布局切换使用。
 * 创建日期：2026-07-06
 */

import { useEffect, useState } from "react";

export function useMediaQuery(query: string): boolean {
	const [matches, setMatches] = useState(false);

	useEffect(() => {
		const mq = window.matchMedia(query);
		setMatches(mq.matches);
		const onChange = (e: MediaQueryListEvent) => setMatches(e.matches);
		mq.addEventListener("change", onChange);
		return () => mq.removeEventListener("change", onChange);
	}, [query]);

	return matches;
}

// 是否移动端（用于 3D 降级、导航汉堡菜单等）
export function useIsMobile(): boolean {
	return useMediaQuery("(max-width: 767px)");
}
