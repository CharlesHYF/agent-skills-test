/**
 * 文件作用：星级评分展示组件 —— 支持半星填充，用于评价区与 Hero 信任背书
 * 创建日期：2026-07-07
 */
import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

type Props = {
	rating: number
	size?: number
	className?: string
}

export default function StarRating({ rating, size = 16, className }: Props) {
	return (
		<span className={cn('inline-flex items-center gap-0.5', className)} aria-label={`${rating} out of 5 stars`}>
			{[1, 2, 3, 4, 5].map((i) => {
				// 按整星/半星/空星计算每颗星的填充比例
				const fill = Math.max(0, Math.min(1, rating - i + 1))
				return (
					<span key={i} className="relative inline-block" style={{ width: size, height: size }}>
						<Star size={size} className="absolute inset-0 text-panel-metal" fill="currentColor" />
						<span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
							<Star size={size} className="text-accent-cyan" fill="currentColor" />
						</span>
					</span>
				)
			})}
		</span>
	)
}
