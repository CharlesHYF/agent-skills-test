/*
 * 文件作用：区块外壳 —— 统一各 section 的锚点 id、纵向留白、最大宽度与语义标签。
 * 创建日期：2026-07-06
 */

import type { ReactNode } from "react";

type SectionProps = {
	id: string;
	children: ReactNode;
	className?: string;
	/** 是否撑满视口高度（Hero / RGB 沉浸区用） */
	full?: boolean;
	/** 关闭默认容器宽度限制（全宽背景区用） */
	bleed?: boolean;
};

export function Section({ id, children, className = "", full = false, bleed = false }: SectionProps) {
	return (
		<section
			id={id}
			className={`relative w-full ${full ? "min-h-screen" : "py-24 md:py-32"} ${className}`}
		>
			{bleed ? children : <div className="mx-auto w-full max-w-7xl px-5 md:px-8">{children}</div>}
		</section>
	);
}
