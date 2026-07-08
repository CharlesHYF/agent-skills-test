/**
 * 文件作用：Module 01 全局导航栏 —— 透明悬浮，滚动超过 100vh 触发毛玻璃背景；
 *           锚点导航（hover 下划线从中心展开）+ Buy Now CTA。加载时从上滑入。
 * 创建日期：2026-07-06
 */
"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import CTAButton from "@/components/ui/CTAButton";
import { product } from "@/lib/product-data";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
	{ label: "Features", href: "#features" },
	{ label: "Specs", href: "#specs" },
	{ label: "Gallery", href: "#gallery" },
	{ label: "Reviews", href: "#reviews" },
];

export default function Navbar() {
	const ref = useRef<HTMLElement>(null);
	const [scrolled, setScrolled] = useState(false);

	useGSAP(
		() => {
			// 加载后从 y:-100 滑入
			gsap.from(ref.current, {
				y: -100,
				opacity: 0,
				duration: 0.8,
				ease: "power2.out",
			});
			// 滚动超过一屏（100vh）切换毛玻璃背景
			const st = ScrollTrigger.create({
				start: () => window.innerHeight,
				end: "max",
				onEnter: () => setScrolled(true),
				onLeaveBack: () => setScrolled(false),
			});
			return () => st.kill();
		},
		{ scope: ref },
	);

	return (
		<header
			ref={ref}
			className={cn(
				"fixed inset-x-0 top-0 z-50 transition-all duration-500",
				scrolled
					? "border-b border-cyan/10 bg-ink-900/70 backdrop-blur-xl"
					: "bg-transparent",
			)}
		>
			<nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
				{/* 品牌 */}
				<a
					href="#top"
					className="font-display text-lg font-bold tracking-widest text-chalk"
				>
					{product.brand}
					<span className="text-cyan"> {product.model}</span>
				</a>

				{/* 中部锚点导航 */}
				<ul className="hidden items-center gap-8 md:flex">
					{NAV_LINKS.map((link) => (
						<li key={link.href}>
							<a
								href={link.href}
								className="group relative text-sm text-muted transition-colors hover:text-chalk"
							>
								{link.label}
								<span className="absolute -bottom-1 left-1/2 h-px w-0 -translate-x-1/2 bg-cyber-gradient transition-all duration-300 group-hover:w-full" />
							</a>
						</li>
					))}
				</ul>

				{/* Buy CTA */}
				<CTAButton href={product.buyLink} external className="px-5 py-2.5">
					Buy Now
				</CTAButton>
			</nav>
		</header>
	);
}
