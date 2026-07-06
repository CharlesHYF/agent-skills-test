/**
 * 文件作用：根布局 —— 字体加载（Space Grotesk / Inter / JetBrains Mono）、SEO 元信息、
 *          Lenis 平滑滚动 Provider 挂载
 * 创建日期：2026-07-07
 */
import type { Metadata } from 'next'
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google'
import SmoothScrollProvider from '@/components/providers/SmoothScrollProvider'
import './globals.css'

const displayFont = Space_Grotesk({ subsets: ['latin'], variable: '--font-display' })
const sansFont = Inter({ subsets: ['latin'], variable: '--font-sans' })
const monoFont = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' })

export const metadata: Metadata = {
	title: 'TERPORT Z11 Keyboard | Engineered for Precision',
	description:
		'TERPORT Z11 65% wireless mechanical gaming keyboard — Spanish layout with Ñ, 69 keys, hot-swap red switches, tri-mode Bluetooth / 2.4G / USB-C, DIY keycaps and customizable RGB.',
	openGraph: {
		title: 'TERPORT Z11 Wireless Mechanical Keyboard',
		description:
			'65% Spanish layout · Hot-swap red switches · Tri-mode wireless · RGB gaming keyboard. All product information sourced from the official Amazon listing.',
		images: ['https://m.media-amazon.com/images/I/711ToOqdIrL._AC_SL1500_.jpg'],
	},
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	return (
		<html lang="en" className={`${displayFont.variable} ${sansFont.variable} ${monoFont.variable}`}>
			<body className="bg-bg-deep font-sans text-text-primary antialiased">
				<SmoothScrollProvider>{children}</SmoothScrollProvider>
			</body>
		</html>
	)
}
