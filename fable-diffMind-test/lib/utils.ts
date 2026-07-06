/**
 * 文件作用：通用工具函数（Tailwind 类名合并等）
 * 创建日期：2026-07-07
 */
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** 合并 Tailwind 类名，后者覆盖前者的冲突类 */
export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs))
}
