/*
 * 文件作用：主行动按钮 —— 指向 Amazon listing（新标签打开）。提供 primary（青柠实心）、
 *           ghost（玻璃描边）、glow（带流光边框，用于最终 CTA）三种形态。
 * 创建日期：2026-07-06
 */

import type { ReactNode } from "react";
import { PRODUCT } from "../config/product";

type Variant = "primary" | "ghost" | "glow";

type CTAButtonProps = {
	children: ReactNode;
	href?: string;
	variant?: Variant;
	className?: string;
	/** 锚点内部跳转（非外链，不新开标签） */
	anchor?: string;
	icon?: ReactNode;
};

const base =
	"group inline-flex items-center justify-center gap-2 rounded-full font-display font-semibold tracking-tight transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-base";

const sizing = "px-7 py-3.5 text-[0.95rem]";

const variants: Record<Variant, string> = {
	primary:
		"bg-lime text-[#0a0c08] shadow-[0_8px_30px_-8px_rgba(200,249,74,0.5)] hover:-translate-y-0.5 hover:bg-lime-bright hover:shadow-[0_12px_40px_-8px_rgba(200,249,74,0.65)]",
	ghost:
		"glass text-ink hover:border-line-strong hover:text-white hover:-translate-y-0.5",
	glow: "bg-lime text-[#0a0c08] shadow-[0_10px_50px_-10px_rgba(200,249,74,0.7)] hover:-translate-y-0.5",
};

export function CTAButton({
	children,
	href,
	variant = "primary",
	className = "",
	anchor,
	icon,
}: CTAButtonProps) {
	// 锚点跳转
	if (anchor) {
		return (
			<a href={anchor} className={`${base} ${sizing} ${variants[variant]} ${className}`}>
				{children}
				{icon}
			</a>
		);
	}

	// 默认指向 Amazon，新标签打开
	return (
		<a
			href={href ?? PRODUCT.amazonUrl}
			target="_blank"
			rel="noopener noreferrer"
			className={`${base} ${sizing} ${variants[variant]} ${className}`}
		>
			{children}
			{icon}
		</a>
	);
}
