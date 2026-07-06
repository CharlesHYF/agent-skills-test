/**
 * 文件作用：通用模块标题组件 —— 等宽小标签 + 渐变大标题 + 说明文案，统一各 Section 头部结构
 * 创建日期：2026-07-07
 */
import { cn } from '@/lib/utils'

type Props = {
	eyebrow: string
	title: string
	description?: string
	align?: 'left' | 'center'
	className?: string
}

export default function SectionHeader({ eyebrow, title, description, align = 'center', className }: Props) {
	return (
		<div
			data-section-header
			className={cn(
				'mb-12 flex flex-col gap-4 md:mb-16',
				align === 'center' ? 'items-center text-center' : 'items-start text-left',
				className,
			)}
		>
			<span className="font-mono text-xs uppercase tracking-[0.35em] text-accent-cyan">
				{'// '}{eyebrow}
			</span>
			<h2 className="max-w-3xl font-display text-3xl font-bold leading-tight md:text-5xl">{title}</h2>
			{description && <p className="max-w-2xl text-sm leading-relaxed text-text-secondary md:text-base">{description}</p>}
		</div>
	)
}
