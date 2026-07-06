/**
 * 文件作用：数字滚动组件 —— 进入视口时 GSAP counter 从 0 滚动至目标值，nomotion 时直接显示终值
 * 创建日期：2026-07-07
 */
'use client'

import { useRef } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'
import { motionEnabled } from '@/lib/motion'

type Props = {
	value: number
	decimals?: number
	suffix?: string
	prefix?: string
	className?: string
}

export default function CountUp({ value, decimals = 0, suffix = '', prefix = '', className }: Props) {
	const ref = useRef<HTMLSpanElement>(null)
	const format = (v: number) => `${prefix}${v.toFixed(decimals)}${suffix}`

	useGSAP(() => {
		if (!motionEnabled() || !ref.current) return
		const counter = { v: 0 }
		gsap.to(counter, {
			v: value,
			duration: 1.5,
			ease: 'power1.inOut',
			scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true },
			onUpdate: () => {
				if (ref.current) ref.current.textContent = format(counter.v)
			},
		})
	}, [value])

	// 静态终值兜底：SSR 与 nomotion 下都显示最终数字
	return (
		<span ref={ref} className={className}>
			{format(value)}
		</span>
	)
}
