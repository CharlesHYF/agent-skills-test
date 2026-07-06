/**
 * 文件作用：Module 09 横向滚动画廊 —— 纵向滚动锁定页面、内容横向推进（ScrollTrigger pin + scrub），
 *          各帧内图局部视差 + 居中帧放大，形成纵深；滚动完毕自动解锁
 * 创建日期：2026-07-07
 */
'use client'

import { useRef, useState } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'
import { motionEnabled } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** 横向流帧（特写与场景混排，全部来自 Amazon 素材） */
const FRAMES = [
	{ src: '/assets/images/hero/hero-01.jpg', label: 'Z11 · Full View' },
	{ src: '/assets/images/hero/hero-05.jpg', label: 'Hot-Swap Red Switches' },
	{ src: '/assets/images/aplus/aplus-06.jpg', label: 'Replaceable Keycap Set' },
	{ src: '/assets/images/hero/hero-06.jpg', label: 'Silent Cotton Core' },
	{ src: '/assets/images/aplus/aplus-12.jpg', label: 'RGB Mood · Blue Colorway' },
	{ src: '/assets/images/hero/hero-09.jpg', label: '8° Ergonomic Angle' },
]

export default function HorizontalShowcase() {
	const rootRef = useRef<HTMLElement>(null)
	const trackRef = useRef<HTMLDivElement>(null)
	// 动效关闭时降级为原生横向滚动容器，保证内容可达
	const [staticScroll, setStaticScroll] = useState(false)

	useGSAP(() => {
		if (!motionEnabled()) {
			setStaticScroll(true)
			return
		}
		const track = trackRef.current
		if (!track) return
		// 主横移 tween：ease 必须为 none，保证滚动与位移 1:1
		const scrollTween = gsap.to(track, {
			x: () => -(track.scrollWidth - window.innerWidth),
			ease: 'none',
			scrollTrigger: {
				trigger: rootRef.current,
				pin: true,
				scrub: 1,
				start: 'top top',
				end: () => `+=${track.scrollWidth - window.innerWidth}`,
				invalidateOnRefresh: true,
			},
		})
		// 各帧内图以不同速度局部视差 + 途经中心时放大
		gsap.utils.toArray<HTMLElement>('[data-h-frame]').forEach((frame, i) => {
			const img = frame.querySelector('img')
			gsap.fromTo(
				img,
				{ xPercent: i % 2 === 0 ? -6 : -2 },
				{
					xPercent: i % 2 === 0 ? 6 : 2,
					ease: 'none',
					scrollTrigger: { containerAnimation: scrollTween, trigger: frame, start: 'left right', end: 'right left', scrub: true },
				},
			)
			gsap.fromTo(
				frame,
				{ scale: 0.95 },
				{
					keyframes: [{ scale: 1.05 }, { scale: 0.95 }],
					ease: 'none',
					scrollTrigger: { containerAnimation: scrollTween, trigger: frame, start: 'left center', end: 'right center', scrub: true },
				},
			)
		})
	}, { scope: rootRef })

	return (
		<section ref={rootRef} className={cn('relative bg-bg-graphite', staticScroll ? 'overflow-x-auto' : 'overflow-hidden')}>
			<div className="flex h-screen items-center">
				<div ref={trackRef} className="flex items-center gap-6 pl-[8vw] pr-[8vw] md:gap-10">
					{/* 引导帧 */}
					<div className="w-[70vw] shrink-0 md:w-[26vw]">
						<span className="font-mono text-xs uppercase tracking-[0.35em] text-accent-cyan">{'// '}Close-Up Flow</span>
						<h2 className="mt-4 font-display text-3xl font-bold leading-tight md:text-5xl">
							Scroll through<br />the details<span className="text-gradient-neon">.</span>
						</h2>
					</div>
					{FRAMES.map((f) => (
						<figure key={f.src} data-h-frame className="w-[74vw] shrink-0 overflow-hidden rounded-3xl md:w-[42vw]">
							<div className="overflow-hidden rounded-3xl">
								{/* eslint-disable-next-line @next/next/no-img-element -- 原始分辨率直出 */}
								<img src={f.src} alt={f.label} loading="lazy" className="w-full scale-110 object-cover" />
							</div>
							<figcaption className="mt-3 font-mono text-xs uppercase tracking-wider text-text-secondary">{f.label}</figcaption>
						</figure>
					))}
				</div>
			</div>
		</section>
	)
}
