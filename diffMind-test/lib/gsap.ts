/**
 * 文件作用：GSAP 全局初始化入口 —— 注册插件、设置默认缓动、与 Lenis 协同 ticker。
 * 创建日期：2026-07-06
 */
"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type Lenis from "lenis";

// 注册插件（客户端一次性）
gsap.registerPlugin(ScrollTrigger, useGSAP);

// 全站默认缓动与时长
gsap.defaults({ ease: "power2.out", duration: 0.8 });

/**
 * 将 Lenis 的滚动驱动交给 GSAP ticker，
 * 保证 ScrollTrigger 与平滑滚动完全同步，避免双重 rAF。
 */
export function syncGSAPWithLenis(lenis: Lenis) {
	lenis.on("scroll", ScrollTrigger.update);
	gsap.ticker.add((time) => lenis.raf(time * 1000));
	gsap.ticker.lagSmoothing(0);
}

export { gsap, ScrollTrigger };
