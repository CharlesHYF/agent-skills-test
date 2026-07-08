/*
 * 文件作用：规格参数墙 (S6) —— 网格卡片一览硬参数，数字滚动计数，卡片交错入场。
 * 创建日期：2026-07-06
 */

import { Keyboard, Wifi, Palette, BatteryFull, ShieldCheck, Ruler } from "lucide-react";
import { Section } from "../components/Section";
import { SectionHeader } from "../components/SectionHeader";
import { Reveal } from "../components/Reveal";
import { Counter } from "../components/Counter";
import { es } from "../i18n/es";

const ICONS = [Keyboard, Wifi, Palette, BatteryFull, ShieldCheck, Ruler];

export function SpecsWall() {
	return (
		<Section id="specs">
			<SectionHeader kicker={es.specs.kicker} title={es.specs.title} />

			<Reveal stagger className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5">
				{es.specs.items.map((item, i) => {
					const Icon = ICONS[i];
					return (
						<div
							key={item.label}
							className="glass rounded-2xl p-6 transition-colors hover:border-line-strong"
						>
							<Icon size={24} className="mb-4 text-lime" />
							<div className="font-display text-4xl font-bold text-ink md:text-5xl">
								<Counter value={item.value} suffix={item.suffix} />
							</div>
							<div className="mt-2 text-sm text-ink-muted">{item.label}</div>
						</div>
					);
				})}
			</Reveal>
		</Section>
	);
}
