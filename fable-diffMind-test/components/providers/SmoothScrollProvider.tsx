/**
 * 文件作用：Lenis 平滑滚动 Provider —— 全局唯一实例，与 GSAP ScrollTrigger 协同；
 *          ?nomotion 或 prefers-reduced-motion 时跳过初始化并标记 html[data-nomotion]
 * 创建日期：2026-07-07
 */
'use client'

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import Lenis from 'lenis'
import { syncGSAPWithLenis } from '@/lib/gsap'
import { motionEnabled } from '@/lib/motion'

const LenisContext = createContext<Lenis | null>(null)

/** 获取全局 Lenis 实例（nomotion 时为 null） */
export function useLenis() {
	return useContext(LenisContext)
}

export default function SmoothScrollProvider({ children }: { children: ReactNode }) {
	const [lenis, setLenis] = useState<Lenis | null>(null)
	const rafCleanup = useRef<(() => void) | null>(null)

	useEffect(() => {
		if (!motionEnabled()) {
			// 静态模式：标记根节点，CSS 兜底关闭所有过渡动画
			document.documentElement.dataset.nomotion = '1'
			return
		}
		const instance = new Lenis({
			duration: 1.1,
			smoothWheel: true,
		})
		rafCleanup.current = syncGSAPWithLenis(instance)
		setLenis(instance)
		return () => {
			rafCleanup.current?.()
			instance.destroy()
			setLenis(null)
		}
	}, [])

	return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
}
