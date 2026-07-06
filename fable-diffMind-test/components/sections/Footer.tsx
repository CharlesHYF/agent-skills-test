/**
 * 文件作用：Module 13 页脚 —— 品牌名、快速锚点、素材来源免责声明、版权；
 *          返回顶部按钮滚动超 30% 后显示（与吸底购买栏共用逻辑放在 FloatingBuyBar）
 * 创建日期：2026-07-07
 */
'use client'

import { useRef } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'
import { motionEnabled } from '@/lib/motion'
import { useLenis } from '@/components/providers/SmoothScrollProvider'
import { BUY_LINK } from '@/lib/product-data'

const FOOT_LINKS = [
	{ label: 'Features', href: '#features' },
	{ label: 'Specs', href: '#specs' },
	{ label: 'Gallery', href: '#gallery' },
	{ label: 'Reviews', href: '#reviews' },
	{ label: 'Buy', href: '#buy' },
]

export default function Footer() {
	const rootRef = useRef<HTMLElement>(null)
	const lenis = useLenis()

	useGSAP(() => {
		if (!motionEnabled()) return
		gsap.from('[data-footer-col]', {
			y: 30,
			opacity: 0,
			duration: 0.6,
			stagger: 0.1,
			scrollTrigger: { trigger: rootRef.current, start: 'top 92%' },
		})
	}, { scope: rootRef })

	const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
		e.preventDefault()
		if (lenis) lenis.scrollTo(href, { offset: -72 })
		else document.querySelector(href)?.scrollIntoView()
	}

	return (
		<footer ref={rootRef} className="border-t border-panel-metal/40 py-14">
			<div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 md:px-8">
				<div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
					<span data-footer-col className="font-display text-xl font-bold tracking-[0.25em]">
						TERPORT<span className="text-accent-cyan">.</span>
					</span>
					<nav data-footer-col aria-label="Footer navigation">
						<ul className="flex flex-wrap gap-6">
							{FOOT_LINKS.map((link) => (
								<li key={link.href}>
									<a
										href={link.href}
										onClick={(e) => handleAnchor(e, link.href)}
										className="font-mono text-xs uppercase tracking-[0.2em] text-text-secondary transition-colors hover:text-accent-cyan"
									>
										{link.label}
									</a>
								</li>
							))}
						</ul>
					</nav>
				</div>
				<div data-footer-col className="flex flex-col gap-2 border-t border-panel-metal/30 pt-6 text-xs leading-relaxed text-text-secondary/80">
					<p>
						All product information, imagery, video and reviews sourced from Amazon listing{' '}
						<a href={BUY_LINK} target="_blank" rel="noopener noreferrer" className="text-accent-cyan/90 hover:underline">
							B0CCJPP6TZ
						</a>
						. This is a product showcase page; purchases are completed on Amazon México.
					</p>
					<p>© 2026 TERPORT Z11 Showcase. Independent presentation — not affiliated with Amazon.</p>
				</div>
			</div>
		</footer>
	)
}
