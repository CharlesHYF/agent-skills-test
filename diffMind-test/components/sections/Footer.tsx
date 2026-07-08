/**
 * 文件作用：Module 13 页脚 —— 品牌名 + 快速锚点导航 + 免责声明 + 版权 + 返回顶部按钮。
 *           整体淡入、内容列 y:30 上升 stagger（用 Reveal 包裹）。深色底 + 顶部 cyan/10 细边框。
 * 创建日期：2026-07-06
 */
"use client";

import Link from "next/link";
import { ArrowUp } from "lucide-react";
import Reveal from "@/components/animations/Reveal";
import { product } from "@/lib/product-data";

// 快速锚点链接 —— 对应各 section 的 id
const NAV_LINKS = [
	{ label: "Features", href: "#features" },
	{ label: "Specs", href: "#specs" },
	{ label: "Gallery", href: "#gallery" },
	{ label: "Reviews", href: "#reviews" },
	{ label: "Buy", href: "#buy" },
];

export default function Footer() {
	return (
		<footer className="border-t border-cyan/10 bg-ink-800 px-6 py-16">
			<Reveal
				stagger
				y={30}
				className="mx-auto flex max-w-6xl flex-col gap-10"
			>
				{/* 顶部：品牌 + 返回顶部 */}
				<div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
					<div className="flex flex-col">
						<span className="font-display text-2xl font-bold text-chalk">
							{product.brand}{" "}
							<span className="text-gradient">{product.model}</span>
						</span>
						<span className="mt-1 font-mono text-xs uppercase tracking-[0.3em] text-muted">
							Mechanical Keyboard
						</span>
					</div>

					<Link
						href="#top"
						className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-chalk transition-colors duration-200 hover:border-cyan/40 hover:text-cyan"
					>
						<ArrowUp className="h-4 w-4" />
						Back to Top
					</Link>
				</div>

				{/* 快速锚点导航 */}
				<nav className="flex flex-wrap gap-x-8 gap-y-3">
					{NAV_LINKS.map((link) => (
						<Link
							key={link.href}
							href={link.href}
							className="font-mono text-sm text-muted transition-colors duration-200 hover:text-cyan"
						>
							{link.label}
						</Link>
					))}
				</nav>

				{/* 免责声明 + 版权 */}
				<div className="flex flex-col gap-2 border-t border-ink-600 pt-8 text-xs text-muted">
					<p>
						All product information sourced from Amazon listing
						B0CCJPP6TZ.
					</p>
					<p>
						&copy; 2026 TERPORT. Fan showcase — not an official store.
					</p>
				</div>
			</Reveal>
		</footer>
	);
}
