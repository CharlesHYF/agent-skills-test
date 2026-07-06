/**
 * 文件作用：Module 11 用户评价 —— 评分汇总（counter+分布条）+ Swiper 轮播（露出半张卡提示滑动），
 *          8 条真实评价译自 Amazon 页面（含 3 星差评，未编造）；底部链接指向 Amazon 评价页
 * 创建日期：2026-07-07
 */
'use client'

import { useRef } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { FreeMode, Mousewheel } from 'swiper/modules'
import { BadgeCheck, ArrowUpRight } from 'lucide-react'
import 'swiper/css'
import 'swiper/css/free-mode'
import { gsap, useGSAP } from '@/lib/gsap'
import { motionEnabled } from '@/lib/motion'
import SectionHeader from '@/components/ui/SectionHeader'
import StarRating from '@/components/ui/StarRating'
import CountUp from '@/components/animations/CountUp'
import GlowPanel from '@/components/ui/GlowPanel'
import { productData, RATING_HISTOGRAM } from '@/lib/product-data'

export default function Reviews() {
	const rootRef = useRef<HTMLElement>(null)

	useGSAP(() => {
		if (!motionEnabled()) return
		// 分布条逐行展开
		gsap.fromTo(
			'[data-hist-bar]',
			{ width: 0 },
			{
				width: (_i, el: HTMLElement) => el.dataset.width ?? '0%',
				duration: 0.9,
				stagger: 0.1,
				ease: 'power2.out',
				scrollTrigger: { trigger: rootRef.current, start: 'top 70%' },
			},
		)
		// 评价卡片依次入场
		gsap.from('[data-review-card]', {
			x: 60,
			opacity: 0,
			duration: 0.6,
			stagger: 0.08,
			scrollTrigger: { trigger: '[data-review-swiper]', start: 'top 80%' },
		})
	}, { scope: rootRef })

	return (
		<section ref={rootRef} id="reviews" className="relative overflow-hidden py-24 md:py-32">
			<div className="mx-auto max-w-7xl px-5 md:px-8">
				<SectionHeader
					eyebrow="Reviews"
					title="What buyers actually say"
					description="Real customer reviews from the Amazon listing — translated from Spanish, imperfections included."
				/>

				{/* 评分汇总 + 分布 */}
				<div className="mb-12 grid gap-8 md:grid-cols-2">
					<div className="flex flex-col items-center justify-center gap-3 md:items-start">
						<div className="flex items-end gap-3">
							<CountUp value={productData.rating ?? 0} decimals={1} className="font-mono text-7xl font-bold text-gradient-neon" />
							<span className="pb-2 font-mono text-sm text-text-secondary">/ 5.0</span>
						</div>
						<StarRating rating={productData.rating ?? 0} size={22} />
						<p className="font-mono text-xs uppercase tracking-wider text-text-secondary">
							{productData.reviewCount} global ratings
						</p>
					</div>
					<div className="flex flex-col justify-center gap-2.5">
						{RATING_HISTOGRAM.map((row) => (
							<div key={row.stars} className="flex items-center gap-3">
								<span className="w-12 font-mono text-xs text-text-secondary">{row.stars} star</span>
								<div className="h-2 flex-1 overflow-hidden rounded-full bg-panel-metal">
									<span
										data-hist-bar
										data-width={`${row.percent}%`}
										className="block h-full rounded-full bg-gradient-to-r from-accent-cyan to-accent-violet"
										style={{ width: `${row.percent}%` }}
									/>
								</div>
								<span className="w-10 text-right font-mono text-xs text-text-secondary">{row.percent}%</span>
							</div>
						))}
					</div>
				</div>

				{/* 评价轮播：可拖拽，露出 0.5 张提示可继续滑动 */}
				<div data-review-swiper>
					<Swiper
						modules={[FreeMode, Mousewheel]}
						className="reviews-swiper !overflow-visible"
						spaceBetween={20}
						slidesPerView={1.15}
						freeMode
						mousewheel={{ forceToAxis: true }}
						grabCursor
						breakpoints={{
							640: { slidesPerView: 1.6 },
							1024: { slidesPerView: 2.5 },
						}}
					>
						{productData.reviews.map((review) => (
							<SwiperSlide key={review.author + review.date}>
								<GlowPanel data-review-card className="flex h-full flex-col gap-3 p-6">
									<div className="flex items-center justify-between">
										<StarRating rating={review.rating} size={14} />
										<span className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-accent-cyan">
											<BadgeCheck size={13} /> Verified Purchase
										</span>
									</div>
									<h3 className="font-display text-base font-semibold">{review.title}</h3>
									<p className="flex-1 text-sm leading-relaxed text-text-secondary">{review.body}</p>
									<p className="font-mono text-xs text-text-secondary/70">
										{review.author} · {review.date}
									</p>
								</GlowPanel>
							</SwiperSlide>
						))}
					</Swiper>
				</div>

				<div className="mt-10 text-center">
					<a
						href={`${productData.buyLink.split('?')[0]}#customerReviews`}
						target="_blank"
						rel="noopener noreferrer"
						className="inline-flex items-center gap-1.5 font-mono text-sm text-accent-cyan underline-offset-4 hover:underline"
					>
						Read all {productData.reviewCount} reviews on Amazon <ArrowUpRight size={15} />
					</a>
				</div>
			</div>
		</section>
	)
}
