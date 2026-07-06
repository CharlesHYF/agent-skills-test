/**
 * 文件作用：Module 01 全局导航栏 —— 初始透明悬浮，滚动超过 100vh 后过渡为毛玻璃背景；
 *          锚点导航接入 Lenis 平滑滚动，加载时自上滑入
 * 创建日期：2026-07-07
 */
'use client'

import { useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { motionEnabled } from '@/lib/motion'
import { useLenis } from '@/components/providers/SmoothScrollProvider'
import { BUY_LINK } from '@/lib/product-data'
import { cn } from '@/lib/utils'

const NAV_LINKS = [
	{ label: 'Features', href: '#features' },
	{ label: 'Specs', href: '#specs' },
	{ label: 'Gallery', href: '#gallery' },
	{ label: 'Reviews', href: '#reviews' },
	{ label: 'Buy', href: '#buy' },
]

export default function Navbar() {
	const navRef = useRef<HTMLElement>(null)
	// nomotion 时直接呈现毛玻璃终态
	const [scrolled, setScrolled] = useState(false)
	const lenis = useLenis()

	useGSAP(() => {
		if (!motionEnabled()) {
			setScrolled(true)
			return
		}
		// 加载滑入
		gsap.from(navRef.current, { y: -100, duration: 0.8, ease: 'power2.out' })
		// 滚动超过 100vh 切换毛玻璃背景
		ScrollTrigger.create({
			start: () => window.innerHeight,
			onToggle: (self) => setScrolled(self.isActive),
		})
	}, { scope: navRef })

	/** 锚点点击走 Lenis 平滑滚动 */
	const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
		if (!href.startsWith('#')) return
		e.preventDefault()
		if (lenis) lenis.scrollTo(href, { offset: -72 })
		else document.querySelector(href)?.scrollIntoView()
	}

	return (
		<nav
			ref={navRef}
			className={cn(
				'fixed inset-x-0 top-0 z-50 transition-colors duration-500',
				scrolled ? 'glass-panel border-x-0 border-t-0' : 'bg-transparent',
			)}
			aria-label="Main navigation"
		>
			<div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
				<a
					href="#hero"
					onClick={(e) => handleAnchor(e, '#hero')}
					className="font-display text-lg font-bold tracking-[0.25em] text-text-primary"
				>
					TERPORT<span className="text-accent-cyan">.</span>
				</a>
				<ul className="hidden items-center gap-8 md:flex">
					{NAV_LINKS.map((link) => (
						<li key={link.href}>
							<a
								href={link.href}
								onClick={(e) => handleAnchor(e, link.href)}
								className="group relative py-2 font-mono text-xs uppercase tracking-[0.2em] text-text-secondary transition-colors hover:text-text-primary focus-visible:text-text-primary"
							>
								{link.label}
								{/* 下划线从中心向两侧展开 */}
								<span className="absolute inset-x-0 -bottom-0.5 h-px scale-x-0 bg-gradient-to-r from-accent-cyan to-accent-violet transition-transform duration-300 group-hover:scale-x-100" />
							</a>
						</li>
					))}
				</ul>
				<a
					href={BUY_LINK}
					target="_blank"
					rel="noopener noreferrer"
					className="animate-pulse-glow rounded-full bg-gradient-to-r from-accent-cyan to-accent-violet px-5 py-2 font-display text-xs font-semibold uppercase tracking-wider text-bg-deep transition-transform active:scale-[0.97]"
				>
					Buy Now
				</a>
			</div>
		</nav>
	)
}
