/**
 * 文件作用：Module 09 横向滚动画廊 —— 取 product.gallery 前 8 张图，桌面端向下滚动时页面被 pin 住，
 *           内层内容横向推进（经典 GSAP horizontal pin scroll：外层 pin、内层 x 位移 = -(总宽-视口宽)、scrub 绑定）。
 *           视差与中心帧缩放均绑定到 containerAnimation(=横向 tween)，与卡片横移同源，进出更丝滑。
 *           移动端（md 以下）不 pin，降级为原生 overflow-x-auto + snap 横向滚动。
 * 创建日期：2026-07-06
 */
"use client";

import { useRef } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import SectionHeader from "@/components/ui/SectionHeader";
import { product } from "@/lib/product-data";

// 取画廊前 8 张
const SLIDES = product.gallery.slice(0, 8);

export default function HorizontalShowcase() {
	const rootRef = useRef<HTMLDivElement>(null);
	const trackRef = useRef<HTMLDivElement>(null);

	useGSAP(
		() => {
			// gsap.matchMedia：仅在 md 以上建立 pin + 横向 scrub 滚动
			const mm = gsap.matchMedia();

			mm.add("(min-width: 768px)", () => {
				const track = trackRef.current;
				const root = rootRef.current;
				if (!track || !root) return;

				// 横向需要位移的距离 = 轨道总宽 - 视口宽
				const getDistance = () => track.scrollWidth - window.innerWidth;

				// 主 tween：驱动整条轨道横向平移
				const tween = gsap.to(track, {
					x: () => -getDistance(),
					ease: "none",
					scrollTrigger: {
						trigger: root,
						start: "top top",
						// 滚动行程 = 横向距离，滚动手感更自然
						end: () => "+=" + getDistance(),
						pin: true,
						scrub: 1,
						anticipatePin: 1,
						invalidateOnRefresh: true,
					},
				});

				// 视差 + 中心帧缩放：全部绑定 containerAnimation(=tween)，
				// 与卡片横移同一驱动源，避免两套 scrub 系统错位导致 pin 进出卡顿。
				const cards = gsap.utils.toArray<HTMLElement>(".hs-card", track);
				cards.forEach((card, i) => {
					const img = card.querySelector<HTMLElement>(".hs-img");
					if (img) {
						// 奇偶帧反向差速，制造轻微纵深视差
						const depth = i % 2 === 0 ? -12 : 12;
						gsap.fromTo(
							img,
							{ xPercent: -depth },
							{
								xPercent: depth,
								ease: "none",
								scrollTrigger: {
									trigger: card,
									containerAnimation: tween,
									start: "left right",
									end: "right left",
									scrub: true,
								},
							},
						);
					}

					// 中心帧放大：卡片经过视口中心时 scale 1.04，其余 0.96
					gsap.fromTo(
						card,
						{ scale: 0.96 },
						{
							scale: 1.04,
							ease: "none",
							scrollTrigger: {
								trigger: card,
								containerAnimation: tween,
								start: "left center",
								end: "right center",
								scrub: true,
							},
						},
					);
				});

				// 回退时 kill 主 tween 及其 ScrollTrigger（子 tween 由 context 统一 revert）
				return () => {
					tween.scrollTrigger?.kill();
					tween.kill();
				};
			});

			// 移动端不建 pin：原生 overflow 滚动，无需 GSAP
		},
		{ scope: rootRef },
	);

	return (
		<section id="horizontal" className="relative bg-ink py-24 md:py-0">
			{/* 标题（移动端在滚动容器上方；桌面端浮在 pin 区顶部） */}
			<div className="mx-auto max-w-7xl px-6 md:absolute md:left-0 md:right-0 md:top-16 md:z-10">
				<SectionHeader
					eyebrow="GALLERY IN MOTION"
					title="Slide Through the Details"
					align="center"
				/>
			</div>

			{/* 桌面端：pin + 横向 scrub 轨道 */}
			<div
				ref={rootRef}
				className="mt-12 hidden md:mt-0 md:block md:h-screen md:overflow-hidden"
			>
				<div className="flex h-screen items-center">
					<div
						ref={trackRef}
						className="hs-track flex gap-8 px-[10vw] will-change-transform"
					>
						{SLIDES.map((src, i) => (
							<div
								key={src + i}
								className="hs-card relative h-[62vh] w-[46vw] flex-shrink-0 overflow-hidden rounded-panel border border-ink-600 bg-ink-700 shadow-glow-lg"
							>
								{/* 仅放大 110%：留出视差余量的同时不超过 1500px 源分辨率，避免高分屏发糊 */}
								<div className="hs-img absolute inset-0 scale-110">
									<Image
										src={src}
										alt={`${product.brand} ${product.model} gallery ${i + 1}`}
										fill
										quality={100}
										sizes="46vw"
										className="object-cover"
									/>
								</div>
								<span className="absolute bottom-4 left-4 font-mono text-xs tracking-[0.25em] text-chalk/80">
									{String(i + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}
								</span>
							</div>
						))}
					</div>
				</div>
			</div>

			{/* 移动端：原生 overflow-x-auto + snap 横向滚动降级 */}
			<div className="md:hidden">
				<div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
					{SLIDES.map((src, i) => (
						<div
							key={src + i}
							className="relative aspect-[4/3] w-[80vw] flex-shrink-0 snap-center overflow-hidden rounded-panel border border-ink-600 bg-ink-700"
						>
							<Image
								src={src}
								alt={`${product.brand} ${product.model} gallery ${i + 1}`}
								fill
								quality={100}
								sizes="80vw"
								className="object-cover"
							/>
							<span className="absolute bottom-3 left-3 font-mono text-[10px] tracking-[0.25em] text-chalk/80">
								{String(i + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}
							</span>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
