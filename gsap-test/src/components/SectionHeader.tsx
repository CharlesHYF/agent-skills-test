/*
 * 文件作用：区块标题组 —— 统一「眉标 kicker + 大标题 + 可选正文」的排印与入场。
 * 创建日期：2026-07-06
 */

import { Reveal } from "./Reveal";

type SectionHeaderProps = {
	kicker: string;
	title: string;
	body?: string;
	align?: "left" | "center";
	className?: string;
};

export function SectionHeader({
	kicker,
	title,
	body,
	align = "center",
	className = "",
}: SectionHeaderProps) {
	const alignCls = align === "center" ? "text-center mx-auto" : "text-left";
	return (
		<Reveal stagger className={`${alignCls} max-w-2xl ${className}`}>
			<p className="kicker mb-4">{kicker}</p>
			<h2 className="display text-[clamp(1.9rem,4vw,3.2rem)]">{title}</h2>
			{body && <p className="mt-5 text-base text-ink-muted md:text-lg">{body}</p>}
		</Reveal>
	);
}
