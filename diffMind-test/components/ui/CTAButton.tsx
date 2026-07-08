/**
 * 文件作用：主/次 CTA 按钮 —— 支持外链（Amazon）与锚点，含发光、按压反馈、脉冲光晕。
 * 创建日期：2026-07-06
 */
import Link from "next/link";
import { cn } from "@/lib/utils";

type CTAButtonProps = {
	href: string;
	children: React.ReactNode;
	variant?: "primary" | "ghost";
	/** 外链（Amazon）自动加 target/rel */
	external?: boolean;
	/** 主按钮持续脉冲光晕 */
	pulse?: boolean;
	className?: string;
};

export default function CTAButton({
	href,
	children,
	variant = "primary",
	external = false,
	pulse = false,
	className,
}: CTAButtonProps) {
	const base =
		"group relative inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold tracking-wide transition-all duration-200 active:scale-[0.97]";
	const styles =
		variant === "primary"
			? "bg-cyber-gradient text-ink-900 shadow-glow hover:shadow-glow-lg"
			: "glass text-chalk hover:border-cyan/40 hover:text-cyan";

	const externalProps = external
		? { target: "_blank", rel: "noopener noreferrer" }
		: {};

	return (
		<Link
			href={href}
			{...externalProps}
			className={cn(base, styles, pulse && "animate-pulse-glow", className)}
		>
			{children}
		</Link>
	);
}
