/**
 * 文件作用：玻璃拟态发光面板 —— 统一圆角/描边/流光边框，作为卡片类容器基底。
 * 创建日期：2026-07-06
 */
import { cn } from "@/lib/utils";

type GlowPanelProps = {
	children: React.ReactNode;
	className?: string;
	/** hover 时描边点亮 */
	interactive?: boolean;
};

export default function GlowPanel({
	children,
	className,
	interactive = false,
}: GlowPanelProps) {
	return (
		<div
			className={cn(
				"glass rounded-panel p-6 transition-all duration-300",
				interactive &&
					"hover:-translate-y-1 hover:border-cyan/40 hover:shadow-glow",
				className,
			)}
		>
			{children}
		</div>
	);
}
