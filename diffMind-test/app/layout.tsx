/**
 * 文件作用：根布局 —— 注入字体（Space Grotesk / Inter / JetBrains Mono）、
 *           SEO 元信息，并用 SmoothScroll(Lenis) 包裹全站。
 * 创建日期：2026-07-06
 */
import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import { product } from "@/lib/product-data";

// 标题：科技感无衬线
const display = Space_Grotesk({
	subsets: ["latin"],
	variable: "--font-display",
	display: "swap",
});
// 正文：高可读无衬线
const sans = Inter({
	subsets: ["latin"],
	variable: "--font-sans",
	display: "swap",
});
// 数据 / 参数：等宽
const mono = JetBrains_Mono({
	subsets: ["latin"],
	variable: "--font-mono",
	display: "swap",
});

export const metadata: Metadata = {
	title: "TERPORT Z11 | Wireless Mechanical Keyboard",
	description:
		"TERPORT Z11 — a 65% tri-mode wireless mechanical keyboard with hot-swap red switches, 20 RGB modes and DIY keycaps. 4.6★ · 341 ratings.",
	openGraph: {
		title: "TERPORT Z11 Wireless Mechanical Keyboard",
		description:
			"65% compact · hot-swap red switches · tri-mode wireless · DIY RGB.",
		images: [product.heroImages[0]],
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en">
			<body
				className={`${display.variable} ${sans.variable} ${mono.variable} bg-ink text-chalk antialiased`}
			>
				<SmoothScroll>{children}</SmoothScroll>
			</body>
		</html>
	);
}
