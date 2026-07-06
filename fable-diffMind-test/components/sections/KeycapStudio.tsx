/**
 * 文件作用：Module 10 变体展示（回退方案）—— Amazon 页面为单一 negro/azul 配色、无颜色变体，
 *          按 PRD 回退策略改为"键帽定制"展示：附赠反色键帽组的三种组合风格切换；
 *          色块从中心依次弹出，图片淡入切换
 * 创建日期：2026-07-07
 */
'use client'

import { useRef, useState } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'
import { motionEnabled } from '@/lib/motion'
import SectionHeader from '@/components/ui/SectionHeader'
import { cn } from '@/lib/utils'

/** 键帽组合风格（来自 A+ 文案：黑/蓝出厂 + 反色组合 + 荧光点缀，图片均为页面素材） */
const STYLES = [
	{
		name: 'Stock · Black / Blue',
		desc: 'The factory colorway — deep black and navy with fluorescent yellow accents on Esc and spacebar.',
		swatches: ['#16161e', '#3b4a8f', '#d8e64a'],
		image: '/assets/images/hero/hero-01.jpg',
	},
	{
		name: 'Reverse Combo Set',
		desc: 'Swap in the included 69-key reverse-color set for all-black, all-blue or mixed blue-black combinations.',
		swatches: ['#3b4a8f', '#16161e', '#d8e64a'],
		image: '/assets/images/aplus/aplus-06.jpg',
	},
	{
		name: 'Neon Accents',
		desc: 'Double-shot fluorescent keycaps that stay crisp under heavy use — plus 7 spare fluorescent yellow keys in the box.',
		swatches: ['#d8e64a', '#16161e', '#3b4a8f'],
		image: '/assets/images/hero/hero-08.jpg',
	},
]

export default function KeycapStudio() {
	const rootRef = useRef<HTMLElement>(null)
	const [active, setActive] = useState(0)

	useGSAP(() => {
		if (!motionEnabled()) return
		// 色块从中心向外依次弹出
		gsap.from('[data-swatch-group]', {
			scale: 0,
			opacity: 0,
			duration: 0.5,
			ease: 'back.out(1.7)',
			stagger: 0.06,
			scrollTrigger: { trigger: rootRef.current, start: 'top 75%', toggleActions: 'play none none reverse' },
		})
	}, { scope: rootRef })

	useGSAP(() => {
		if (!motionEnabled()) return
		// 风格切换：图片淡入 + 轻微缩放归位
		gsap.fromTo('[data-style-img]', { opacity: 0, scale: 1.02 }, { opacity: 1, scale: 1, duration: 0.4 })
	}, { scope: rootRef, dependencies: [active] })

	const style = STYLES[active]

	return (
		<section ref={rootRef} className="relative py-24 md:py-32">
			<div className="mx-auto max-w-6xl px-5 md:px-8">
				<SectionHeader
					eyebrow="Style Studio"
					title="One board, three attitudes"
					description="The Z11 ships in a single black/blue colorway — with a full reverse-color keycap set included to restyle it your way."
				/>

				<div className="grid items-center gap-10 md:grid-cols-5">
					{/* 风格选择列 */}
					<div className="flex flex-col gap-4 md:col-span-2">
						{STYLES.map((s, i) => (
							<button
								key={s.name}
								data-swatch-group
								onClick={() => setActive(i)}
								className={cn(
									'glass-panel glow-border rounded-2xl p-5 text-left transition-all',
									active === i && 'border-accent-cyan/60 shadow-glow-cyan',
								)}
								aria-pressed={active === i}
							>
								<span className="mb-3 flex items-center gap-2">
									{s.swatches.map((c) => (
										<span
											key={c}
											className={cn(
												'h-6 w-6 rounded-full border border-white/10 transition-transform',
												active === i && 'scale-110',
											)}
											style={{ backgroundColor: c }}
										/>
									))}
								</span>
								<h3 className="font-display text-base font-semibold">{s.name}</h3>
								<p className="mt-1 text-xs leading-relaxed text-text-secondary">{s.desc}</p>
							</button>
						))}
					</div>

					{/* 风格主图 */}
					<div className="md:col-span-3">
						<div className="glass-panel overflow-hidden rounded-3xl p-3">
							{/* eslint-disable-next-line @next/next/no-img-element -- 原始分辨率直出 */}
							<img
								data-style-img
								key={style.image}
								src={style.image}
								alt={`TERPORT Z11 keycap style: ${style.name}`}
								loading="lazy"
								className="w-full rounded-2xl"
							/>
						</div>
					</div>
				</div>
			</div>
		</section>
	)
}
