/**
 * 文件作用：Module 10 DIY 键帽配色展示 —— 单一 SKU 无购买变体，但随附反色键帽套装可 DIY 换色。
 *           点击 4 个色块切换主展示图（淡入淡出 + 轻微缩放），选中色块 cyan 边框高亮并放大；
 *           色块入场从中心向外依次弹出。event handler 内的 gsap 用 contextSafe 包裹，useGSAP 自动 cleanup。
 * 创建日期：2026-07-06
 */
"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import SectionHeader from "@/components/ui/SectionHeader";
import { product } from "@/lib/product-data";
import { cn } from "@/lib/utils";

export default function KeycapShowcase() {
	const rootRef = useRef<HTMLDivElement>(null);
	// 主展示图容器 ref（用于切换时的淡入淡出动画）
	const imageRef = useRef<HTMLDivElement>(null);
	// 当前选中的键帽配色索引
	const [index, setIndex] = useState(0);

	const combos = product.keycapCombos;

	const { contextSafe } = useGSAP(
		() => {
			const reduce = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;
			if (reduce) return;

			// 色块从中心向外依次弹出（scale:0→1，stagger 0.06）
			gsap.from(".keycap-swatch", {
				scale: 0,
				opacity: 0,
				duration: 0.5,
				ease: "back.out(1.7)",
				stagger: 0.06,
				scrollTrigger: {
					trigger: rootRef.current,
					start: "top 80%",
					toggleActions: "play none none reverse",
				},
			});
		},
		{ scope: rootRef },
	);

	// 切换配色：更新索引并对主展示图做淡入 + 轻微缩放动画（contextSafe 保证受 useGSAP 管理）
	const handleSelect = contextSafe((i: number) => {
		if (i === index) return;
		setIndex(i);
		gsap.fromTo(
			imageRef.current,
			{ opacity: 0, scale: 1.02 },
			{ opacity: 1, scale: 1, duration: 0.4, ease: "power2.out" },
		);
	});

	const active = combos[index];

	return (
		<section
			id="keycaps"
			ref={rootRef}
			className="relative overflow-hidden bg-ink-800 px-6 py-24 md:py-32"
		>
			<div className="mx-auto max-w-6xl">
				<SectionHeader
					eyebrow="MAKE IT YOURS"
					title="Remix Your Keycaps"
					subtitle="One board, many moods. Swap in the bundled reverse-accent keycap set to build all-black, all-blue or blue-black looks — no soldering, just the included puller."
				/>

				<div className="mt-14 grid items-center gap-12 md:grid-cols-2">
					{/* 主展示图 —— 切换时淡入淡出 */}
					<div
						ref={imageRef}
						className="relative aspect-square w-full overflow-hidden rounded-panel border border-ink-600 bg-ink-700"
					>
						<Image
							src={active.image}
							alt={`TERPORT Z11 keycap combo — ${active.name}`}
							fill
							quality={100}
							sizes="(max-width: 768px) 100vw, 50vw"
							className="object-cover"
						/>
						<div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(47,128,255,0.14),transparent_60%)]" />
					</div>

					{/* 右侧：配色名 + 色块选择 + 说明 */}
					<div className="flex flex-col gap-8">
						<div>
							<p className="font-mono text-xs uppercase tracking-[0.3em] text-muted">
								Current combo
							</p>
							<h3 className="mt-2 font-display text-2xl font-bold text-chalk sm:text-3xl">
								{active.name}
							</h3>
						</div>

						{/* 4 个色块 —— 用 combo.color 做背景，选中态 cyan 边框 + 放大 */}
						<div className="flex flex-wrap gap-4">
							{combos.map((combo, i) => (
								<button
									key={combo.name}
									type="button"
									onClick={() => handleSelect(i)}
									aria-label={`Select ${combo.name} keycaps`}
									aria-pressed={i === index}
									className={cn(
										"keycap-swatch relative h-14 w-14 rounded-xl border-2 transition-all duration-200",
										i === index
											? "scale-110 border-cyan shadow-glow"
											: "border-ink-600 hover:border-cyan/40",
									)}
									style={{ backgroundColor: combo.color }}
								/>
							))}
						</div>

						<p className="max-w-md text-base leading-relaxed text-muted">
							Every Z11 ships with a set of reverse-color keycaps plus a
							keycap &amp; switch puller. Mix them with the stock caps to
							dial in your own accent scheme — the double-shot ABS caps
							keep the RGB shining through cleanly.
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}
