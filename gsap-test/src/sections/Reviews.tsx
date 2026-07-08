/*
 * 文件作用：用户评价 & 信任 (S9) —— 大字 4.6★ / 341 opiniones，高频好评标签云，
 *           真实公开评价卡片（不杜撰具名真人，标注来源 Amazon）。
 * 创建日期：2026-07-06
 */

import { Star } from "lucide-react";
import { Section } from "../components/Section";
import { Reveal } from "../components/Reveal";
import { es } from "../i18n/es";
import { PRODUCT } from "../config/product";
import { REVIEWS } from "../data/reviews";

function Stars({ n }: { n: number }) {
	return (
		<span className="flex text-lime">
			{Array.from({ length: 5 }).map((_, i) => (
				<Star key={i} size={16} fill={i < n ? "currentColor" : "none"} strokeWidth={i < n ? 0 : 1.5} className={i < n ? "" : "text-ink-faint"} />
			))}
		</span>
	);
}

export function Reviews() {
	return (
		<Section id="opiniones">
			{/* 评分总览 */}
			<Reveal stagger className="flex flex-col items-center text-center">
				<p className="kicker mb-4">{es.reviews.kicker}</p>
				<div className="flex items-center gap-4">
					<span className="font-display text-6xl font-bold text-lime md:text-7xl">
						{es.reviews.rating}
					</span>
					<div className="text-left">
						<Stars n={5} />
						<p className="mt-1 text-sm text-ink-muted">{es.reviews.ratingLabel}</p>
					</div>
				</div>
				<h2 className="display mt-6 max-w-xl text-[clamp(1.7rem,3.5vw,2.6rem)]">{es.reviews.title}</h2>
			</Reveal>

			{/* 好评标签云 */}
			<Reveal stagger className="mt-8 flex flex-wrap justify-center gap-2.5">
				{es.reviews.tags.map((t) => (
					<span key={t} className="glass rounded-full px-4 py-2 text-sm text-ink-muted">
						{t}
					</span>
				))}
			</Reveal>

			{/* 真实评价卡片 */}
			<Reveal stagger className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
				{REVIEWS.map((r) => (
					<figure key={r.title} className="glass flex flex-col rounded-2xl p-6">
						<Stars n={r.stars} />
						<figcaption className="mt-4 font-display font-semibold text-ink">{r.title}</figcaption>
						<blockquote className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">
							“{r.body}”
						</blockquote>
						<span className="mt-4 text-xs text-ink-faint">
							{r.source} · {r.date}
						</span>
					</figure>
				))}
			</Reveal>

			<p className="mt-8 text-center text-xs text-ink-faint">
				Opiniones públicas reales de la ficha de Amazon ({PRODUCT.reviews} en total). No se usan
				identidades ni fotos de compradores.
			</p>
		</Section>
	);
}
