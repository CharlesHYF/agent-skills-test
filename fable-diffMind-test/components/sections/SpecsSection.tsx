/**
 * 文件作用：Module 06 规格参数 —— 分类 Tab 切换玻璃拟态参数面板，参数行逐行滑入、
 *          hover 高亮+短线标记、电池/键数等数值 counter 与进度条；全量数据与 Amazon 一致
 * 创建日期：2026-07-07
 */
'use client'

import { useRef, useState } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'
import { motionEnabled } from '@/lib/motion'
import SectionHeader from '@/components/ui/SectionHeader'
import CountUp from '@/components/animations/CountUp'
import { productData } from '@/lib/product-data'
import { cn } from '@/lib/utils'

/** 规格分类映射（label 与 product-data 中一致） */
const CATEGORIES: Array<{ tab: string; labels: string[] }> = [
	{
		tab: 'Keys & Switches',
		labels: ['Number of Keys', 'Layout', 'Form Factor', 'Keyboard Type', 'Switch Model', 'Switch Type', 'Hot-Swappable', 'Switch Lifespan', 'Actuation Force', 'Actuation Distance', 'Total Travel', 'Keycaps', 'Hand Orientation'],
	},
	{
		tab: 'Connectivity & Power',
		labels: ['Connectivity', 'Multi-Device', 'Battery', 'Endurance', 'Power Source', 'Backlight'],
	},
	{
		tab: 'Build & Compatibility',
		labels: ['Compatible Devices', 'OS Support', 'Special Features', 'Color', 'Exterior Material', 'Dimensions', 'Typing Angle', 'Sound Dampening'],
	},
	{
		tab: 'Package & Info',
		labels: ['Brand', 'Model', 'In the Box', 'Country of Origin', 'Warranty', 'Best Sellers Rank', 'ASIN'],
	},
]

/** 数据可视化辅助条（数值型参数的进度条视觉） */
const METER_ROWS: Record<string, { value: number; max: number; suffix: string }> = {
	'Number of Keys': { value: 69, max: 104, suffix: ' keys' },
	'Switch Lifespan': { value: 50, max: 50, suffix: 'M presses' },
	'Actuation Force': { value: 45, max: 100, suffix: ' g' },
	Battery: { value: 70, max: 70, suffix: 'h max' },
	Backlight: { value: 20, max: 20, suffix: ' modes' },
}

export default function SpecsSection() {
	const rootRef = useRef<HTMLElement>(null)
	const [tab, setTab] = useState(0)

	const specOf = (label: string) => productData.specs.find((s) => s.label === label)

	useGSAP(() => {
		if (!motionEnabled()) return
		// Tab 内容 fade+slide + 参数行逐行滑入
		gsap.fromTo(
			'[data-spec-row]',
			{ x: -30, opacity: 0 },
			{ x: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: 'power2.out' },
		)
		// 进度条扩展
		gsap.fromTo('[data-spec-meter]', { width: 0 }, { width: (_i, el: HTMLElement) => el.dataset.width ?? '0%', duration: 1, ease: 'power2.out', stagger: 0.1, delay: 0.2 })
	}, { scope: rootRef, dependencies: [tab] })

	return (
		<section ref={rootRef} id="specs" className="relative py-24 md:py-32">
			{/* 背景流光描边氛围 */}
			<div className="pointer-events-none absolute inset-x-0 top-1/3 -z-10 h-96 bg-gradient-to-r from-accent-cyan/5 via-transparent to-accent-violet/5 blur-2xl" />
			<div className="mx-auto max-w-5xl px-5 md:px-8">
				<SectionHeader
					eyebrow="Technical Specifications"
					title="Every number, verified"
					description="Full specification table sourced 1:1 from the Amazon product details — no invented figures."
				/>

				{/* 分类 Tab */}
				<div className="mb-8 flex flex-wrap justify-center gap-2 md:gap-3" role="tablist" aria-label="Specification categories">
					{CATEGORIES.map((c, i) => (
						<button
							key={c.tab}
							role="tab"
							aria-selected={tab === i}
							onClick={() => setTab(i)}
							className={cn(
								'rounded-full px-4 py-2 font-mono text-xs uppercase tracking-wider transition-all md:px-5',
								tab === i
									? 'border border-accent-cyan bg-accent-cyan/10 text-accent-cyan shadow-glow-cyan'
									: 'glass-panel text-text-secondary hover:text-text-primary',
							)}
						>
							{c.tab}
						</button>
					))}
				</div>

				{/* 参数面板（md 以下横向可滚动兜底） */}
				<div className="glass-panel overflow-x-auto rounded-3xl p-2 md:p-4">
					<table className="w-full min-w-[560px] border-separate border-spacing-0">
						<tbody>
							{CATEGORIES[tab].labels.map((label) => {
								const spec = specOf(label)
								if (!spec) return null
								const meter = METER_ROWS[label]
								return (
									<tr
										key={label}
										data-spec-row
										className="group transition-colors hover:bg-accent-cyan/5"
									>
										<th className="relative w-2/5 rounded-l-xl border-b border-panel-metal/40 px-5 py-4 text-left align-top font-mono text-xs uppercase tracking-wider text-text-secondary">
											{/* hover 左侧短线标记 */}
											<span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 scale-y-0 bg-accent-cyan transition-transform duration-200 group-hover:scale-y-100" />
											{label}
										</th>
										<td className="rounded-r-xl border-b border-panel-metal/40 px-5 py-4 text-sm leading-relaxed text-text-primary">
											{spec.value}
											{meter && (
												<span className="mt-2 flex items-center gap-3">
													<span className="h-1 w-40 overflow-hidden rounded-full bg-panel-metal">
														<span
															data-spec-meter
															data-width={`${(meter.value / meter.max) * 100}%`}
															className="block h-full rounded-full bg-gradient-to-r from-accent-cyan to-accent-violet"
															style={{ width: `${(meter.value / meter.max) * 100}%` }}
														/>
													</span>
													<CountUp value={meter.value} suffix={meter.suffix} className="font-mono text-xs text-accent-cyan" />
												</span>
											)}
										</td>
									</tr>
								)
							})}
						</tbody>
					</table>
				</div>
			</div>
		</section>
	)
}
