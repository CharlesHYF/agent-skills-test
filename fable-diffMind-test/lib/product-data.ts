/**
 * 文件作用：TERPORT Z11 结构化产品数据层 —— 全部内容抓取自 Amazon 商品页 B0CCJPP6TZ
 *          （https://www.amazon.com.mx/dp/B0CCJPP6TZ?th=1，抓取日期 2026-07-07），
 *          西语原文已翻译为英语，规格数值与页面 100% 一致，未做任何虚构。
 * 创建日期：2026-07-07
 */

export type ProductData = {
	brand: string
	title: string
	subtitle?: string
	rating?: number
	reviewCount?: number
	price?: string
	discount?: string
	variants?: Array<{ name: string; image: string }>
	keyFeatures: string[]
	specs: Array<{ label: string; value: string }>
	heroImages: string[]
	detailImages: string[]
	videos: string[]
	reviews: Array<{
		author: string
		rating: number
		title: string
		body: string
		date: string
	}>
	aPlusSections: Array<{
		title?: string
		description?: string
		image?: string
	}>
	buyLink: string
}

/** 评分分布（星级百分比，来自 Amazon 评分直方图） */
export const RATING_HISTOGRAM: Array<{ stars: number; percent: number }> = [
	{ stars: 5, percent: 75 },
	{ stars: 4, percent: 14 },
	{ stars: 3, percent: 6 },
	{ stars: 2, percent: 3 },
	{ stars: 1, percent: 2 },
]

/** Amazon 商品页链接（唯一购买入口） */
export const BUY_LINK = 'https://www.amazon.com.mx/dp/B0CCJPP6TZ?th=1'

