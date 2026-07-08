/*
 * 文件作用：CSS 键帽组件 —— 模拟实机键帽质感（顶面高光 + 底部厚度阴影）。
 *           支持 lime（招牌青柠，如 Esc/空格）、indigo（靛蓝修饰键）、dark（黑色主键）三种配色。
 * 创建日期：2026-07-06
 */

import type { ReactNode } from "react";

type KeycapColor = "lime" | "indigo" | "dark";

type KeycapProps = {
	children: ReactNode;
	color?: KeycapColor;
	size?: number; // 边长 px
	className?: string;
	glow?: boolean;
};

const palette: Record<KeycapColor, { face: string; text: string; edge: string }> = {
	lime: { face: "linear-gradient(180deg,#d4ff5a,#b6ec2f)", text: "#12200a", edge: "#8bb81f" },
	indigo: { face: "linear-gradient(180deg,#3a3a86,#26265f)", text: "#e7e8ff", edge: "#181840" },
	dark: { face: "linear-gradient(180deg,#22232c,#14151b)", text: "#e9ebf2", edge: "#0a0b0f" },
};

export function Keycap({ children, color = "dark", size = 64, className = "", glow = false }: KeycapProps) {
	const p = palette[color];
	return (
		<div
			className={`inline-flex select-none items-center justify-center font-display font-semibold ${className}`}
			style={{
				width: size,
				height: size,
				borderRadius: size * 0.16,
				background: p.face,
				color: p.text,
				fontSize: size * 0.32,
				// 底部厚度 + 顶面内高光，营造键帽立体感
				boxShadow: `0 ${size * 0.09}px 0 ${p.edge}, 0 ${size * 0.11}px ${size * 0.18}px rgba(0,0,0,0.55), inset 0 2px 1px rgba(255,255,255,0.35)${
					glow ? `, 0 0 ${size * 0.7}px rgba(200,249,74,0.55)` : ""
				}`,
			}}
		>
			{children}
		</div>
	);
}
