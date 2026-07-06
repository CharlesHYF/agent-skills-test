/**
 * 文件作用：Module 04 沉浸式特性展示 —— 左侧图片区 ScrollTrigger pin 固定，右侧特性块滚动推进；
 *          激活块联动左图交叉淡入、竖向高亮指示线、数据 counter；md 以下降级为普通堆叠
 * 创建日期：2026-07-07
 */
'use client'

import { useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { motionEnabled } from '@/lib/motion'
import SectionHeader from '@/components/ui/SectionHeader'
import CountUp from '@/components/animations/CountUp'
import { cn } from '@/lib/utils'

/** 特性章节（描述精炼自 Amazon 卖点与 A+ 文案，数据与页面一致） */
const FEATURES = [
	{
		title: 'Three Connections, Zero Clutter',
		desc: 'Bluetooth (B1/B2), lag-free 2.4GHz USB receiver, or the included 150 cm Type-C cable. Hop between laptop, tablet and console with simple Fn shortcuts — and charge while you play.',
		stat: { value: 3, suffix: '', label: 'connection modes' },
		image: '/assets/images/hero/hero-02.jpg',
	},
	{
		title: 'Hot-Swap Linear Red Switches',
		desc: 'Fast, quiet linear red switches rated for 50 million keystrokes — 45 g actuation at 2.4 mm, 4.4 mm total travel, on a 3-pin hot-swap PCB you can re-switch without soldering. Two spares and a 2-in-1 puller ship in the box.',
		stat: { value: 50, suffix: 'M', label: 'keystroke lifespan' },
		image: '/assets/images/hero/hero-05.jpg',
	},
	{
		title: 'RGB That Matches Your Setup',
		desc: 'Twenty lighting modes with six brightness levels, tuned to shine through the switch housings. Set the mood for competitive nights or calm focus sessions — right from the keyboard.',
		stat: { value: 20, suffix: '', label: 'RGB lighting modes' },
		image: '/assets/images/hero/hero-04.jpg',
	},
	{
		title: 'Built-In Battery, All-Week Stamina',
		desc: 'The integrated 1600 mAh battery delivers up to 70 hours with lights off — 10 hours of non-stop typing per charge, with a 30-minute auto-suspend to stretch every session. Pairs with up to 3 devices over Bluetooth and 2.4G.',
		stat: { value: 70, suffix: 'h', label: 'max battery life' },
		image: '/assets/images/hero/hero-07.jpg',
	},
	{
		title: 'Silent Cotton, Solid Feel',
		desc: 'Two white sound-dampening cotton layers — under the plate and at the base — suppress keystroke vibration, eliminating 90% of hollow sound and cutting overall noise by 20%.',
		stat: { value: 90, suffix: '%', label: 'hollow sound eliminated' },
		image: '/assets/images/hero/hero-06.jpg',
	},
]

export default function FeatureShowcase() {
	const rootRef = useRef<HTMLElement>(null)
	const leftRef = useRef<HTMLDivElement>(null)
	const [active, setActive] = useState(0)

	useGSAP(() => {
		if (!motionEnabled()) return
		const mm = gsap.matchMedia()
		// 仅 md 及以上启用 pin；移动端保持普通堆叠
		mm.add('(min-width: 768px)', () => {
			ScrollTrigger.create({
				trigger: rootRef.current,
				start: 'top 20%',
				endTrigger: '[data-feature-list]',
				end: 'bottom 75%',
				pin: leftRef.current,
				pinSpacing: false,
			})
		})
		// 每个特性块进入视口时切换左侧图片并高亮
		FEATURES.forEach((_, i) => {
			ScrollTrigger.create({
				trigger: `[data-feature-block="${i}"]`,
				start: 'top 60%',
				end: 'bottom 60%',
				onToggle: (self) => {
					if (self.isActive) setActive(i)
				},
			})
		})
		// 右侧标题/段落滑入
		gsap.utils.toArray<HTMLElement>('[data-feature-block]').forEach((block) => {
			const tl = gsap.timeline({
				scrollTrigger: { trigger: block, start: 'top 85%', toggleActions: 'play none none reverse' },
			})
			tl.from(block.querySelector('h3'), { x: -40, opacity: 0, duration: 0.6 })
				.from(block.querySelector('p'), { x: -20, opacity: 0, duration: 0.5 }, '-=0.35')
		})
	}, { scope: rootRef })

	return (
		<section ref={rootRef} id="features" className="relative py-24 md:py-32">
			<div className="mx-auto max-w-7xl px-5 md:px-8">
				<SectionHeader
					eyebrow="Feature Showcase"
					title="Engineered around how you actually type"
					align="left"
				/>
				<div className="grid gap-10 md:grid-cols-2 md:gap-16">
					{/* 左侧固定展示区（移动端隐藏，改用块内图片） */}
					<div ref={leftRef} className="hidden self-start md:block">
						<div className="relative aspect-[5/4] overflow-hidden rounded-3xl">
							{FEATURES.map((f, i) => (
								// eslint-disable-next-line @next/next/no-img-element -- 原始分辨率直出
								<img
									key={f.image}
									src={f.image}
									alt={f.title}
									loading={i === 0 ? 'eager' : 'lazy'}
									className={cn(
										'absolute inset-0 h-full w-full object-cover transition-all duration-[600ms] ease-in-out',
										active === i ? 'scale-100 opacity-100' : 'scale-[0.96] opacity-0',
									)}
								/>
							))}
							{/* 章节切换时变化的氛围光 */}
							<div
								className="pointer-events-none absolute inset-0 transition-colors duration-700"
								style={{
									background: active % 2 === 0
										? 'radial-gradient(ellipse 70% 60% at 30% 70%, rgba(0,212,255,0.14), transparent)'
										: 'radial-gradient(ellipse 70% 60% at 70% 30%, rgba(123,47,255,0.16), transparent)',
								}}
							/>
						</div>
					</div>

					{/* 右侧滚动特性块 */}
					<div data-feature-list className="flex flex-col gap-20 md:gap-40 md:py-16">
						{FEATURES.map((f, i) => (
							<article
								key={f.title}
								data-feature-block={i}
								className={cn(
									'relative border-l-2 pl-6 transition-colors duration-500 md:pl-8',
									active === i ? 'border-accent-cyan' : 'border-panel-metal',
								)}
							>
								{/* 移动端降级：块内直接显示配图 */}
								{/* eslint-disable-next-line @next/next/no-img-element -- 原始分辨率直出 */}
								<img src={f.image} alt={f.title} loading="lazy" className="mb-5 w-full rounded-2xl md:hidden" />
								<span className="font-mono text-xs uppercase tracking-[0.3em] text-accent-cyan">
									0{i + 1}
								</span>
								<h3 className="mb-3 mt-2 font-display text-2xl font-bold md:text-3xl">{f.title}</h3>
								<p className="mb-5 max-w-lg leading-relaxed text-text-secondary">{f.desc}</p>
								<div className="flex items-baseline gap-3">
									<CountUp
										value={f.stat.value}
										suffix={f.stat.suffix}
										className="font-mono text-4xl font-bold text-gradient-neon md:text-5xl"
									/>
									<span className="font-mono text-xs uppercase tracking-wider text-text-secondary">
										{f.stat.label}
									</span>
								</div>
							</article>
						))}
					</div>
				</div>
			</div>
		</section>
	)
}
