/**
 * 文件作用：Tailwind 设计系统配置 —— TERPORT Z11 展示站的赛博科技视觉令牌
 *           （深空黑底 + 电光蓝/霓虹紫强调色 + 字体族 + 发光/扫描动画）。
 * 创建日期：2026-07-06
 */
import type { Config } from "tailwindcss";

const config: Config = {
	content: [
		"./app/**/*.{js,ts,jsx,tsx,mdx}",
		"./components/**/*.{js,ts,jsx,tsx,mdx}",
	],
	theme: {
		extend: {
			colors: {
				// 背景层：黑机身 / 石墨黑 / 面板灰（呼应键盘黑色外壳）
				ink: {
					DEFAULT: "#0A0B0F", // 深黑（页面主底）
					900: "#0A0B0F",
					800: "#101219", // 石墨黑（区块底）
					700: "#171A26", // 面板底（带一点蓝调）
					600: "#2A2E40", // 金属灰（标签/描边）
				},
				// 强调色取自产品本体：电光蓝键帽 + 荧光柠檬黄点缀色。
				// 注：token 名沿用 cyan/violet 以复用既有类名，实际值已改为蓝 / 柠黄。
				cyan: {
					DEFAULT: "#2F80FF", // 电光蓝（主强调，键帽蓝）
					soft: "#6FB0FF",
				},
				violet: {
					DEFAULT: "#CBFF2E", // 荧光柠檬黄（点缀色，空格/Esc 键色）
					soft: "#E2FF85",
				},
				// 文字
				chalk: "#F2F5FF", // 冷白（主文字）
				muted: "#8A93A6", // 次级灰
			},
			fontFamily: {
				// 标题 / 正文 / 数据（由 next/font 注入 CSS 变量）
				display: ["var(--font-display)", "sans-serif"],
				sans: ["var(--font-sans)", "sans-serif"],
				mono: ["var(--font-mono)", "monospace"],
			},
			boxShadow: {
				// 发光描边体系（蓝主 / 柠黄辅）
				glow: "0 0 24px rgba(47, 128, 255, 0.35)",
				"glow-violet": "0 0 24px rgba(203, 255, 46, 0.30)",
				"glow-lg": "0 0 48px rgba(47, 128, 255, 0.45)",
			},
			borderRadius: {
				panel: "16px",
			},
			backgroundImage: {
				// 蓝紫渐变 / 网格扫描
				"cyber-gradient": "linear-gradient(120deg, #2F80FF 0%, #59D3FF 55%, #CBFF2E 100%)",
				"grid-scan":
					"linear-gradient(rgba(47,128,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(47,128,255,0.06) 1px, transparent 1px)",
			},
			backgroundSize: {
				grid: "40px 40px",
			},
			keyframes: {
				// CTA 持续脉冲光晕
				pulseGlow: {
					"0%, 100%": { boxShadow: "0 0 20px rgba(47,128,255,0.35)" },
					"50%": { boxShadow: "0 0 44px rgba(47,128,255,0.65)" },
				},
				// 扫描线上下移动
				scanline: {
					"0%": { transform: "translateY(-100%)" },
					"100%": { transform: "translateY(100%)" },
				},
				// 缓慢漂浮
				float: {
					"0%, 100%": { transform: "translateY(0)" },
					"50%": { transform: "translateY(-10px)" },
				},
			},
			animation: {
				"pulse-glow": "pulseGlow 2.4s ease-in-out infinite",
				scanline: "scanline 3s linear infinite",
				float: "float 6s ease-in-out infinite",
			},
		},
	},
	plugins: [],
};
export default config;
