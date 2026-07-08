/**
 * 文件作用：通用入场动画包裹组件 —— 元素进入视口时用 GSAP 做 y/opacity 淡入，
 *           支持子元素错位（stagger）。useGSAP 自动在 unmount 时 revert，防内存泄漏。
 * 创建日期：2026-07-06
 */
"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type RevealProps = {
	children: React.ReactNode;
	className?: string;
	/** 是否对直接子元素做错位入场 */
	stagger?: boolean;
	/** 入场位移量（px），默认 60 */
	y?: number;
	/** 延迟（秒） */
	delay?: number;
	/** ScrollTrigger 起始位置 */
	start?: string;
	as?: keyof React.JSX.IntrinsicElements;
};

export default function Reveal({
	children,
	className,
	stagger = false,
	y = 60,
	delay = 0,
	start = "top 85%",
	as = "div",
}: RevealProps) {
	const ref = useRef<HTMLDivElement>(null);
	const Tag = as as React.ElementType;

	useGSAP(
		() => {
			const reduce = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;
			// 减少动态偏好：直接显示，不做位移动画
			const targets = stagger
				? (ref.current?.children ?? [])
				: [ref.current];

			if (reduce) {
				gsap.set(targets, { opacity: 1, y: 0 });
				return;
			}

			gsap.from(targets, {
				y,
				opacity: 0,
				duration: 0.7,
				ease: "power3.out",
				delay,
				stagger: stagger ? 0.1 : 0,
				scrollTrigger: {
					trigger: ref.current,
					start,
					toggleActions: "play none none reverse",
				},
			});
		},
		{ scope: ref },
	);

	return (
		<Tag ref={ref} className={cn(className)}>
			{children}
		</Tag>
	);
}
