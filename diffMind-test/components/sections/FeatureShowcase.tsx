/**
 * 文件作用：Module 04 沉浸式特性展示（Sticky Scroll）—— 左侧 sticky 图片区被 ScrollTrigger pin 住，
 *           右侧 4 个特性说明块滚动经过时，左图交叉淡入切换、激活块显示 cyan 竖向高亮线、标题滑入、
 *           数据强调 stat 从 0 counter 滚动到目标值。移动端（md 以下）取消 pin，降级为图文交替纵向堆叠。
 * 创建日期：2026-07-06
 */
"use client";

import { useRef } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import SectionHeader from "@/components/ui/SectionHeader";
import { product } from "@/lib/product-data";
import { cn } from "@/lib/utils";

/**
 * 解析 stat.value 的数字与后缀 —— 如 "70h" → { num: 70, suffix: "h" }，
 * "3" → { num: 3, suffix: "" }，用于 counter 动画保留单位后缀。
 */
function parseStat(value: string): { num: number; suffix: string } {
	const match = value.match(/^([\d.]+)(.*)$/);
	if (!match) return { num: 0, suffix: value };
	return { num: parseFloat(match[1]), suffix: match[2] ?? "" };
}

export default function FeatureShowcase() {
	const rootRef = useRef<HTMLDivElement>(null);
	// 左侧 sticky 展示区里每张图片的 ref（用于交叉淡入切换）
	const imageRefs = useRef<Array<HTMLDivElement | null>>([]);

	const features = product.features;

	useGSAP(
		() => {
			const reduce = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;

			// gsap.matchMedia：只在 md（768px）以上建立 pin 与滚动切换逻辑
			const mm = gsap.matchMedia();

			// —— 桌面端：sticky pin + 交叉淡入 + 高亮线 + counter ——
			mm.add("(min-width: 768px)", () => {
				const panels = gsap.utils.toArray<HTMLElement>(
					".feature-panel",
					rootRef.current,
				);
				const stickyWrap = rootRef.current?.querySelector<HTMLElement>(
					".feature-sticky-wrap",
				);

				// 初始只显示第一张图，其余透明
				imageRefs.current.forEach((el, i) => {
					if (!el) return;
					gsap.set(el, {
						opacity: i === 0 ? 1 : 0,
						scale: i === 0 ? 1 : 0.96,
					});
				});

				/** 交叉淡入到第 index 张图 */
				const switchTo = (index: number) => {
					imageRefs.current.forEach((el, i) => {
						if (!el) return;
						gsap.to(el, {
							opacity: i === index ? 1 : 0,
							scale: i === index ? 1 : 0.96,
							duration: 0.6,
							ease: "power2.inOut",
							overwrite: "auto",
						});
					});
				};

				// pin 住左侧 sticky 展示区，pin 范围覆盖整个右侧滚动列表
				const pinST =
					stickyWrap &&
					ScrollTrigger.create({
						trigger: rootRef.current,
						start: "top top",
						end: "bottom bottom",
						pin: stickyWrap,
						pinSpacing: false,
					});

				const triggers: ScrollTrigger[] = [];
				if (pinST) triggers.push(pinST);

				panels.forEach((panel, index) => {
					const line = panel.querySelector<HTMLElement>(
						".feature-line",
					);
					const heading = panel.querySelector<HTMLElement>(
						".feature-heading",
					);
					const statEl = panel.querySelector<HTMLElement>(
						".feature-stat-value",
					);

					// 进入视口：切换左图 + 激活高亮线
					const st = ScrollTrigger.create({
						trigger: panel,
						start: "top center",
						end: "bottom center",
						onToggle: (self) => {
							if (self.isActive) {
								switchTo(index);
								if (line) {
									gsap.to(line, {
										scaleY: 1,
										opacity: 1,
										duration: 0.4,
										ease: "power2.out",
									});
								}
							} else if (line) {
								gsap.to(line, {
									scaleY: 0.2,
									opacity: 0.25,
									duration: 0.4,
									ease: "power2.out",
								});
							}
						},
					});
					triggers.push(st);

					// 标题从 x:-40 滑入
					if (heading) {
						gsap.from(heading, {
							x: -40,
							opacity: 0,
							duration: 0.7,
							ease: "power3.out",
							scrollTrigger: {
								trigger: panel,
								start: "top 80%",
								toggleActions: "play none none reverse",
							},
						});
					}

					// stat 数字 counter：从 0 滚动到目标值，保留后缀
					if (statEl) {
						const raw = features[index].stat?.value ?? "";
						const { num, suffix } = parseStat(raw);
						const decimals = raw.includes(".") ? 1 : 0;
						const counter = { v: 0 };
						gsap.to(counter, {
							v: num,
							duration: 1.4,
							ease: "power1.out",
							scrollTrigger: {
								trigger: panel,
								start: "top 75%",
								toggleActions: "play none none none",
							},
							onUpdate: () => {
								statEl.textContent =
									counter.v.toFixed(decimals) + suffix;
							},
						});
					}
				});

				// 初始高亮第一条线
				const firstLine =
					panels[0]?.querySelector<HTMLElement>(".feature-line");
				if (firstLine) gsap.set(firstLine, { scaleY: 1, opacity: 1 });

				// matchMedia 回退：kill 手动创建的实例
				return () => {
					triggers.forEach((t) => t.kill());
				};
			});

			// —— 移动端：不 pin，仅让 stat 数字做 counter（若允许动画）——
			mm.add("(max-width: 767px)", () => {
				if (reduce) return;
				const statEls = gsap.utils.toArray<HTMLElement>(
					".feature-stat-value",
					rootRef.current,
				);
				statEls.forEach((statEl, index) => {
					const raw = features[index]?.stat?.value ?? "";
					const { num, suffix } = parseStat(raw);
					const decimals = raw.includes(".") ? 1 : 0;
					const counter = { v: 0 };
					gsap.to(counter, {
						v: num,
						duration: 1.4,
						ease: "power1.out",
						scrollTrigger: {
							trigger: statEl,
							start: "top 85%",
							toggleActions: "play none none none",
						},
						onUpdate: () => {
							statEl.textContent =
								counter.v.toFixed(decimals) + suffix;
						},
					});
				});
			});

			// useGSAP 会在 unmount 时自动 revert 本 context（含 matchMedia）
		},
		{ scope: rootRef },
	);

	return (
		<section
			id="features"
			className="relative bg-ink-800 py-24 md:py-32"
		>
			<div className="mx-auto max-w-7xl px-6">
				<SectionHeader
					eyebrow="ENGINEERING"
					title="Precision, Layer by Layer"
					align="center"
					className="mb-16"
				/>

				<div ref={rootRef} className="md:grid md:grid-cols-2 md:gap-16">
					{/* 左侧：sticky 图片展示区（桌面被 pin，移动端不参与 grid 定位） */}
					<div className="hidden md:block">
						<div className="feature-sticky-wrap flex min-h-screen items-center">
							<div className="relative aspect-square w-full overflow-hidden rounded-panel border border-ink-600 bg-ink-700">
								{features.map((feature, i) => (
									<div
										key={feature.title}
										ref={(el) => {
											imageRefs.current[i] = el;
										}}
										className="absolute inset-0"
									>
										<Image
											src={feature.image}
											alt={feature.title}
											fill
											quality={100}
											sizes="(min-width: 768px) 45vw, 100vw"
											className="object-cover"
										/>
										<div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
									</div>
								))}
							</div>
						</div>
					</div>

					{/* 右侧：滚动的 4 个特性说明块（移动端图文交替纵向堆叠） */}
					<div className="flex flex-col gap-16 md:gap-0 md:pt-[20vh]">
						{features.map((feature) => (
							<article
								key={feature.title}
								className={cn(
									"feature-panel relative flex flex-col justify-center md:min-h-[80vh]",
									"pl-6 md:pl-8",
								)}
							>
								{/* cyan 竖向高亮指示线 */}
								<span
									className="feature-line absolute left-0 top-2 h-24 w-[3px] origin-top rounded-full bg-cyan shadow-glow"
									style={{ transform: "scaleY(0.2)", opacity: 0.25 }}
								/>

								{/* 移动端专属图片（桌面隐藏，因桌面用左侧 sticky 图） */}
								<div className="relative mb-6 aspect-video w-full overflow-hidden rounded-panel border border-ink-600 md:hidden">
									<Image
										src={feature.image}
										alt={feature.title}
										fill
										quality={100}
										sizes="100vw"
										className="object-cover"
									/>
								</div>

								<h3 className="feature-heading font-display text-2xl font-bold text-chalk sm:text-3xl">
									{feature.title}
								</h3>
								<p className="mt-4 max-w-md text-base leading-relaxed text-muted">
									{feature.description}
								</p>

								{feature.stat && (
									<div className="mt-8 flex items-baseline gap-3">
										<span className="feature-stat-value font-mono text-5xl font-bold text-gradient">
											0{parseStat(feature.stat.value).suffix}
										</span>
										<span className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
											{feature.stat.label}
										</span>
									</div>
								)}
							</article>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}
