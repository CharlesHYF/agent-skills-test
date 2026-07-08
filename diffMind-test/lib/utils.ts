/**
 * 文件作用：通用工具函数 —— className 合并（clsx + tailwind-merge）。
 * 创建日期：2026-07-06
 */
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// cn：条件拼接并去重 Tailwind 类名
export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}
