/*
 * 文件作用：GSAP 单例初始化 —— 全局只注册一次插件（ScrollTrigger / useGSAP），
 *           其余模块统一从这里 import，避免 React StrictMode 下重复注册。
 * 创建日期：2026-07-06
 */

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// 统一入场缓动
export const EASE = "power3.out";

export { gsap, ScrollTrigger, useGSAP };
