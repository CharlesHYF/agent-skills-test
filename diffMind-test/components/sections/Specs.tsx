/**
 * 文件作用：Module 06 规格参数 —— 感应表格设计，玻璃拟态面板 + 流光边框，参数行 hover 高亮
 *           并显示左侧 cyan 短线标记；滚动进入时参数行从 x:-30 逐行 stagger 滑入，
 *           顶部若干关键数字指标用 GSAP counter 从 0 滚动。移动端表格降级为堆叠卡片。
 * 创建日期：2026-07-06
 */
"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import SectionHeader from "@/components/ui/SectionHeader";
import { product } from "@/lib/product-data";

// 顶部高亮的关键数字指标（数值均取自 product.specs，非编造）
const HIGHLIGHTS = [
	{ label: "Keys", value: 69, suffix: "", decimals: 0 },
	{ label: "Battery", value: 70, suffix: " h", decimals: 0 },
	{ label: "Capacity", value: 1600, suffix: " mAh", decimals: 0 },
	{ label: "RGB Modes", value: 20, suffix: "", decimals: 0 },
] as const;

export default function Specs() {
	const ref = useRef<HTMLElement>(null);

	useGSAP(
		() => {
			// 尊重减少动态偏好：直接呈现最终态
			const reduce = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;

			if (reduce) {
				gsap.set("[data-spec-row]", { opacity: 1, x: 0 });
				// 数字直接显示目标值
				gsap.utils.toArray<HTMLElement>("[data-spec-num]").forEach((el) => {
					const target = Number(el.dataset.target ?? "0");
					const decimals = Number(el.dataset.decimals ?? "0");
					el.textContent = target.toFixed(decimals);
				});
				return;
			}

			// 参数行逐行从左侧滑入
			gsap.from("[data-spec-row]", {
				x: -30,
				opacity: 0,
				duration: 0.5,
				ease: "power3.out",
				stagger: 0.06,
				scrollTrigger: {
					trigger: ref.current,
					start: "top 75%",
				},
			});

			// 关键数字：进入视口时从 0 滚动到目标值
			const counters: gsap.core.Tween[] = [];
			gsap.utils.toArray<HTMLElement>("[data-spec-num]").forEach((el) => {
				const target = Number(el.dataset.target ?? "0");
				const decimals = Number(el.dataset.decimals ?? "0");
				const obj = { v: 0 };
				const tween = gsap.to(obj, {
					v: target,
					duration: 1.6,
					ease: "power2.out",
					// 每一帧把当前值写回文本
					onUpdate: () => {
						el.textContent = obj.v.toFixed(decimals);
					},
					scrollTrigger: {
						trigger: el,
						start: "top 90%",
					},
				});
				counters.push(tween);
			});

			// 手动清理本 scope 下创建的 ScrollTrigger 实例
			return () => {
				counters.forEach((t) => {
					t.scrollTrigger?.kill();
					t.kill();
				});
				ScrollTrigger.getAll()
					.filter((st) => st.trigger === ref.current)
					.forEach((st) => st.kill());
			};
		},
		{ scope: ref },
	);

	return (
		<section
			ref={ref}
			id="specs"
			className="relative overflow-hidden bg-ink py-20 sm:py-28"
		>
			{/* 弱光网格叠层 */}
			<div className="pointer-events-none absolute inset-0 -z-10 bg-grid-scan bg-grid opacity-[0.2]" />

			<div className="mx-auto w-full max-w-6xl px-6">
				<SectionHeader
					eyebrow="TECH SPECS"
					title="Under the Hood"
					className="mb-14"
				/>

				{/* 顶部关键数字指标（GSAP counter） */}
				<div className="mb-12 grid grid-cols-2 gap-4 md:grid-cols-4">
					{HIGHLIGHTS.map((item) => (
						<div
							key={item.label}
							className="glass rounded-panel px-5 py-6 text-center"
						>
							<div className="flex items-baseline justify-center font-mono text-3xl font-bold text-gradient sm:text-4xl">
								<span
									data-spec-num
									data-target={item.value}
									data-decimals={item.decimals}
								>
									0
								</span>
								<span className="text-cyan">{item.suffix}</span>
							</div>
							<div className="mt-2 font-mono text-xs uppercase tracking-[0.2em] text-muted">
								{item.label}
							</div>
						</div>
					))}
				</div>

				{/* 参数表：玻璃拟态面板 + 流光边框 */}
				<div className="glass rounded-panel relative overflow-hidden p-2 shadow-glow sm:p-4">
					{/* 顶部流光边框描边 */}
					<div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-cyber-gradient opacity-60" />

					<div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-6">
						{product.specs.map((spec) => (
							// 每一参数行：hover 背景高亮 + 左侧 cyan 短线标记
							<div
								key={spec.label}
								data-spec-row
								className="group relative flex flex-col gap-1 border-b border-ink-600/40 px-4 py-3.5 transition-colors duration-200 hover:bg-cyan/[0.04] sm:flex-row sm:items-center sm:justify-between sm:gap-4"
							>
								{/* 左侧 cyan 短线标记：hover 时显现 */}
								<span className="pointer-events-none absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 scale-y-0 bg-cyan transition-transform duration-200 group-hover:scale-y-100" />
								<span className="text-sm text-muted transition-colors duration-200 group-hover:text-chalk">
									{spec.label}
								</span>
								<span className="font-mono text-sm font-medium text-chalk sm:text-right">
									{spec.value}
								</span>
							</div>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}
