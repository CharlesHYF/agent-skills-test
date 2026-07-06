/**
 * 文件作用：Module 08 使用场景 —— 场景 Tab 切换 + 卡片 perspective 3D 翻转入场，
 *          Three.js 流动光带背景；场景整理自 Amazon 文案（推荐用途：游戏/办公/日常/便携）
 * 创建日期：2026-07-07
 */
'use client'

import { useRef, useState } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'
import { motionEnabled } from '@/lib/motion'
import FlowRibbon from '@/components/three/FlowRibbon'
import SectionHeader from '@/components/ui/SectionHeader'
import GlowPanel from '@/components/ui/GlowPanel'
import { cn } from '@/lib/utils'

/** 使用场景（基于 Amazon "推荐用途：企业/多媒体/个人/日常/游戏" 与卖点文案整理） */
const SCENES = [
	{
		tab: 'Gaming',
		title: 'Competitive Gaming',
		desc: 'Linear red switches respond fast and quiet, while full-key anti-ghosting guarantees every input lands. Works with PS5 and PS4 out of the box — pick 2.4G for lag-free sessions.',
		tags: ['Anti-Ghosting', '2.4G Low Latency', 'PS5 / PS4'],
		image: '/assets/images/hero/hero-04.jpg',
		glow: 'rgba(0,212,255,0.14)',
	},
	{
		tab: 'Office',
		title: 'Work & Programming',
		desc: 'The Spanish LATAM layout keeps Ñ and accents where they belong, pairing with up to 3 devices — hop between desktop, laptop and tablet while silent cotton pads keep long sessions comfortable.',
		tags: ['Ñ + Accents', '3 Devices', 'Windows 11-7'],
		image: '/assets/images/hero/hero-07.jpg',
		glow: 'rgba(123,47,255,0.16)',
	},
	{
		tab: 'Creative',
		title: 'Creative Setups',
		desc: 'Twenty RGB modes and the included reverse-color keycap set make the Z11 the centerpiece of any desk — restyle it in all-black, all-blue or mixed combinations.',
		tags: ['20 RGB Modes', 'DIY Keycaps', 'Reverse Color Set'],
		image: '/assets/images/hero/hero-08.jpg',
		glow: 'rgba(0,212,255,0.12)',
	},
	{
		tab: 'On the Go',
		title: 'Portable Everywhere',
		desc: 'A 65% frame that slips into a backpack, Bluetooth for tablets and phones, and up to 70 hours of battery — your typing feel travels with you.',
		tags: ['65% Compact', 'Bluetooth B1/B2', '70h Battery'],
		image: '/assets/images/hero/hero-02.jpg',
		glow: 'rgba(123,47,255,0.13)',
	},
]

export default function UseCases() {
	const rootRef = useRef<HTMLElement>(null)
	const [active, setActive] = useState(0)

	useGSAP(() => {
		if (!motionEnabled()) return
		// 卡片 3D 翻转入场
		gsap.from('[data-scene-card]', {
			rotateX: 30,
			opacity: 0,
			transformPerspective: 900,
			duration: 0.8,
			stagger: 0.15,
			scrollTrigger: { trigger: rootRef.current, start: 'top 75%', toggleActions: 'play none none reverse' },
		})
	}, { scope: rootRef })

	useGSAP(() => {
		if (!motionEnabled()) return
		// Tab 切换：主面板内容平滑过渡 + 图片遮罩揭示
		gsap.fromTo('[data-scene-panel-text]', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5 })
		gsap.fromTo(
			'[data-scene-panel-img]',
			{ clipPath: 'inset(0 100% 0 0)' },
			{ clipPath: 'inset(0 0% 0 0)', duration: 0.7, ease: 'power3.inOut' },
		)
	}, { scope: rootRef, dependencies: [active] })

	const scene = SCENES[active]

	return (
		<section ref={rootRef} className="relative overflow-hidden py-24 md:py-32">
			{/* Three.js 抽象流动光带背景层 */}
			<FlowRibbon className="absolute inset-0 -z-10 opacity-70" />

			<div className="mx-auto max-w-7xl px-5 md:px-8">
				<SectionHeader
					eyebrow="Use Cases"
					title="One board, every scenario"
					description="Business, multimedia, personal, everyday and gaming — the uses Amazon lists, brought to life."
				/>

				{/* 场景 Tabs */}
				<div className="mb-10 flex flex-wrap justify-center gap-2 md:gap-3" role="tablist" aria-label="Use case scenes">
					{SCENES.map((s, i) => (
						<button
							key={s.tab}
							role="tab"
							aria-selected={active === i}
							onClick={() => setActive(i)}
							className={cn(
								'rounded-full px-5 py-2 font-mono text-xs uppercase tracking-wider transition-all',
								active === i
									? 'border border-accent-cyan bg-accent-cyan/10 text-accent-cyan shadow-glow-cyan'
									: 'glass-panel text-text-secondary hover:text-text-primary',
							)}
						>
							{s.tab}
						</button>
					))}
				</div>

				{/* 主场景面板 */}
				<GlowPanel data-scene-card className="relative overflow-hidden p-0">
					{/* 场景局部发光随 Tab 变化 */}
					<div
						className="pointer-events-none absolute inset-0 transition-all duration-700"
						style={{ background: `radial-gradient(ellipse 60% 80% at 75% 40%, ${scene.glow}, transparent)` }}
					/>
					<div className="grid items-center gap-8 p-6 md:grid-cols-2 md:p-10">
						<div data-scene-panel-text className="flex flex-col gap-4">
							<h3 className="font-display text-2xl font-bold md:text-3xl">{scene.title}</h3>
							<p className="leading-relaxed text-text-secondary">{scene.desc}</p>
							<div className="flex flex-wrap gap-2">
								{scene.tags.map((tag) => (
									<span key={tag} className="rounded-full border border-accent-cyan/30 bg-accent-cyan/5 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-accent-cyan">
										{tag}
									</span>
								))}
							</div>
						</div>
						<div data-scene-panel-img className="overflow-hidden rounded-2xl">
							{/* eslint-disable-next-line @next/next/no-img-element -- 原始分辨率直出 */}
							<img src={scene.image} alt={scene.title} loading="lazy" className="w-full object-cover" />
						</div>
					</div>
				</GlowPanel>

				{/* 场景速览卡（3D 翻转入场） */}
				<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
					{SCENES.map((s, i) => (
						<button key={s.tab} data-scene-card onClick={() => setActive(i)} className="text-left">
							<GlowPanel hoverLift className={cn('h-full p-5 transition-all hover:-translate-y-2', active === i && 'border-accent-cyan/50')}>
								<h4 className="mb-1.5 font-display text-base font-semibold">{s.title}</h4>
								<p className="line-clamp-3 text-xs leading-relaxed text-text-secondary">{s.desc}</p>
							</GlowPanel>
						</button>
					))}
				</div>
			</div>
		</section>
	)
}
