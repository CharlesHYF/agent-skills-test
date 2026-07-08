/**
 * 文件作用：Module 03 核心卖点速览 —— 深色底横向卡片网格，数据来自 product.keyFeatures，
 *           动态渲染 lucide 图标；滚动进入时卡片 stagger 入场，入场后图标旋转 360°。
 * 创建日期：2026-07-06
 */
"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { gsap } from "@/lib/gsap";
import GlowPanel from "@/components/ui/GlowPanel";
import SectionHeader from "@/components/ui/SectionHeader";
import { product } from "@/lib/product-data";

export default function KeyHighlights() {
	const ref = useRef<HTMLElement>(null);

	useGSAP(
		() => {
			// 尊重减少动态偏好：直接呈现，不做位移/旋转动画
			const reduce = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;
			if (reduce) return;

			const cards = gsap.utils.toArray<HTMLElement>("[data-highlight-card]");
			if (!cards.length) return;

			// 卡片滚动进入时错位入场；入场完成后其内部图标旋转一圈
			const tl = gsap.timeline({
				scrollTrigger: {
					trigger: ref.current,
					start: "top 75%",
				},
			});
			tl.from(cards, {
				y: 60,
				opacity: 0,
				duration: 0.6,
				stagger: 0.1,
				ease: "power3.out",
			}).from(
				"[data-highlight-icon]",
				{
					rotate: 360,
					duration: 0.5,
					stagger: 0.1,
					ease: "power2.out",
				},
				"-=0.2",
			);

			// 手动清理该 scope 下的 ScrollTrigger 实例
			return () => {
				tl.scrollTrigger?.kill();
				tl.kill();
			};
		},
		{ scope: ref },
	);

	return (
		<section
			ref={ref}
			id="highlights"
			className="relative overflow-hidden bg-ink-800 py-20 sm:py-28"
		>
			{/* 弱光网格叠层，营造氛围但不喧宾夺主 */}
			<div className="pointer-events-none absolute inset-0 -z-10 bg-grid-scan bg-grid opacity-[0.25]" />

			<div className="mx-auto w-full max-w-7xl px-6">
				<SectionHeader
					eyebrow="AT A GLANCE"
					title="Everything You Need"
					className="mb-14"
				/>

				<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
					{product.keyFeatures.map((item) => {
						// 动态取用 lucide 图标；缺失时回退到 Sparkles 占位
						const Icon =
							(Icons[item.icon as keyof typeof Icons] as LucideIcon) ??
							Icons.Sparkles;

						return (
							// GlowPanel 不透传自定义 data-* 属性，故用外层 div 承载动画钩子
							<div key={item.title} data-highlight-card className="h-full">
								<GlowPanel interactive className="group h-full">
									<div className="flex h-full flex-col gap-4">
										<span
											data-highlight-icon
											className="inline-flex h-12 w-12 items-center justify-center rounded-panel border border-cyan/20 bg-ink-700/60 text-cyan transition-colors duration-300 group-hover:border-cyan/50"
										>
											<Icon className="h-6 w-6" strokeWidth={1.75} />
										</span>
										<h3 className="font-display text-xl font-semibold text-chalk">
											{item.title}
										</h3>
										<p className="text-sm leading-relaxed text-muted">
											{item.description}
										</p>
									</div>
								</GlowPanel>
							</div>
						);
					})}
				</div>
			</div>
		</section>
	);
}
