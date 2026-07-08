/*
 * 文件作用：WebGL 能力检测 —— 决定 Hero 是否渲染 3D 键盘，不可用时回退静态主视觉。
 * 创建日期：2026-07-06
 */

// 检测浏览器是否支持 WebGL（返回 false 时应回退到静态图方案）
export function detectWebGL(): boolean {
	if (typeof window === "undefined") return false;
	try {
		const canvas = document.createElement("canvas");
		return !!(
			window.WebGLRenderingContext &&
			(canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
		);
	} catch {
		return false;
	}
}
