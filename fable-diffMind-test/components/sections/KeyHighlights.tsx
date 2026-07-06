/**
 * 文件作用：Module 03 核心卖点速览 —— 6 张卡片横向网格（文案来自 Amazon Bullet Points），
 *          滚动 stagger 入场，入场后图标快速旋转一周，hover 发光上浮
 * 创建日期：2026-07-07
 */
'use client'

import { useRef } from 'react'
import { Radio, Keyboard, Zap, Palette, Volume2, Puzzle } from 'lucide-react'
import { gsap, useGSAP } from '@/lib/gsap'
import { motionEnabled } from '@/lib/motion'
import GlowPanel from '@/components/ui/GlowPanel'
import SectionHeader from '@/components/ui/SectionHeader'

/** 卖点卡片（标题+简述从 Amazon Bullet Points 拆分精炼） */
const HIGHLIGHTS = [
	{ icon: Radio, title: 'Tri-Mode Wireless', desc: 'Bluetooth, lag-free 2.4G and detachable USB-C — swap devices with Fn shortcuts.' },
	{ icon: Keyboard, title: '65% Spanish Layout', desc: '69 keys with Ñ and proper accents in a desk-saving, travel-ready frame.' },
	{ icon: Zap, title: 'Hot-Swap Red Switches', desc: 'Linear, fast and quiet — with full-key anti-ghosting for competitive play.' },
	{ icon: Palette, title: '20 RGB Modes', desc: 'Customizable backlighting with 6 brightness levels to match any setup.' },
	{ icon: Volume2, title: 'Silent Dampening Pads', desc: 'Dual internal padding absorbs vibration for quieter, smoother typing.' },
	{ icon: Puzzle, title: 'DIY Keycap Sets', desc: 'Included reverse-color keycaps let you restyle black, blue or mixed combos.' },
]

export default function KeyHighlights() {
	const rootRef = useRef<HTMLElement>(null)

	useGSAP(() => {
		if (!motionEnabled()) return
		gsap.from('[data-highlight-card]', {
			y: 60,
			opacity: 0,
			duration: 0.6,
			stagger: 0.1,
			scrollTrigger: { trigger: rootRef.current, start: 'top 80%', toggleActions: 'play none none reverse' },
		})
		// 入场后图标快速旋转一周
		gsap.from('[data-highlight-icon]', {
			rotate: 360,
			duration: 0.5,
			delay: 0.4,
			stagger: 0.1,
			scrollTrigger: { trigger: rootRef.current, start: 'top 80%' },
		})
	}, { scope: rootRef })

	return (
		<section ref={rootRef} className="bg-cyber-grid relative py-24 md:py-32">
			<div className="mx-auto max-w-7xl px-5 md:px-8">
				<SectionHeader
					eyebrow="Key Highlights"
					title="Everything the Z11 puts on your desk"
					description="Six reasons this 65% board earns its spot — straight from the product's own spec sheet."
				/>
				<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
					{HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
						<GlowPanel key={title} hoverLift data-highlight-card className="p-6">
							<span
								data-highlight-icon
								className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-accent-cyan/15 to-accent-violet/15 text-accent-cyan"
							>
								<Icon size={22} />
							</span>
							<h3 className="mb-2 font-display text-lg font-semibold">{title}</h3>
							<p className="text-sm leading-relaxed text-text-secondary">{desc}</p>
						</GlowPanel>
					))}
				</div>
			</div>
		</section>
	)
}
