/**
 * 文件作用：Module 02 英雄区 —— 主标题按单词错位入场、副标题延迟淡入、双 CTA、
 *           产品主图鼠标视差 + 滚动 parallax，Three.js 粒子背景。移动端禁用鼠标视差。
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

export default function Hero() {
	const ref = useRef<HTMLElement>(null);
	const imgRef = useRef<HTMLDivElement>(null);

	const titleWords = product.title.split(" ");

	useGSAP(
		(_ctx, contextSafe) => {
			const reduce = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;

			const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
			// 主标题按单词错位入场
			tl.from("[data-hero-word]", {
				y: 80,
				opacity: 0,
				duration: 0.7,
				stagger: 0.08,
			})
				// 副标题延迟淡入
				.from(
					"[data-hero-sub]",
					{ y: 20, opacity: 0, duration: 0.6 },
					"+=0.3",
				)
				// Tag 与 CTA 淡入
				.from(
					"[data-hero-tag]",
					{ y: 16, opacity: 0, duration: 0.5, stagger: 0.06 },
					"-=0.2",
				)
				.from(
					"[data-hero-cta]",
					{ y: 30, opacity: 0, scale: 0.95, duration: 0.5, stagger: 0.1 },
					"-=0.2",
				);

			// 产品主图：初始放大，随滚动收回 + 视差上移
			gsap.fromTo(
				imgRef.current,
				{ scale: 1.1 },
				{
					scale: 1,
					yPercent: -12,
					ease: "none",
					scrollTrigger: {
						trigger: ref.current,
						start: "top top",
						end: "bottom top",
						scrub: 1,
					},
				},
			);

			// 鼠标视差（仅精确指针设备）
			const fine = window.matchMedia("(pointer: fine)").matches;
			if (fine && !reduce) {
				const onMove = contextSafe?.((e: MouseEvent) => {
					const x = (e.clientX / window.innerWidth - 0.5) * 30;
					const y = (e.clientY / window.innerHeight - 0.5) * 30;
					gsap.to(imgRef.current, {
						x,
						y,
						duration: 0.6,
						ease: "power2.out",
						overwrite: "auto",
					});
				});
				if (onMove) {
					window.addEventListener("mousemove", onMove);
					return () => window.removeEventListener("mousemove", onMove);
				}
			}
		},
		{ scope: ref },
	);

	return (
		<section
			ref={ref}
			id="top"
			className="relative flex min-h-screen items-center overflow-hidden bg-ink-900"
		>
			{/* Three.js 粒子氛围层 */}
			<Atmosphere count={2600} rise={0.5} />
			{/* 网格扫描叠层 */}
			<div className="pointer-events-none absolute inset-0 -z-10 bg-grid-scan bg-grid opacity-[0.4]" />

			<div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-6 pt-28 pb-16 lg:grid-cols-2 lg:pt-20">
				{/* 左：文案 */}
				<div className="flex flex-col items-start gap-6">
					<div data-hero-sub>
						<Tag>
							{product.brand} · {product.model}
						</Tag>
					</div>
					<h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-chalk sm:text-6xl lg:text-7xl">
						{titleWords.map((word, i) => (
							<span
								key={i}
								data-hero-word
								className="mr-[0.25em] inline-block"
							>
								{word === "TERPORT" || word === "Z11" ? (
									<span className="text-gradient">{word}</span>
								) : (
									word
								)}
							</span>
						))}
					</h1>
					<p
						data-hero-sub
						className="max-w-xl text-lg leading-relaxed text-muted"
					>
						{product.tagline} {product.subtitle}.
					</p>

					{/* 核心卖点 Tag */}
					<div className="flex flex-wrap gap-2">
						{product.heroTags.map((t) => (
							<span key={t} data-hero-tag>
								<Tag>{t}</Tag>
							</span>
						))}
					</div>

					{/* 双 CTA */}
					<div className="mt-2 flex flex-wrap items-center gap-4">
						<span data-hero-cta>
							<CTAButton href={product.buyLink} external pulse>
								Shop Now · {product.price}
							</CTAButton>
						</span>
						<span data-hero-cta>
							<CTAButton href="#features" variant="ghost">
								Explore Features
							</CTAButton>
						</span>
					</div>
				</div>

				{/* 右：产品主图 */}
				<div className="relative flex justify-center">
					<div
						ref={imgRef}
						className="relative aspect-square w-full max-w-xl will-change-transform"
					>
						<div className="absolute inset-0 rounded-full bg-cyber-gradient opacity-20 blur-3xl" />
						<Image
							src={product.heroImages[0]}
							alt={`${product.brand} ${product.model} wireless mechanical keyboard`}
							fill
							priority
							quality={100}
							sizes="(max-width: 1024px) 90vw, 45vw"
							className="object-contain drop-shadow-[0_20px_60px_rgba(47,128,255,0.28)]"
						/>
					</div>
				</div>
			</div>

			{/* 向下滚动提示 */}
			<div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs uppercase tracking-[0.3em] text-muted">
				Scroll
			</div>
		</section>
	);
}
