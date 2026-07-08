/**
 * 文件作用：区块标题组件 —— eyebrow 小标 + 主标题（渐变可选）+ 副标题，带入场动画。
 * 创建日期：2026-07-06
 */
import Reveal from "@/components/animations/Reveal";
import { cn } from "@/lib/utils";

type SectionHeaderProps = {
	eyebrow?: string;
	title: React.ReactNode;
	subtitle?: string;
	align?: "left" | "center";
	className?: string;
};

export default function SectionHeader({
	eyebrow,
	title,
	subtitle,
	align = "center",
	className,
}: SectionHeaderProps) {
	return (
		<Reveal
			stagger
			className={cn(
				"flex flex-col gap-3",
				align === "center" ? "items-center text-center" : "items-start",
				className,
			)}
		>
			{eyebrow && (
				<span className="font-mono text-xs uppercase tracking-[0.3em] text-cyan">
					{eyebrow}
				</span>
			)}
			<h2 className="font-display text-3xl font-bold leading-tight text-chalk sm:text-4xl md:text-5xl">
				{title}
			</h2>
			{subtitle && (
				<p className="max-w-2xl text-base text-muted">{subtitle}</p>
			)}
		</Reveal>
	);
}
