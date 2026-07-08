/*
 * 文件作用：红轴热插拔 (S4) —— 左侧红轴实拍 + 三项手感参数计数（45g/2.4mm/4.4mm），
 *           右侧文案 + 卖点 bullets；下方消音棉爆炸图卡片强调静音。
 * 创建日期：2026-07-06
 */

import { Check, Zap } from "lucide-react";
import { Section } from "../components/Section";
import { Reveal } from "../components/Reveal";
import { Counter } from "../components/Counter";
import { es } from "../i18n/es";
import { IMAGES } from "../config/product";

export function Switches() {
	return (
		<Section id="switches">
			<div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
				{/* 左：红轴实拍 */}
				<Reveal className="order-2 lg:order-1">
					<div className="glass overflow-hidden rounded-3xl p-4">
						<img
							src={IMAGES.switches}
							alt="Switches rojos lineales hot-swap del TERPORT Z11"
							className="w-full rounded-2xl"
							loading="lazy"
						/>
					</div>
				</Reveal>

				{/* 右：文案 */}
				<div className="order-1 lg:order-2">
					<Reveal stagger>
						<p className="kicker mb-4">{es.switches.kicker}</p>
						<h2 className="display text-[clamp(1.9rem,4vw,3.2rem)]">{es.switches.title}</h2>
						<p className="mt-5 text-base text-ink-muted md:text-lg">{es.switches.body}</p>

						<ul className="mt-6 space-y-3">
							{es.switches.bullets.map((b) => (
								<li key={b} className="flex items-center gap-3 text-ink">
									<span className="flex h-6 w-6 items-center justify-center rounded-full bg-lime/15 text-lime">
										<Check size={14} />
									</span>
									{b}
								</li>
							))}
						</ul>
					</Reveal>

					{/* 手感参数计数 */}
					<Reveal stagger className="mt-8 grid grid-cols-3 gap-3">
						{es.switches.specs.map((s) => (
							<div key={s.label} className="glass rounded-2xl p-4 text-center">
								<div className="font-display text-3xl font-bold text-lime">
									<Counter value={parseFloat(s.value)} decimals={s.value.includes(".") ? 1 : 0} />
									<span className="text-xl">{s.unit}</span>
								</div>
								<div className="mt-1 text-xs leading-tight text-ink-muted">{s.label}</div>
							</div>
						))}
					</Reveal>
				</div>
			</div>

			{/* 消音棉爆炸图 */}
			<Reveal className="mt-8">
				<div className="glass flex flex-col items-center gap-6 rounded-3xl p-6 md:flex-row md:p-8">
					<img
						src={IMAGES.acoustics}
						alt="Doble almohadilla interna de algodón insonorizado"
						className="w-full max-w-xs rounded-2xl"
						loading="lazy"
					/>
					<div>
						<div className="mb-2 inline-flex items-center gap-2 text-lime">
							<Zap size={18} />
							<span className="kicker !text-lime">Silencio</span>
						</div>
						<h3 className="display text-2xl">Doble almohadilla insonorizada</h3>
						<p className="mt-3 max-w-md text-ink-muted">
							Dos capas de algodón interno amortiguan las vibraciones y reducen el ruido del switch y el
							panel, para sesiones largas más cómodas.
						</p>
					</div>
				</div>
			</Reveal>
		</Section>
	);
}
