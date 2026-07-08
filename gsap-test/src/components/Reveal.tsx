/*
 * 文件作用：滚动入场通用容器 —— 统一「从下 40px + 淡入」的 ScrollTrigger 入场，
 *           支持 stagger 子元素。减少动效时自动跳过位移，仅保留可见。
 *           所有动画在 useGSAP 作用域内创建，卸载自动清理，无内存泄漏。
 * 创建日期：2026-07-06
 */

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP, EASE } from "../lib/gsap";
import { useReducedMotion } from "../hooks/useReducedMotion";

type RevealProps = {
	children: ReactNode;
	as?: ElementType;
	className?: string;
	/** 是否对直接子元素做交错入场 */
	stagger?: boolean;
	/** 入场延迟 */
	delay?: number;
	/** 位移距离（px） */
	y?: number;
};

export function Reveal({
	children,
	as: Tag = "div",
	className,
	stagger = false,
	delay = 0,
	y = 40,
}: RevealProps) {
	const ref = useRef<HTMLElement>(null);
	const reduced = useReducedMotion();

	useGSAP(
		() => {
			if (!ref.current) return;
			const targets = stagger
				? (Array.from(ref.current.children) as HTMLElement[])
				: [ref.current];
			if (targets.length === 0) return;

			// 减少动效：直接显现，不做位移
			if (reduced) {
				gsap.set(targets, { opacity: 1, y: 0 });
				return;
			}

			gsap.fromTo(
				targets,
				{ opacity: 0, y },
				{
					opacity: 1,
					y: 0,
					duration: 0.9,
					ease: EASE,
					delay,
					stagger: stagger ? 0.12 : 0,
					scrollTrigger: {
						trigger: ref.current,
						start: "top 82%",
						once: true,
					},
				},
			);
		},
		{ scope: ref, dependencies: [reduced] },
	);

	// 动态标签：用 any 承载 ref，避免 ElementType 泛型下 props 被推断为 never
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const Component = Tag as any;
	return (
		<Component ref={ref} className={className}>
			{children}
		</Component>
	);
}
