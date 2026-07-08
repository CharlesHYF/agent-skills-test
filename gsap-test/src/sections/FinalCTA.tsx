/*
 * 文件作用：最终 CTA / 页尾 (S10) —— 居中大卡：产品图 + 价格(划线原价 + 折扣角标) + 大 CTA + 信任行，
 *           下方可折叠 FAQ（原生 <details>，无障碍友好），最后页尾。
 * 创建日期：2026-07-06
 */

import { ChevronDown, Star } from "lucide-react";
import { Section } from "../components/Section";
import { Reveal } from "../components/Reveal";
import { CTAButton } from "../components/CTAButton";
import { es } from "../i18n/es";
import { PRODUCT, IMAGES } from "../config/product";

export function FinalCTA() {
	return (
		<Section id="comprar">
			{/* 购买大卡 */}
			<Reveal>
				<div className="glass relative overflow-hidden rounded-[2rem] p-8 md:p-12">
					{/* 背景光晕 */}
					<div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-lime/15 blur-[80px]" />
					<div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-indigo/20 blur-[80px]" />

					<div className="relative grid grid-cols-1 items-center gap-8 md:grid-cols-2">
						<img
							src={IMAGES.hero}
							alt="TERPORT Z11"
							className="mx-auto w-full max-w-sm drop-shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
							loading="lazy"
						/>
						<div className="text-center md:text-left">
							<p className="kicker mb-3">{es.finalCta.kicker}</p>
							<h2 className="display text-[clamp(1.8rem,3.8vw,2.8rem)]">{es.finalCta.title}</h2>

							{/* 价格 */}
							<div className="mt-6 flex items-center justify-center gap-3 md:justify-start">
								<span className="font-display text-4xl font-bold text-ink">
									{PRODUCT.price}
									<span className="ml-1 text-lg text-ink-muted">{PRODUCT.currency}</span>
								</span>
								<span className="text-lg text-ink-faint line-through">{PRODUCT.listPrice}</span>
								<span className="rounded-full bg-lime px-2.5 py-1 text-sm font-bold text-[#0a0c08]">
									-{PRODUCT.discountPct}%
								</span>
							</div>

							<div className="mt-7 flex flex-col gap-3 sm:flex-row md:justify-start">
								<CTAButton variant="glow">{es.finalCta.cta}</CTAButton>
							</div>

							<p className="mt-5 flex items-center justify-center gap-1.5 text-sm text-ink-muted md:justify-start">
								<Star size={14} className="text-lime" fill="currentColor" strokeWidth={0} />
								{es.finalCta.trust}
							</p>
						</div>
					</div>
				</div>
			</Reveal>

			{/* FAQ */}
			<Reveal stagger className="mx-auto mt-14 max-w-2xl">
				<h3 className="display mb-6 text-center text-2xl">Preguntas frecuentes</h3>
				{es.finalCta.faq.map((item) => (
					<details
						key={item.q}
						className="group glass mb-3 rounded-2xl px-5 py-4 [&_summary::-webkit-details-marker]:hidden"
					>
						<summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink">
							{item.q}
							<ChevronDown
								size={18}
								className="shrink-0 text-lime transition-transform group-open:rotate-180"
							/>
						</summary>
						<p className="mt-3 text-sm leading-relaxed text-ink-muted">{item.a}</p>
					</details>
				))}
			</Reveal>

			{/* 页尾 */}
			<footer className="mt-20 border-t border-line pt-8 text-center text-sm text-ink-faint">
				{es.footer}
			</footer>
		</Section>
	);
}
