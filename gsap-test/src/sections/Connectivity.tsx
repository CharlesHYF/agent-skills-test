/*
 * 文件作用：三模无线连接 (S3) —— 左侧为 listing 官方实拍短片（自动循环、静音、就地播放），
 *           直观展示机身模式切换拨杆；右侧三张模式卡片可点选高亮。底注电池续航。
 * 创建日期：2026-07-06
 */

import { useState } from "react";
import { Bluetooth, Radio, Usb, BatteryCharging } from "lucide-react";
import { Section } from "../components/Section";
import { SectionHeader } from "../components/SectionHeader";
import { Reveal } from "../components/Reveal";
import { es } from "../i18n/es";
import { VIDEO } from "../config/product";

const MODE_ICONS = [Bluetooth, Radio, Usb];

export function Connectivity() {
	const [active, setActive] = useState(0);

	return (
		<Section id="conexion">
			<SectionHeader kicker={es.connectivity.kicker} title={es.connectivity.title} />

			<div className="mt-14 grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
				{/* 实拍短片 */}
				<Reveal className="order-2 lg:order-1">
					<div className="glass relative overflow-hidden rounded-3xl p-3">
						{/* 品牌光晕衬底 */}
						<div className="pointer-events-none absolute -inset-6 -z-10 rounded-full bg-lime/10 blur-[60px]" />
						<video
							className="w-full rounded-2xl"
							src={VIDEO.src}
							poster={VIDEO.poster}
							autoPlay
							loop
							muted
							playsInline
							preload="metadata"
							aria-label="Video del TERPORT Z11 mostrando el selector de modo de conexión"
						/>
					</div>
				</Reveal>

				{/* 模式卡片 */}
				<Reveal stagger className="order-1 flex flex-col gap-4 lg:order-2">
					{es.connectivity.modes.map((mode, i) => {
						const Icon = MODE_ICONS[i];
						const on = i === active;
						return (
							<button
								key={mode.name}
								type="button"
								onClick={() => setActive(i)}
								aria-pressed={on}
								className={`flex items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-300 ${
									on
										? "border-lime/50 bg-lime/[0.07]"
										: "border-line bg-white/[0.02] hover:border-line-strong"
								}`}
							>
								<span
									className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-colors ${
										on ? "bg-lime text-[#0a0c08]" : "bg-white/5 text-ink-muted"
									}`}
								>
									<Icon size={22} />
								</span>
								<span>
									<span className="block font-display text-lg font-semibold">{mode.name}</span>
									<span className="mt-1 block text-sm text-ink-muted">{mode.desc}</span>
								</span>
							</button>
						);
					})}

					<div className="mt-2 flex items-center gap-2 text-sm text-ink-faint">
						<BatteryCharging size={18} className="text-lime" />
						{es.connectivity.note}
					</div>
				</Reveal>
			</div>
		</Section>
	);
}
