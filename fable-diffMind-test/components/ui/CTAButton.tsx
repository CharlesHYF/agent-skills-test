/**
 * 文件作用：通用 CTA 按钮 —— 主按钮（霓虹渐变+脉冲光晕）与次按钮（描边玻璃）两种形态，
 *          外链自动携带 target=_blank rel=noopener noreferrer
 * 创建日期：2026-07-07
 */
import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

type Props = {
	href: string
	children: ReactNode
	variant?: 'primary' | 'secondary'
	pulse?: boolean
	className?: string
	external?: boolean
}

export default function CTAButton({ href, children, variant = 'primary', pulse = false, className, external }: Props) {
	const isExternal = external ?? href.startsWith('http')
	return (
		<a
			href={href}
			{...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
			className={cn(
				'group inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 font-display text-sm font-semibold uppercase tracking-wider transition-all duration-200 active:scale-[0.97]',
				variant === 'primary'
					? 'bg-gradient-to-r from-accent-cyan to-accent-violet text-bg-deep hover:brightness-110'
					: 'glass-panel text-text-primary hover:border-accent-cyan/60 hover:text-accent-cyan',
				pulse && 'animate-pulse-glow',
				className,
			)}
		>
			{children}
		</a>
	)
}
