/**
 * 文件作用：吸底悬浮购买栏 + 返回顶部按钮 —— 页面滚动超过 30% 后显示，
 *          hover 展开显示价格信息，主按钮跳转 Amazon
 * 创建日期：2026-07-07
 */
'use client'

import { useEffect, useState } from 'react'
import { ArrowUp, ShoppingCart } from 'lucide-react'
import { ScrollTrigger } from '@/lib/gsap'
import { motionEnabled } from '@/lib/motion'
import { useLenis } from '@/components/providers/SmoothScrollProvider'
import { productData } from '@/lib/product-data'
import StarRating from '@/components/ui/StarRating'
import { cn } from '@/lib/utils'

export default function FloatingBuyBar() {
	const [visible, setVisible] = useState(false)
	const lenis = useLenis()

	useEffect(() => {
		// nomotion 静态模式下常显，保证功能可用
		if (!motionEnabled()) {
			setVisible(true)
			return
		}
		const trigger = ScrollTrigger.create({
			start: () => document.documentElement.scrollHeight * 0.3 - window.innerHeight,
			onToggle: (self) => setVisible(self.isActive),
		})
		return () => trigger.kill()
	}, [])

	return (
		<div
			className={cn(
				'fixed bottom-5 left-1/2 z-40 -translate-x-1/2 transition-all duration-500',
				visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-24 opacity-0',
			)}
		>
			<div className="group glass-panel flex items-center gap-4 rounded-full py-2 pl-5 pr-2 shadow-glow-cyan">
				{/* hover 展开的价格信息 */}
				<div className="hidden flex-col md:flex">
					<span className="font-display text-sm font-semibold leading-tight">TERPORT Z11</span>
					<span className="flex max-w-0 items-center gap-2 overflow-hidden font-mono text-xs text-text-secondary transition-all duration-500 group-hover:max-w-64">
						<StarRating rating={productData.rating ?? 0} size={11} />
						{productData.rating} · {productData.reviewCount} ratings
					</span>
				</div>
				<span className="font-mono text-lg font-bold text-accent-cyan">{productData.price}</span>
				<a
					href={productData.buyLink}
					target="_blank"
					rel="noopener noreferrer"
					className="animate-pulse-glow flex items-center gap-2 rounded-full bg-gradient-to-r from-accent-cyan to-accent-violet px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-wider text-bg-deep transition-transform active:scale-[0.97]"
				>
					<ShoppingCart size={15} /> Buy on Amazon
				</a>
				<button
					onClick={() => (lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0 }))}
					className="flex h-10 w-10 items-center justify-center rounded-full border border-panel-metal text-text-secondary transition-colors hover:border-accent-cyan hover:text-accent-cyan"
					aria-label="Back to top"
				>
					<ArrowUp size={16} />
				</button>
			</div>
		</div>
	)
}
