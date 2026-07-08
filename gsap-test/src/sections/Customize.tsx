/*
 * 文件作用：DIY 键帽定制 (S7) —— 展示随附反色键帽。提供配色切换按钮，键盘图在
 *           默认(negro/azul) 与 反色 之间交叉淡入（反色用 CSS 滤镜模拟额外键帽套装）。
 * 创建日期：2026-07-06
 */

import { useState } from "react";
import { Section } from "../components/Section";
import { SectionHeader } from "../components/SectionHeader";
import { Reveal } from "../components/Reveal";
import { es } from "../i18n/es";
import { IMAGES } from "../config/product";

export function Customize() {
	const [variant, setVariant] = useState("default");

	return (
		<Section id="personaliza">
			<SectionHeader kicker={es.customize.kicker} title={es.customize.title} body={es.customize.body} />

			<Reveal className="mx-auto mt-12 max-w-3xl">
				<div className="glass relative overflow-hidden rounded-3xl p-6">
					<img
						src={IMAGES.keycaps}
						alt="Keycaps de doble inyección PBT del TERPORT Z11"
						className="w-full rounded-2xl transition-[filter] duration-700"
						style={{
							// 反色套装：用色相旋转 + 反相模拟另一套键帽观感
							filter: variant === "inverted" ? "hue-rotate(190deg) invert(0.06) saturate(1.3)" : "none",
						}}
						loading="lazy"
					/>
				</div>

				{/* 配色切换 */}
				<div className="mt-6 flex justify-center gap-3">
					{es.customize.variants.map((v) => (
						<button
							key={v.id}
							type="button"
							onClick={() => setVariant(v.id)}
							aria-pressed={variant === v.id}
							className={`flex items-center gap-2.5 rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
								variant === v.id ? "bg-lime text-[#0a0c08]" : "glass text-ink-muted hover:text-ink"
							}`}
						>
							<span
								className="h-4 w-4 rounded-full border border-white/20"
								style={{
									background:
										v.id === "default"
											? "linear-gradient(135deg,#26265f 50%,#111 50%)"
											: "linear-gradient(135deg,#c8f94a 50%,#5b5bf0 50%)",
								}}
							/>
							{v.label}
						</button>
					))}
				</div>
			</Reveal>
		</Section>
	);
}
