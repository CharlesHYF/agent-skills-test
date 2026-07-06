/**
 * 文件作用：Module 02 英雄区 —— Three.js 粒子背景、标题按单词错位入场、
 *          主图鼠标视差（±15px，粗指针禁用）与滚动 parallax（scale 1.1→1）、双 CTA、卖点 Tag
 * 创建日期：2026-07-07
 */
'use client'

import { useRef } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'
import { motionEnabled, isCoarsePointer } from '@/lib/motion'
import ParticleField from '@/components/three/ParticleField'
import CTAButton from '@/components/ui/CTAButton'
import StarRating from '@/components/ui/StarRating'
import { productData } from '@/lib/product-data'

/** Hero 核心标语（基于 Amazon 标题信息营销化整理，事实未变） */
const HEADLINE_WORDS = 'Compact Power. Wireless Freedom.'.split(' ')

/** 核心卖点 Tag（提炼自 Amazon Bullet Points） */
const TAGS = ['Tri-Mode Wireless', '69 Keys · Ñ', 'Hot-Swap Red Switches', '20 RGB Modes', '70h Battery']

export default function Hero() {
	const rootRef = useRef<HTMLElement>(null)
	const imgWrapRef = useRef<HTMLDivElement>(null)

	useGSAP((_, contextSafe) => {
		if (!motionEnabled()) return
		const tl = gsap.timeline()
		// 标题按单词错位入场
		tl.from('[data-hero-word]', { y: 80, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08 })
			// 副标题延迟淡入
			.from('[data-hero-sub]', { opacity: 0, y: 20, duration: 0.6 }, '+=0.3')
			// Tag 与 CTA 轻弹入场
			.from('[data-hero-tag]', { y: 30, opacity: 0, scale: 0.95, duration: 0.5, stagger: 0.06 }, '-=0.3')
			.from('[data-hero-cta]', { y: 30, opacity: 0, scale: 0.95, duration: 0.6 }, '-=0.2')
		// 主图随滚动从 1.1 收至 1
		gsap.fromTo(
			'[data-hero-img]',
			{ scale: 1.1 },
			{
				scale: 1,
				ease: 'none',
				scrollTrigger: { trigger: rootRef.current, start: 'top top', end: 'bottom top', scrub: 1.2 },
			},
		)
		// 鼠标视差 ±15px（粗指针设备禁用）
		if (!isCoarsePointer() && contextSafe) {
			const onMove = contextSafe((e: MouseEvent) => {
				const nx = (e.clientX / window.innerWidth - 0.5) * 2
				const ny = (e.clientY / window.innerHeight - 0.5) * 2
				gsap.to(imgWrapRef.current, { x: nx * 15, y: ny * 15, duration: 0.6, ease: 'power1.out' })
			})
			window.addEventListener('mousemove', onMove)
			return () => window.removeEventListener('mousemove', onMove)
		}
	}, { scope: rootRef })

	return (
		<section ref={rootRef} id="hero" className="relative flex min-h-screen items-center overflow-hidden pt-24">
			{/* Three.js 粒子背景层 */}
			<ParticleField className="absolute inset-0 -z-10" />
			{/* 底部渐隐，与下一模块衔接 */}
			<div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-40 bg-gradient-to-b from-transparent to-bg-deep" />

			<div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pb-20 md:grid-cols-2 md:px-8">
				<div className="flex flex-col gap-6">
					<span className="font-mono text-xs uppercase tracking-[0.4em] text-accent-cyan">
						TERPORT Z11 · 65% Mechanical
					</span>
					<h1 className="font-display text-5xl font-bold leading-[1.05] md:text-7xl">
						{HEADLINE_WORDS.map((word, i) => (
							<span key={i} className="inline-block overflow-hidden pb-1 align-top">
								<span data-hero-word className={`inline-block ${i >= 2 ? 'text-gradient-neon' : ''}`}>
									{word}&nbsp;
								</span>
							</span>
						))}
					</h1>
					<p data-hero-sub className="max-w-xl text-base leading-relaxed text-text-secondary md:text-lg">
						The 69-key Spanish-layout mechanical keyboard built for play and work — hot-swap red switches,
						tri-mode wireless and customizable RGB, all in a desk-saving 65% frame.
					</p>
					<div className="flex flex-wrap gap-2">
						{TAGS.map((tag) => (
							<span
								data-hero-tag
								key={tag}
								className="glass-panel rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-text-secondary"
							>
								{tag}
							</span>
						))}
					</div>
					<div data-hero-cta className="mt-2 flex flex-wrap items-center gap-4">
						<CTAButton href={productData.buyLink} pulse>
							Shop Now — {productData.price} MXN
						</CTAButton>
						<CTAButton href="#features" variant="secondary" external={false}>
							Explore Features
						</CTAButton>
					</div>
					<div className="mt-1 flex items-center gap-3 text-sm text-text-secondary">
						<StarRating rating={productData.rating ?? 0} />
						<span className="font-mono">
							{productData.rating} · {productData.reviewCount} ratings on Amazon
						</span>
					</div>
				</div>

				<div ref={imgWrapRef} className="relative">
					{/* 主视觉光晕底衬 */}
					<div className="absolute inset-0 -z-10 scale-90 rounded-full bg-gradient-to-tr from-accent-cyan/20 to-accent-violet/25 blur-3xl" />
					{/* eslint-disable-next-line @next/next/no-img-element -- 原始分辨率直出，禁止再压缩 */}
					<img
						data-hero-img
						src={productData.heroImages[0]}
						alt="TERPORT Z11 65% wireless mechanical keyboard, black and blue Spanish layout with RGB backlight"
						className="w-full drop-shadow-[0_24px_60px_rgba(0,212,255,0.18)]"
						loading="eager"
						fetchPriority="high"
					/>
				</div>
			</div>
		</section>
	)
}
