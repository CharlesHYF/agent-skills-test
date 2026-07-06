/**
 * 文件作用：Tailwind 配置 —— 映射设计系统 tokens（色板/字体/阴影）
 * 创建日期：2026-07-07
 */
import type { Config } from 'tailwindcss'

const config: Config = {
	content: [
		'./app/**/*.{js,ts,jsx,tsx,mdx}',
		'./components/**/*.{js,ts,jsx,tsx,mdx}',
	],
	theme: {
		extend: {
			colors: {
				'bg-deep': '#0A0A0F',
				'bg-graphite': '#0F0F1A',
				'accent-cyan': '#00D4FF',
				'accent-violet': '#7B2FFF',
				'text-primary': '#F0F4FF',
				'text-secondary': '#8892A4',
				'panel-metal': '#2A2A3E',
			},
			fontFamily: {
				display: ['var(--font-display)', 'sans-serif'],
				sans: ['var(--font-sans)', 'sans-serif'],
				mono: ['var(--font-mono)', 'monospace'],
			},
			boxShadow: {
				'glow-cyan': '0 0 24px rgba(0, 212, 255, 0.25)',
				'glow-violet': '0 0 24px rgba(123, 47, 255, 0.25)',
			},
		},
	},
	plugins: [],
}
export default config
