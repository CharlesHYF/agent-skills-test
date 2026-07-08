/**
 * 文件作用：Module 12 购买转化区 —— 全屏沉浸式落地。产品大图作暗蒙版背景，叠一层 Three 能量粒子；
 *           大号 slogan 逐词从下方 clipPath 弹出（Reveal），价格数字持续脉冲缩放循环，
 *           主 CTA 指向 Amazon（external + pulse），次 CTA 返回顶部；含 3 条信任背书 badge。
 *           所有 gsap 走 useGSAP 自动 cleanup，尊重 reduced-motion。
 * 创建日期：2026-07-06
 */
"use client";

import { useRef } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import CTAButton from "@/components/ui/CTAButton";
import Tag from "@/components/ui/Tag";
import Atmosphere from "@/components/three/Atmosphere";
import { product } from "@/lib/product-data";

export default function PurchaseCTA() {
	const rootRef = useRef<HTMLDivElement>(null);
	const priceRef = useRef<HTMLSpanElement>(null);

	// 将 slogan 拆成单词，逐词弹出
	const words = product.tagline.split(" ");

	useGSAP(
		() => {
			const reduce = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;

			if (reduce) {
				gsap.set(".cta-word", { y: 0, clipPath: "inset(0 0 0 0)" });
				return;
			}

			// 主标题逐词从下方 clipPath 弹出
			gsap.from(".cta-word", {
				y: 40,
				clipPath: "inset(100% 0 0 0)",
				duration: 0.7,
				ease: "power3.out",
				stagger: 0.08,
				scrollTrigger: {
					trigger: rootRef.current,
					start: "top 70%",
					toggleActions: "play none none reverse",
				},
			});

			// 价格数字持续轻微脉冲缩放循环（yoyo + repeat）
			gsap.to(priceRef.current, {
				scale: 1.05,
				duration: 1.2,
				ease: "sine.inOut",
				repeat: -1,
				yoyo: true,
			});
		},
		{ scope: rootRef },
	);

	return (
		<section
			id="buy"
			ref={rootRef}
			className="relative flex min-h-screen items-center overflow-hidden px-6 py-24"
		>
			{/* 产品大图背景 + 暗色蒙版 */}
			<div className="absolute inset-0 -z-20">
				<Image
					src={product.heroImages[0]}
					alt={`${product.brand} ${product.model}`}
					fill
					quality={100}
					sizes="100vw"
					className="object-cover"
					priority={false}
				/>
				<div className="absolute inset-0 bg-ink/85" />
				<div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/40" />
			</div>

			{/* Three 能量涌动氛围层 */}
			<Atmosphere count={2000} rise={0.9} className="absolute inset-0 -z-10" />

			<div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-10 text-center">
				{/* 大号 slogan —— 逐词弹出 */}
				<h2 className="font-display text-4xl font-bold leading-tight text-chalk sm:text-5xl md:text-6xl">
					{words.map((word, i) => (
						<span
							key={`${word}-${i}`}
							className="cta-word mr-[0.28em] inline-block"
						>
							{word}
						</span>
					))}
				</h2>

				{/* 价格块：现价（脉冲）+ 原价划线 + 折扣 */}
				<div className="flex flex-col items-center gap-2">
					<div className="flex items-baseline gap-4">
						<span
							ref={priceRef}
							className="inline-block font-display text-5xl font-bold text-gradient sm:text-6xl"
						>
							{product.price}
						</span>
						<span className="font-mono text-lg text-muted line-through">
							{product.originalPrice}
						</span>
						<span className="rounded-full bg-cyan/15 px-3 py-1 font-mono text-sm font-semibold text-cyan">
							{product.discount}
						</span>
					</div>
					<span className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
						{product.currencyNote}
					</span>
				</div>

				{/* 主/次 CTA */}
				<div className="flex flex-col items-center gap-4 sm:flex-row">
					<CTAButton href={product.buyLink} external pulse>
						Buy on Amazon
					</CTAButton>
					<CTAButton href="#top" variant="ghost">
						Back to Top
					</CTAButton>
				</div>

				{/* 信任背书 */}
				<div className="flex flex-wrap items-center justify-center gap-3">
					{product.trustBadges.map((badge) => (
						<Tag key={badge}>{badge}</Tag>
					))}
				</div>
			</div>
		</section>
	);
}
