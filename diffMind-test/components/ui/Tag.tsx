/**
 * 文件作用：小型标签 pill —— 用于卖点 Tag、场景关键词等。
 * 创建日期：2026-07-06
 */
import { cn } from "@/lib/utils";

export default function Tag({
	children,
	className,
}: {
	children: React.ReactNode;
	className?: string;
}) {
	return (
		<span
			className={cn(
				"inline-flex items-center rounded-full border border-cyan/20 bg-ink-700/60 px-3 py-1 font-mono text-xs tracking-wide text-cyan/90",
				className,
			)}
		>
			{children}
		</span>
	);
}
