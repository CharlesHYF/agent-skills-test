/**
 * 文件作用：动效总开关 —— 支持 ?nomotion 查询参数与系统 prefers-reduced-motion，
 *          关闭时所有 GSAP/Lenis/Three.js 动效跳过初始化，页面以静态终态呈现
 *          （用于无 RAF 的预览环境截图与无障碍降级）。
 * 创建日期：2026-07-07
 */

/** 判断当前是否允许运行动效（仅客户端调用） */
export function motionEnabled(): boolean {
	if (typeof window === 'undefined') return false
	if (new URLSearchParams(window.location.search).has('nomotion')) return false
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
	return true
}

/** 判断是否为触屏/粗指针设备（用于禁用鼠标视差） */
export function isCoarsePointer(): boolean {
	if (typeof window === 'undefined') return false
	return window.matchMedia('(pointer: coarse)').matches
}

/** 判断是否为移动端视口（用于 Three.js 粒子降级） */
export function isMobileViewport(): boolean {
	if (typeof window === 'undefined') return false
	return window.innerWidth < 768
}
