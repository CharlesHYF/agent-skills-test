/*
 * 文件作用：移动端粘性购买底栏 —— 仅移动端显示，滚动离开 Hero 后浮现，常驻价格 + Comprar 入口。
 * 创建日期：2026-07-06
 */

import { useRef } from "react";
import { gsap, useGSAP } from "../lib/gsap";
import { CTAButton } from "./CTAButton";
import { PRODUCT } from "../config/product";
import { es } from "../i18n/es";

export function StickyBuyBar() {
	const ref = useRef<HTMLDivElement>(null);

	// 滚过首屏后从底部滑入
	useGSAP(
		() => {
			if (!ref.current) return;
			gsap.set(ref.current, { yPercent: 120 });
			gsap.to(ref.current, {
				yPercent: 0,
				duration: 0.4,
				ease: "power2.out",
				scrollTrigger: { start: "top+=600 top", toggleActions: "play none none reverse" },
			});
		},
		{ scope: ref },
	);

	return (
		<div
			ref={ref}
			className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-line bg-base/90 px-4 py-3 backdrop-blur-xl lg:hidden"
		>
			<div className="leading-tight">
				<div className="font-display text-lg font-bold text-ink">
					{PRODUCT.price} <span className="text-xs font-normal text-ink-faint">{PRODUCT.currency}</span>
				</div>
				<div className="text-xs text-ink-faint line-through">{PRODUCT.listPrice}</div>
			</div>
			<CTAButton variant="primary" className="!px-6">
				{es.stickyBuy}
			</CTAButton>
		</div>
	);
}
