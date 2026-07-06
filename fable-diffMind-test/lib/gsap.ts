/**
 * 文件作用：GSAP 插件注册与全局默认参数统一入口，并提供与 Lenis 的 raf 协同函数
 * 创建日期：2026-07-07
 */
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import type Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, useGSAP)
gsap.defaults({ ease: 'power2.out', duration: 0.8 })

/**
 * 将 Lenis 的滚动帧与 GSAP ticker 绑定：
 * Lenis 滚动时刷新 ScrollTrigger，GSAP ticker 驱动 Lenis raf，避免双重 tick
 */
export function syncGSAPWithLenis(lenis: Lenis) {
	lenis.on('scroll', ScrollTrigger.update)
	const tick = (time: number) => {
		lenis.raf(time * 1000)
	}
	gsap.ticker.add(tick)
	gsap.ticker.lagSmoothing(0)
	// 返回解绑函数，供 Provider 卸载时清理
	return () => {
		gsap.ticker.remove(tick)
		lenis.off('scroll', ScrollTrigger.update)
	}
}

export { gsap, ScrollTrigger, useGSAP }
