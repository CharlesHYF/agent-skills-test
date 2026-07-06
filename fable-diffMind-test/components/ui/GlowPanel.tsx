/**
 * 文件作用：通用发光玻璃面板 —— 统一圆角、描边、hover 发光行为的容器组件
 * 创建日期：2026-07-07
 */
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'react'

type Props = HTMLAttributes<HTMLDivElement> & {
	hoverLift?: boolean
}

export default function GlowPanel({ className, hoverLift = false, children, ...rest }: Props) {
	return (
		<div
			className={cn(
				'glass-panel glow-border rounded-2xl',
				hoverLift && 'hover:-translate-y-1',
				className,
			)}
			{...rest}
		>
			{children}
		</div>
	)
}
