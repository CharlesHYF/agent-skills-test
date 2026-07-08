/*
 * 文件作用：数字滚动计数 —— 进入视口时从 0 递增到目标值（GSAP），减少动效时直接显示终值。
 * 创建日期：2026-07-06
 */

import { useRef } from "react";
import { gsap, useGSAP } from "../lib/gsap";
import { useReducedMotion } from "../hooks/useReducedMotion";

type CounterProps = {
	value: number;
	suffix?: string;
	className?: string;
	/** 小数位（如 2.4 → 1 位） */
	decimals?: number;
};

export function Counter({ value, suffix = "", className = "", decimals = 0 }: CounterProps) {
	const ref = useRef<HTMLSpanElement>(null);
	const reduced = useReducedMotion();

	useGSAP(
		() => {
			const el = ref.current;
			if (!el) return;
			if (reduced) {
				el.textContent = value.toFixed(decimals) + suffix;
				return;
			}
			const obj = { n: 0 };
			gsap.to(obj, {
				n: value,
				duration: 1.6,
				ease: "power2.out",
				scrollTrigger: { trigger: el, start: "top 88%", once: true },
				onUpdate: () => {
					el.textContent = obj.n.toFixed(decimals) + suffix;
				},
			});
		},
		{ scope: ref, dependencies: [reduced] },
	);

	// 首帧占位（终值），避免布局跳动；动画会覆盖
	return (
		<span ref={ref} className={className}>
			{value.toFixed(decimals) + suffix}
		</span>
	);
}
