/*
 * 文件作用：兼容性 & 电池 (S8) —— 左侧兼容设备图标网格依次点亮，右侧电池续航条充电动画(0→70h)。
 * 创建日期：2026-07-06
 */

import { useRef } from "react";
import { Monitor, Apple, Gamepad2, Gamepad, Laptop, Tablet, BatteryCharging } from "lucide-react";
import { Section } from "../components/Section";
import { SectionHeader } from "../components/SectionHeader";
import { Reveal } from "../components/Reveal";
import { Counter } from "../components/Counter";
import { gsap, useGSAP } from "../lib/gsap";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { es } from "../i18n/es";

const DEVICE_ICONS = [Monitor, Apple, Gamepad2, Gamepad, Laptop, Tablet];

export function Compatibility() {
	const barRef = useRef<HTMLDivElement>(null);
	const reduced = useReducedMotion();

	// 电池条充电动画 0→100%
	useGSAP(
		() => {
			const fill = barRef.current?.querySelector("[data-bar-fill]");
			if (!fill) return;
			if (reduced) {
				gsap.set(fill, { width: "100%" });
				return;
			}
			gsap.fromTo(
				fill,
				{ width: "0%" },
				{
					width: "100%",
					duration: 1.8,
					ease: "power2.out",
					scrollTrigger: { trigger: barRef.current, start: "top 85%", once: true },
				},
			);
		},
		{ scope: barRef, dependencies: [reduced] },
	);

	return (
		<Section id="compatibilidad">
			<div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
				{/* 兼容设备 */}
				<div>
					<SectionHeader
						kicker={es.compatibility.kicker}
						title={es.compatibility.title}
						body={es.compatibility.body}
						align="left"
					/>
					<Reveal stagger className="mt-8 grid grid-cols-3 gap-3">
						{es.compatibility.devices.map((d, i) => {
							const Icon = DEVICE_ICONS[i];
							return (
								<div
									key={d}
									className="glass flex flex-col items-center gap-2 rounded-2xl py-5 transition-colors hover:border-lime/40"
								>
									<Icon size={26} className="text-lime" />
									<span className="text-sm text-ink-muted">{d}</span>
								</div>
							);
						})}
					</Reveal>
				</div>

				{/* 电池续航 */}
				<Reveal>
					<div ref={barRef} className="glass rounded-3xl p-8">
						<div className="mb-4 flex items-center gap-2 text-lime">
							<BatteryCharging size={22} />
							<span className="font-display font-semibold">{es.compatibility.battery.label}</span>
						</div>
						<div className="flex items-end gap-2">
							<span className="font-display text-6xl font-bold text-ink">
								<Counter value={es.compatibility.battery.value} />
							</span>
							<span className="mb-2 font-display text-2xl text-ink-muted">
								{es.compatibility.battery.unit}
							</span>
						</div>
						<p className="mt-1 text-sm text-ink-faint">{es.compatibility.battery.note}</p>

						{/* 续航条 */}
						<div className="mt-6 h-3 w-full overflow-hidden rounded-full bg-white/5">
							<div data-bar-fill className="brand-gradient h-full rounded-full" style={{ width: 0 }} />
						</div>
					</div>
				</Reveal>
			</div>
		</Section>
	);
}
