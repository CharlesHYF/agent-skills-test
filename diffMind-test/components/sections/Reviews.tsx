/**
 * 文件作用：Module 11 用户评价 —— 顶部汇总（整体评分星级 + GSAP counter 数字 + 评分分布条形图），
 *           评价卡片用 swiper 横向拖拽轮播（响应式约 1.1 / 2.5 张可见），底部外链 Amazon。
 *           动效：评分数字从 0 滚到 4.6、分布条 width:0→目标 stagger、卡片 x:60 淡入。
 * 创建日期：2026-07-06
 */
"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Star } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { gsap } from "@/lib/gsap";
import SectionHeader from "@/components/ui/SectionHeader";
import GlowPanel from "@/components/ui/GlowPanel";
import CTAButton from "@/components/ui/CTAButton";
import { product } from "@/lib/product-data";

/**
 * 星级组件 —— 根据 rating 渲染 5 颗 lucide Star，满星填充 cyan，空星描边灰。
 * @param rating 评分（0–5）
 * @param size   图标像素尺寸
 */
function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
	return (
		<div className="flex items-center gap-0.5">
			{Array.from({ length: 5 }).map((_, i) => {
				const filled = i < Math.round(rating);
				return (
					<Star
						key={i}
						style={{ width: size, height: size }}
						className={filled ? "fill-cyan text-cyan" : "text-ink-600"}
						strokeWidth={1.5}
					/>
				);
			})}
		</div>
	);
}

export default function Reviews() {
	const ref = useRef<HTMLElement>(null);

	// 分布条占比以最大计数为基准，保证最长条铺满
	const maxCount = Math.max(...product.ratingBreakdown.map((r) => r.count), 1);

	useGSAP(
		() => {
			const reduce = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;

			// 减少动态偏好：直接呈现最终态
			if (reduce) {
				const numEl =
					ref.current?.querySelector<HTMLElement>("[data-rating-num]");
				if (numEl) numEl.textContent = product.rating.toFixed(1);
				gsap.utils.toArray<HTMLElement>("[data-dist-bar]").forEach((el) => {
					el.style.width = el.dataset.width ?? "0%";
				});
				gsap.set("[data-review-card]", { opacity: 1, x: 0 });
				return;
			}

			const tweens: gsap.core.Tween[] = [];

			// 评分数字：0 → product.rating（保留 1 位小数）
			const numEl =
				ref.current?.querySelector<HTMLElement>("[data-rating-num]");
			if (numEl) {
				const obj = { v: 0 };
				tweens.push(
					gsap.to(obj, {
						v: product.rating,
						duration: 1.4,
						ease: "power2.out",
						onUpdate: () => {
							numEl.textContent = obj.v.toFixed(1);
						},
						scrollTrigger: { trigger: numEl, start: "top 85%" },
					}),
				);
			}

			// 分布条：width 0 → 目标百分比，stagger 0.1
			tweens.push(
				gsap.fromTo(
					"[data-dist-bar]",
					{ width: "0%" },
					{
						width: (i, el: HTMLElement) => el.dataset.width ?? "0%",
						duration: 1,
						ease: "power2.out",
						stagger: 0.1,
						scrollTrigger: {
							trigger: "[data-dist-list]",
							start: "top 85%",
						},
					},
				),
			);

			// 评价卡片：从 x:60, opacity:0 入场
			tweens.push(
				gsap.from("[data-review-card]", {
					x: 60,
					opacity: 0,
					duration: 0.6,
					ease: "power3.out",
					stagger: 0.08,
					scrollTrigger: {
						trigger: "[data-review-carousel]",
						start: "top 80%",
					},
				}),
			);

			// 手动清理本 scope 下的 ScrollTrigger
			return () => {
				tweens.forEach((t) => {
					t.scrollTrigger?.kill();
					t.kill();
				});
			};
		},
		{ scope: ref },
	);

	return (
		<section
			ref={ref}
			id="reviews"
			className="relative overflow-hidden bg-ink-800 py-20 sm:py-28"
		>
			<div className="pointer-events-none absolute inset-0 -z-10 bg-grid-scan bg-grid opacity-[0.2]" />

			<div className="mx-auto w-full max-w-7xl px-6">
				<SectionHeader
					eyebrow="REVIEWS"
					title="What Owners Say"
					className="mb-14"
				/>

				{/* 顶部汇总：整体评分 + 分布条 */}
				<div className="mb-14 grid grid-cols-1 items-center gap-8 md:grid-cols-[auto_1fr]">
					{/* 整体评分（GSAP counter） */}
					<div className="glass rounded-panel flex flex-col items-center gap-3 px-10 py-8 text-center">
						<div className="font-display text-6xl font-bold text-gradient">
							<span data-rating-num>0.0</span>
						</div>
						<Stars rating={product.rating} size={22} />
						<p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
							{product.reviewCount.toLocaleString()} ratings
						</p>
					</div>

					{/* 评分分布条形图 */}
					<div data-dist-list className="flex flex-col gap-2.5">
						{product.ratingBreakdown.map((row) => {
							const pct = Math.round((row.count / maxCount) * 100);
							return (
								<div key={row.stars} className="flex items-center gap-3">
									<span className="flex w-12 shrink-0 items-center gap-1 font-mono text-xs text-muted">
										{row.stars}
										<Star className="h-3 w-3 fill-cyan text-cyan" />
									</span>
									<div className="h-2 flex-1 overflow-hidden rounded-full bg-ink-700">
										<div
											data-dist-bar
											data-width={`${pct}%`}
											className="h-full rounded-full bg-cyber-gradient"
											style={{ width: `${pct}%` }}
										/>
									</div>
									<span className="w-8 shrink-0 text-right font-mono text-xs text-muted">
										{row.count}
									</span>
								</div>
							);
						})}
					</div>
				</div>

				{/* 评价卡片轮播 */}
				<div data-review-carousel className="-mx-1">
					<Swiper
						grabCursor
						slidesPerView={1.1}
						spaceBetween={20}
						breakpoints={{
							640: { slidesPerView: 1.6, spaceBetween: 20 },
							1024: { slidesPerView: 2.5, spaceBetween: 24 },
						}}
						className="!overflow-visible !px-1"
					>
						{product.reviews.map((review) => (
							<SwiperSlide key={`${review.author}-${review.date}`} className="h-auto">
								{/* GlowPanel 不透传 data-*，用外层 div 承载动画钩子并撑满等高 */}
								<div data-review-card className="h-full">
									<GlowPanel className="flex h-full flex-col gap-4">
										<div className="flex items-center justify-between gap-3">
											<Stars rating={review.rating} />
											<span className="font-mono text-xs text-muted">
												{review.date}
											</span>
										</div>
										<h3 className="font-display text-lg font-semibold text-chalk">
											{review.title}
										</h3>
										<p className="flex-1 text-sm leading-relaxed text-muted">
											{review.body}
										</p>
										<p className="font-mono text-xs uppercase tracking-[0.15em] text-cyan">
											{review.author}
										</p>
									</GlowPanel>
								</div>
							</SwiperSlide>
						))}
					</Swiper>
				</div>

				{/* 底部外链：查看全部评价 */}
				<div className="mt-12 flex justify-center">
					<CTAButton href={product.buyLink} variant="ghost" external>
						See all reviews on Amazon
					</CTAButton>
				</div>
			</div>
		</section>
	);
}
