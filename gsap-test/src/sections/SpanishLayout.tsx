/*
 * 文件作用：差异化头号卖点 (S2) —— 西语 LATAM 布局与 Ñ 键。左侧实机平面布局图 + 发光 Ñ 键帽
 *           与重音符号浮现；右侧文案 + 对比（英文键盘 ❌ vs TERPORT ✅）+ 卖点 chips。
 * 创建日期：2026-07-06
 */

import { useRef } from "react";
import { Check, X } from "lucide-react";
import { Section } from "../components/Section";
import { Reveal } from "../components/Reveal";
import { Keycap } from "../components/Keycap";
import { gsap, useGSAP } from "../lib/gsap";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { es } from "../i18n/es";
import { IMAGES } from "../config/product";

export function SpanishLayout() {
	const visualRef = useRef<HTMLDivElement>(null);
	const reduced = useReducedMotion();

	useGSAP(
		() => {
			if (reduced || !visualRef.current) return;
			// 重音符号逐个 pop-in
			gsap.from("[data-accent]", {
				scale: 0,
				opacity: 0,
				duration: 0.5,
				ease: "back.out(2)",
				stagger: 0.08,
				scrollTrigger: { trigger: visualRef.current, start: "top 70%", once: true },
			});
			// Ñ 键帽呼吸脉冲
			gsap.to("[data-n-key]", {
				scale: 1.06,
				repeat: -1,
				yoyo: true,
				duration: 1.4,
				ease: "sine.inOut",
			});
		},
		{ scope: visualRef, dependencies: [reduced] },
	);

	return (
		<Section id="espanol">
			<div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
				{/* 左侧视觉 */}
				<div ref={visualRef} className="relative order-2 lg:order-1">
					<Reveal>
						<div className="glass relative overflow-hidden rounded-3xl p-4">
							<img
								src={IMAGES.layout}
								alt="Distribución español LATAM de 69 teclas del TERPORT Z11, con la tecla Ñ"
								className="w-full rounded-2xl"
								loading="lazy"
							/>
						</div>
					</Reveal>

					{/* 发光 Ñ 键帽 */}
					<div
						data-n-key
						className="absolute -right-3 top-6 md:-right-6 md:top-10"
						style={{ willChange: "transform" }}
					>
						<Keycap color="lime" size={88} glow>
							Ñ
						</Keycap>
					</div>

					{/* 重音符号浮现 */}
					<div className="absolute -left-3 bottom-6 flex gap-2 md:-left-5">
						{es.spanish.accents.map((a) => (
							<span
								key={a}
								data-accent
								className="glass flex h-11 w-11 items-center justify-center rounded-xl font-display text-lg font-semibold text-lime"
							>
								{a}
							</span>
						))}
					</div>
				</div>

				{/* 右侧文案 */}
				<div className="order-1 lg:order-2">
					<Reveal stagger>
						<p className="kicker mb-4">{es.spanish.kicker}</p>
						<h2 className="display text-[clamp(1.9rem,4vw,3.2rem)]">{es.spanish.title}</h2>
						<p className="mt-5 text-base text-ink-muted md:text-lg">{es.spanish.body}</p>

						{/* 对比 */}
						<div className="mt-7 flex flex-wrap gap-3">
							<div className="flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-ink-faint">
								<X size={16} className="text-red-400/80" />
								Otros teclados: sin Ñ
							</div>
							<div className="flex items-center gap-2 rounded-full border border-lime/40 bg-lime/10 px-4 py-2 text-sm text-lime">
								<Check size={16} />
								TERPORT Z11: Ñ dedicada
							</div>
						</div>

						{/* 卖点 chips */}
						<ul className="mt-7 flex flex-wrap gap-2.5">
							{es.spanish.chips.map((chip) => (
								<li
									key={chip}
									className="glass rounded-full px-4 py-2 text-sm text-ink"
								>
									{chip}
								</li>
							))}
						</ul>
					</Reveal>
				</div>
			</div>
		</Section>
	);
}