export const productData: ProductData = {
	brand: 'TERPORT',
	title: 'TERPORT Z11 Wireless Mechanical Keyboard',
	subtitle:
		'65% Spanish layout · 69 keys with Ñ · Hot-swap red switches · Tri-mode Bluetooth / 2.4G / USB-C · DIY keycaps · RGB gaming',
	rating: 4.6,
	reviewCount: 341,
	price: '$854.05',
	// 页面无多颜色变体（单一 negro/azul 配色），variants 留空并以键帽定制模块回退展示
	variants: [],
	keyFeatures: [
		'3-Mode Wireless Connection: total freedom with Bluetooth, lag-free 2.4G and a detachable USB-C cable. Switch between devices with Fn shortcuts — ideal for laptop, tablet or console without cable clutter.',
		'Compact 65% Spanish Design: a 69-key mechanical keyboard with the LATAM layout, including Ñ and proper accents. Portable size and a robust case, perfect for small desks or carrying anywhere.',
		'Hot-Swap Red Switches & Anti-Ghosting: linear red switches deliver a fast, quiet response for fluid typing and competitive gaming. Full-key anti-ghosting registers every press with precision, and the hot-swappable design lets you customize the feel.',
		'Customizable RGB Backlighting: 20 RGB lighting modes and 6 adjustable brightness levels. Includes an extra reverse-color keycap set. Built-in 1600 mAh battery delivers up to 70 hours of use without lights.',
		'Ergonomics & Broad Compatibility: a dual internal dampening pad absorbs vibration and reduces noise for comfort in long sessions. Compatible with Windows 11/10/8/7, basic functions on macOS, and consoles like PS5 and PS4.',
		'DIY Keycaps: beyond the black/blue design, an included reverse-color key set lets you restyle your board — create unique combinations for gaming, office or study.',
	],
	specs: [
		{ label: 'Brand', value: 'TERPORT' },
		{ label: 'Model', value: 'Z11' },
		{ label: 'Number of Keys', value: '69' },
		{ label: 'Layout', value: 'QWERTY · Spanish (LATAM, with Ñ)' },
		{ label: 'Form Factor', value: '65% compact' },
		{ label: 'Keyboard Type', value: 'Mechanical' },
		{ label: 'Switch Model', value: 'huano_red' },
		{ label: 'Switch Type', value: 'Linear' },
		{ label: 'Hot-Swappable', value: 'Yes · 3-pin PCB mount (99% 3-pin switch compatible)' },
		{ label: 'Switch Lifespan', value: '50 million keystrokes' },
		{ label: 'Actuation Force', value: '45 g' },
		{ label: 'Actuation Distance', value: '2.4 mm' },
		{ label: 'Total Travel', value: '4.4 mm' },
		{ label: 'Keycaps', value: 'Double-shot ABS & PBT (1:1 mix) · fluorescent accents' },
		{ label: 'Connectivity', value: 'Bluetooth, 2.4G USB receiver, USB-C (150 cm cable)' },
		{ label: 'Multi-Device', value: 'Up to 3 devices via Bluetooth / 2.4G' },
		{ label: 'Backlight', value: 'RGB · 20 lighting modes · 6 brightness levels' },
		{ label: 'Battery', value: '1600 mAh · up to 70 hours (lights off)' },
		{ label: 'Endurance', value: '10 h non-stop typing · 30 min auto-suspend' },
		{ label: 'Compatible Devices', value: 'PC, Laptop, Tablet, Game Console' },
		{ label: 'OS Support', value: 'Windows 11/10/8/7 · basic macOS functions · PS5 / PS4' },
		{ label: 'Special Features', value: 'Ergonomic, Hot-swappable, Portable, Backlit, Customizable keycaps' },
		{ label: 'Hand Orientation', value: 'Ambidextrous' },
		{ label: 'Color', value: 'Black / Blue' },
		{ label: 'Exterior Material', value: 'Plastic' },
		{ label: 'Dimensions', value: '31 × 10 × 3.2 cm' },
		{ label: 'Typing Angle', value: '8° · foldable support feet' },
		{ label: 'Sound Dampening', value: 'Dual silent cotton layers · 90% hollow-sound elimination, 20% noise reduction' },
		{ label: 'Power Source', value: 'Rechargeable (USB cable)' },
		{ label: 'In the Box', value: '2 red switches, 2-in-1 keycap/switch puller, USB cable, user manual, reverse-color keycap set + 7 fluorescent yellow spare keys' },
		{ label: 'Country of Origin', value: 'Mexico' },
		{ label: 'Warranty', value: '1 month' },
		{ label: 'Best Sellers Rank', value: '#269 in Keyboards (Electronics)' },
		{ label: 'ASIN', value: 'B0CCJPP6TZ' },
	],
	heroImages: [
		'/assets/images/hero/hero-01.jpg',
		'/assets/images/hero/hero-02.jpg',
		'/assets/images/hero/hero-03.jpg',
		'/assets/images/hero/hero-04.jpg',
		'/assets/images/hero/hero-05.jpg',
		'/assets/images/hero/hero-06.jpg',
		'/assets/images/hero/hero-07.jpg',
		'/assets/images/hero/hero-08.jpg',
		'/assets/images/hero/hero-09.jpg',
	],
	detailImages: [
		'/assets/images/aplus/aplus-01.jpg',
		'/assets/images/aplus/aplus-02.jpg',
		'/assets/images/aplus/aplus-03.jpg',
		'/assets/images/aplus/aplus-04.jpg',
		'/assets/images/aplus/aplus-05.jpg',
		'/assets/images/aplus/aplus-06.jpg',
		'/assets/images/aplus/aplus-07.jpg',
		'/assets/images/aplus/aplus-08.jpg',
		'/assets/images/aplus/aplus-09.jpg',
		'/assets/images/aplus/aplus-10.jpg',
		'/assets/images/aplus/aplus-11.jpg',
		'/assets/images/aplus/aplus-12.jpg',
		'/assets/images/aplus/aplus-13.jpg',
	],
	videos: [
		'/assets/videos/video-main.mp4',
		'/assets/videos/video-v1.mp4',
		'/assets/videos/video-v2.mp4',
		'/assets/videos/video-v3.mp4',
		'/assets/videos/video-v4.mp4',
	],
	reviews: [
		{
			author: 'Aldair Dorantes',
			rating: 5,
			title: 'Great keyboard',
			body: 'RGB version review after 5 months of use: it includes Outemu red box-type switches — linear switches with a transparent housing that lets the RGB shine through perfectly. The USB-C cable is good quality, the keycaps are double-shot ABS, and it includes the 2 extra switches plus the tools to remove keycaps and switches. Build quality feels like metal and plastic: heavy, solid, no flex, and the RGB has never failed.',
			date: 'November 1, 2022',
		},
		{
			author: 'Luis Fernando Torres Barajas',
			rating: 5,
			title: 'Great looks, great price',
			body: 'I simply love it — for gaming at home it is extremely comfortable. It is beautiful, lacks nothing and its special commands are easy to use. It works perfectly with Latin American Spanish.',
			date: 'October 21, 2022',
		},
		{
			author: 'Humberto Jaramillo',
			rating: 5,
			title: 'Worth it',
			body: 'Excellent keyboard. It feels great and the materials are high quality.',
			date: 'August 19, 2025',
		},
		{
			author: 'Mike Lionel',
			rating: 4,
			title: 'Ideal keyboard',
			body: 'Compact size is great for tight spaces, Spanish layout includes the Ñ key, key feel is perfect and responsive, and the RGB has modes you can change from the keyboard. Great for games like PUBG and Genshin, and equally good for reports or everyday writing. For this price, it is the best option — I recommend it.',
			date: 'September 29, 2023',
		},
		{
			author: 'Enrique Paredes',
			rating: 5,
			title: 'Impressed',
			body: 'For the price, the quality is very good.',
			date: 'December 9, 2025',
		},
		{
			author: 'wendy c',
			rating: 5,
			title: 'Comfortable, agile and fast',
			body: 'The typing feel is pleasant to the touch — fast and efficient, with versatile connectivity. Ideal compact and lightweight size.',
			date: 'May 18, 2026',
		},
		{
			author: 'Adrian E.',
			rating: 5,
			title: 'Excellent',
			body: 'It is my first mechanical keyboard and the build quality feels great — key sensitivity, connectivity and the design that defines it. It comes with an interchangeable keycap set.',
			date: 'December 19, 2023',
		},
		{
			author: 'Ricardo López',
			rating: 3,
			title: 'Price / quality',
			body: 'It is a good keyboard, but the battery drains within days if you keep the lights on, so it is better to keep it plugged in.',
			date: 'April 4, 2026',
		},
	],
	aPlusSections: [
		{
			title: '3 Modes in 1 Keyboard',
			description:
				'Bluetooth mode (B1/B2), 2.4GHz USB mode, and 150 cm Type-C cable mode. Enjoy the freedom of wireless with the Bluetooth / 2.4GHz USB receiver — it connects reliably and fast with laptops, tablets and Bluetooth-compatible phones, and you can charge while using it with the included Type-C cable.',
			image: '/assets/images/aplus/aplus-01.jpg',
		},
		{
			title: 'A Full Replaceable Keycap Set',
			description:
				'The keyboard ships with a 69-key replaceable keycap set that can be combined to match your personal style — switch between all-black, all-blue, or blue-black combinations.',
			image: '/assets/images/aplus/aplus-02.jpg',
		},
		{
			title: 'Silent Cotton Pad Design',
			description:
				'The 69-key Spanish gaming keyboard is equipped with a white sound-dampening cotton layer. The silent cotton suppresses the vibration of every keystroke for a smoother typing experience, with absorbing layers placed at the bottom and under the plate for better sound absorption.',
			image: '/assets/images/aplus/aplus-03.jpg',
		},
	],
	buyLink: BUY_LINK,
}
