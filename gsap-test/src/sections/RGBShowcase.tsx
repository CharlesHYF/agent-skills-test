/*
 * 文件作用：RGB 灯效展示 (S5) —— 全屏暗场沉浸区，键盘居中，背后彩虹氛围光随所选灯效实时变化，
 *           亮度滑块 6 档调节光晕强度（真实可交互，满足 S5 交互要求）。
 * 创建日期：2026-07-06
 */

import { useState } from "react";
import { Section } from "../components/Section";
import { SectionHeader } from "../components/SectionHeader";
import { Reveal } from "../components/Reveal";
import { es } from "../i18n/es";
import { IMAGES } from "../config/product";

// 各灯效对应的氛围光 class 与底色渐变
const FX_CLASS: Record<string, string> = {
	wave: "fx-wave",
	breathe: "fx-breathe",
	rainbow: "fx-rainbow",
	ripple: "fx-ripple",
	solid: "",
};

export function RGBShowcase() {
	const [effect, setEffect] = useState("rainbow");
	const [brightness, setBrightness] = useState(4); // 1..6

	// 亮度 → 光晕透明度
	const glowOpacity = 0.18 + (brightness / 6) * 0.62;

	return (
		<Section id="rgb" bleed className="overflow-hidden py-24 md:py-32">
			{/* 深色沉浸背景 */}
			<div className="pointer-events-none absolute inset-0 bg-[#050609]" />

			<div className="relative mx-auto w-full max-w-7xl px-5 md:px-8">
				<SectionHeader kicker={es.rgb.kicker} title={es.rgb.title} body={es.rgb.body} />

				{/* 键盘 + 氛围光 */}
				<Reveal className="relative mt-14 flex items-center justify-center">
					<div className="relative w-full max-w-3xl">
						{/* 彩虹氛围光（随灯效动画 / 亮度调透明度） */}
						<div
							className={`rgb-gradient absolute left-1/2 top-1/2 -z-0 h-[80%] w-[95%] -translate-x-1/2 -translate-y-1/2 rounded-[40%] blur-[70px] ${FX_CLASS[effect]}`}
							style={{ opacity: glowOpacity }}
						/>
						<img
							src={IMAGES.rgb}
							alt="Retroiluminación RGB del TERPORT Z11 con 20 modos"
							className="relative w-full rounded-3xl"
							loading="lazy"
						/>
					</div>
				</Reveal>

				{/* 交互控件 */}
				<Reveal className="mx-auto mt-10 max-w-2xl">
					<p className="mb-4 text-center text-sm text-ink-muted">{es.rgb.hint} ↓</p>

					{/* 灯效模式 */}
					<div className="flex flex-wrap justify-center gap-2.5">
						{es.rgb.effects.map((fx) => (
							<button
								key={fx.id}
								type="button"
								onClick={() => setEffect(fx.id)}
								aria-pressed={effect === fx.id}
								className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
									effect === fx.id
										? "bg-lime text-[#0a0c08]"
										: "glass text-ink-muted hover:text-ink"
								}`}
							>
								{fx.label}
							</button>
						))}
					</div>

					{/* 亮度滑块（6 档） */}
					<div className="mx-auto mt-8 flex max-w-md items-center gap-4">
						<span className="text-xs text-ink-faint">Brillo</span>
						<input
							type="range"
							min={1}
							max={6}
							step={1}
							value={brightness}
							onChange={(e) => setBrightness(Number(e.target.value))}
							aria-label="Nivel de brillo RGB"
							className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/10 accent-lime"
						/>
						<span className="w-10 text-right font-display text-sm text-lime">{brightness}/6</span>
					</div>
				</Reveal>
			</div>
		</Section>
	);
}
