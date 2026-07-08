/**
 * 文件作用：Module 08 使用场景 —— tab 切换 + 大图展示，数据来自 product.useCases。
 *           点击 tab 平滑切换（文案 slide/fade + 图片遮罩揭示）；入场时 tab 以 3D
 *           perspective 翻转错位出现。移动端 tab 变横向滚动、图在上文案在下。
 * 创建日期：2026-07-06
 */
"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import GlowPanel from "@/components/ui/GlowPanel";
import SectionHeader from "@/components/ui/SectionHeader";
import Tag from "@/components/ui/Tag";
import Atmosphere from "@/components/three/Atmosphere";
import { cn } from "@/lib/utils";
import { product } from "@/lib/product-data";

export default function UseCases() {
	const ref = useRef<HTMLElement>(null);
	const imageRef = useRef<HTMLDivElement>(null);
	const maskRef = useRef<HTMLDivElement>(null);
	const copyRef = useRef<HTMLDivElement>(null);
	// 当前激活的场景下标
	const [active, setActive] = useState(0);

	const cases = product.useCases;
	const current = cases[active];

	const { contextSafe } = useGSAP(
		() => {
			// 揭示遮罩默认推到右侧之外，确保首图可见（切换时才从左扫过）
			if (maskRef.current) gsap.set(maskRef.current, { xPercent: 101 });

			const reduce = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;
			if (reduce) return;

			const tabs = gsap.utils.toArray<HTMLElement>("[data-usecase-tab]");
			if (!tabs.length) return;

			// tab 以 3D perspective 翻转错位入场
			const tween = gsap.from(tabs, {
				rotateX: 30,
				opacity: 0,
				duration: 0.7,
				stagger: 0.15,
				ease: "power3.out",
				scrollTrigger: {
					trigger: ref.current,
					start: "top 70%",
				},
			});

			return () => {
				tween.scrollTrigger?.kill();
				tween.kill();
			};
		},
		{ scope: ref },
	);

	// 切换场景：文案 slide/fade 进入，图片用遮罩从左到右揭示
	const switchTo = contextSafe((index: number) => {
		if (index === active) return;
		setActive(index);

		const reduce = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		if (reduce) return;

		gsap.fromTo(
			copyRef.current,
			{ x: 24, opacity: 0 },
			{ x: 0, opacity: 1, duration: 0.5, ease: "power2.out" },
		);
		gsap.fromTo(
			imageRef.current,
			{ scale: 1.08 },
			{ scale: 1, duration: 0.7, ease: "power2.out" },
		);
		gsap.fromTo(
			maskRef.current,
			{ xPercent: 0 },
			{ xPercent: 101, duration: 0.7, ease: "power3.inOut" },
		);
	});

	return (
		<section
			ref={ref}
			id="usecases"
			className="relative overflow-hidden bg-ink-900 py-20 sm:py-28"
			style={{ perspective: "1200px" }}
		>
			{/* 弱光氛围层，含 reduced-motion 回退 */}
			<Atmosphere count={1400} rise={0.3} />

			<div className="mx-auto w-full max-w-7xl px-6">
				<SectionHeader
					eyebrow="BUILT FOR"
					title="One Board, Every Scene"
					className="mb-14"
				/>

				<div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
					{/* tab 列表：桌面纵向，移动端横向滚动 */}
					<div
						className="-mx-6 flex gap-3 overflow-x-auto px-6 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0"
						role="tablist"
						aria-label="Use cases"
					>
						{cases.map((c, i) => {
							const isActive = i === active;
							return (
								<button
									key={c.title}
									type="button"
									data-usecase-tab
									role="tab"
									aria-selected={isActive}
									onClick={() => switchTo(i)}
									className={cn(
										"glass shrink-0 rounded-panel border p-5 text-left transition-all duration-300 lg:shrink",
										isActive
											? "border-cyan/50 shadow-glow"
											: "border-ink-600 hover:border-cyan/30",
									)}
								>
									<span className="mb-1 block font-mono text-xs text-cyan/80">
										{String(i + 1).padStart(2, "0")}
									</span>
									<span
										className={cn(
											"font-display text-lg font-semibold transition-colors",
											isActive ? "text-chalk" : "text-muted",
										)}
									>
										{c.title}
									</span>
								</button>
							);
						})}
					</div>

					{/* 当前场景大图 + 文案 */}
					<GlowPanel className="overflow-hidden p-0">
						<div className="relative aspect-[16/10] w-full overflow-hidden">
							<div ref={imageRef} className="absolute inset-0">
								<Image
									key={current.image}
									src={current.image}
									alt={current.title}
									fill
									quality={100}
									sizes="(max-width: 1024px) 100vw, 60vw"
									className="object-cover"
								/>
							</div>
							{/* 揭示遮罩：切换时从左滑出 */}
							<div
								ref={maskRef}
								className="pointer-events-none absolute inset-0 bg-ink-900"
							/>
							<div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/20 to-transparent" />
						</div>

						<div ref={copyRef} className="flex flex-col gap-4 p-6 sm:p-8">
							<h3 className="font-display text-2xl font-bold text-chalk">
								{current.title}
							</h3>
							<p className="text-base leading-relaxed text-muted">
								{current.description}
							</p>
							<div className="flex flex-wrap gap-2">
								{current.tags.map((t) => (
									<Tag key={t}>{t}</Tag>
								))}
							</div>
						</div>
					</GlowPanel>
				</div>
			</div>
		</section>
	);
}
