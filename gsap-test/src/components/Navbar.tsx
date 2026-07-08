/*
 * 文件作用：粘性导航 (S0) —— 起始透明，滚动超过阈值后玻璃拟态背景淡入；含锚点菜单、
 *           品牌 Logo 与常驻 CTA；移动端为汉堡菜单 + 全屏玻璃菜单。
 * 创建日期：2026-07-06
 */

import { useRef, useState } from "react";
import { Menu, X, ShoppingCart } from "lucide-react";
import { gsap, useGSAP } from "../lib/gsap";
import { es } from "../i18n/es";
import { CTAButton } from "./CTAButton";

export function Navbar() {
	const navRef = useRef<HTMLElement>(null);
	const [open, setOpen] = useState(false);

	// 滚动超过 80px 时淡入玻璃背景
	useGSAP(
		() => {
			if (!navRef.current) return;
			const bg = navRef.current.querySelector("[data-nav-bg]");
			gsap.to(bg, {
				opacity: 1,
				scrollTrigger: {
					start: "80px top",
					end: "80px top",
					toggleActions: "play none none reverse",
				},
			});
		},
		{ scope: navRef },
	);

	return (
		<header ref={navRef} className="fixed inset-x-0 top-0 z-50">
			{/* 玻璃背景层（初始透明，滚动后淡入） */}
			<div
				data-nav-bg
				className="glass pointer-events-none absolute inset-0 border-x-0 border-t-0 opacity-0"
			/>

			<nav className="relative mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 md:h-20 md:px-8">
				{/* Logo */}
				<a href="#inicio" className="font-display text-lg font-bold tracking-tight md:text-xl">
					<span className="text-gradient-brand">TERPORT</span>
					<span className="text-ink-muted"> Z11</span>
				</a>

				{/* 桌面锚点菜单 */}
				<ul className="hidden items-center gap-7 lg:flex">
					{es.nav.items.map((item) => (
						<li key={item.id}>
							<a
								href={`#${item.id}`}
								className="text-sm text-ink-muted transition-colors hover:text-ink"
							>
								{item.label}
							</a>
						</li>
					))}
				</ul>

				{/* 桌面 CTA */}
				<div className="hidden lg:block">
					<CTAButton variant="primary" className="!px-5 !py-2.5 !text-sm" icon={<ShoppingCart size={16} />}>
						{es.nav.comprar}
					</CTAButton>
				</div>

				{/* 移动端汉堡 */}
				<button
					type="button"
					aria-label="Menú"
					className="text-ink lg:hidden"
					onClick={() => setOpen(true)}
				>
					<Menu size={26} />
				</button>
			</nav>

			{/* 移动端全屏菜单 */}
			{open && (
				<div className="fixed inset-0 z-50 flex flex-col bg-base/95 backdrop-blur-xl lg:hidden">
					<div className="flex h-16 items-center justify-between px-5">
						<span className="font-display text-lg font-bold text-gradient-brand">TERPORT Z11</span>
						<button type="button" aria-label="Cerrar" className="text-ink" onClick={() => setOpen(false)}>
							<X size={26} />
						</button>
					</div>
					<ul className="flex flex-1 flex-col justify-center gap-2 px-6">
						{es.nav.items.map((item) => (
							<li key={item.id}>
								<a
									href={`#${item.id}`}
									onClick={() => setOpen(false)}
									className="block py-3 font-display text-2xl font-semibold text-ink"
								>
									{item.label}
								</a>
							</li>
						))}
					</ul>
					<div className="px-6 pb-10">
						<CTAButton variant="primary" className="w-full">
							{es.nav.comprar}
						</CTAButton>
					</div>
				</div>
			)}
		</header>
	);
}
