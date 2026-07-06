/**
 * 文件作用：Module 12 购买转化区 —— 全屏沉浸模块：Three.js 粒子波浪自下涌动、
 *          标语逐词 clipPath 弹出、价格脉冲、背景大图鼠标视差（±20px）、信任背书 Badge；
 *          主 CTA 跳转 Amazon 商品页
 * 创建日期：2026-07-07
 */
'use client'

import { useRef } from 'react'
import { Truck, RotateCcw, ShieldCheck, ArrowUp } from 'lucide-react'
import { gsap, useGSAP } from '@/lib/gsap'
import { motionEnabled, isCoarsePointer } from '@/lib/motion'
import WaveField from '@/components/three/WaveField'
import CTAButton from '@/components/ui/CTAButton'
import { useLenis } from '@/components/providers/SmoothScrollProvider'
import { productData } from '@/lib/product-data'

const SLOGAN_WORDS = 'Own the Z11.'.split(' ')

/** 信任背书（来源于 Amazon 页面可见信息：物流/退货/保修） */
const TRUST_BADGES = [
	{ icon: Truck, label: 'Ships via Amazon MX' },
	{ icon: RotateCcw, label: 'Amazon return policy' },
	{ icon: ShieldCheck, label: '1-month warranty' },
]

export default function PurchaseCTA() {
	const rootRef = useRef<HTMLElement>(null)
	const bgRef = useRef<HTMLDivElement>(null)
	const lenis = useLenis()

	useGSAP((_, contextSafe) => {
		if (!motionEnabled()) return
		// 标语逐词从 clipPath 区域弹出
		gsap.from('[data-cta-word]', {
			yPercent: 110,
			duration: 0.8,
			ease: 'power3.out',
			stagger: 0.12,
			scrollTrigger: { trigger: rootRef.current, start: 'top 65%', toggleActions: 'play none none reverse' },
		})
		gsap.from('[data-cta-el]', {
			y: 30,
			opacity: 0,
			duration: 0.6,
			stagger: 0.1,
			scrollTrigger: { trigger: rootRef.current, start: 'top 55%', toggleActions: 'play none none reverse' },
		})
		// 背景大图鼠标视差 ±20px
		if (!isCoarsePointer() && contextSafe) {
			const onMove = contextSafe((e: MouseEvent) => {
				const nx = (e.clientX / window.innerWidth - 0.5) * 2
				const ny = (e.clientY / window.innerHeight - 0.5) * 2
				gsap.to(bgRef.current, { x: nx * 20, y: ny * 20, duration: 0.8, ease: 'power1.out' })
			})
			window.addEventListener('mousemove', onMove)
			return () => window.removeEventListener('mousemove', onMove)
		}
	}, { scope: rootRef })

	return (
		<section ref={rootRef} id="buy" className="relative flex min-h-screen items-center overflow-hidden py-24">
			{/* 背景产品大图 + 暗色蒙版 + 视差 */}
			<div ref={bgRef} className="absolute -inset-6 -z-20">
				{/* eslint-disable-next-line @next/next/no-img-element -- 原始分辨率直出 */}
				<img
					src="/assets/images/aplus/aplus-12.jpg"
					alt=""
					aria-hidden
					loading="lazy"
					className="h-full w-full object-cover opacity-35"
				/>
				<div className="absolute inset-0 bg-gradient-to-b from-bg-deep via-bg-deep/70 to-bg-deep" />
			</div>
			{/* Three.js 粒子波浪：能量自下向上涌动 */}
			<WaveField className="absolute inset-x-0 bottom-0 -z-10 h-2/3" />
			{/* 光束汇聚至 CTA */}
			<div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-gradient-to-tr from-accent-cyan/25 to-accent-violet/25 blur-[100px]" />

			<div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-8 px-5 text-center md:px-8">
				<h2 className="font-display text-6xl font-bold leading-none md:text-8xl">
					{SLOGAN_WORDS.map((word, i) => (
						<span key={i} className="inline-block overflow-hidden pb-2 align-top">
							<span data-cta-word className={`inline-block ${i === 2 ? 'text-gradient-neon' : ''}`}>
								{word}&nbsp;
							</span>
						</span>
					))}
				</h2>
				<p data-cta-el className="max-w-xl text-text-secondary md:text-lg">
					{productData.title} — {productData.rating}★ rated by {productData.reviewCount} buyers on Amazon México.
				</p>

				<div data-cta-el className="flex items-baseline gap-3">
					<span className="animate-pulse-scale font-mono text-5xl font-bold text-text-primary md:text-6xl">
						{productData.price}
					</span>
					<span className="font-mono text-sm uppercase text-text-secondary">MXN</span>
				</div>

				<div data-cta-el className="flex flex-wrap items-center justify-center gap-4">
					<CTAButton href={productData.buyLink} pulse className="px-10 py-4 text-base">
						Buy on Amazon
					</CTAButton>
					<button
						onClick={() => (lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0 }))}
						className="glass-panel inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-display text-sm font-semibold uppercase tracking-wider text-text-primary transition-colors hover:text-accent-cyan"
					>
						<ArrowUp size={16} /> Back to Top
					</button>
				</div>

				<div data-cta-el className="mt-2 flex flex-wrap justify-center gap-6">
					{TRUST_BADGES.map(({ icon: Icon, label }) => (
						<span key={label} className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-text-secondary">
							<Icon size={15} className="text-accent-cyan" /> {label}
						</span>
					))}
				</div>
			</div>
		</section>
	)
}
