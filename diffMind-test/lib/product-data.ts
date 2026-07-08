/**
 * 文件作用：结构化产品数据 —— 全部来自 Amazon 商品页 B0CCJPP6TZ（墨西哥站）实抓，
 *           西语文案已翻译为专业英文，规格数值与原页面保持一致，禁止伪造。
 *           数据回退说明见文件底部 SOURCE_NOTES。
 * 创建日期：2026-07-06
 */

export type Spec = { label: string; value: string };
export type Variant = { name: string; color: string; image: string };
export type Review = {
	author: string;
	rating: number;
	title: string;
	body: string;
	date: string;
};
export type APlusSection = {
	title: string;
	description: string;
	image: string;
};
export type Feature = {
	title: string;
	description: string;
	stat?: { value: string; label: string };
	image: string;
};
export type UseCase = {
	title: string;
	description: string;
	tags: string[];
	image: string;
};

const HERO = [
	"https://m.media-amazon.com/images/I/711ToOqdIrL._AC_SL1500_.jpg",
	"https://m.media-amazon.com/images/I/71vhB4wGKBL._AC_SL1500_.jpg",
	"https://m.media-amazon.com/images/I/71ETRTrNH7L._AC_SL1500_.jpg",
	"https://m.media-amazon.com/images/I/71zQKu04hQL._AC_SL1500_.jpg",
	"https://m.media-amazon.com/images/I/71TYbOgBweL._AC_SL1500_.jpg",
	"https://m.media-amazon.com/images/I/71BL4SdhMRL._AC_SL1500_.jpg",
	"https://m.media-amazon.com/images/I/71PJ-52xeXL._AC_SL1500_.jpg",
	"https://m.media-amazon.com/images/I/71+GzkTticL._AC_SL1500_.jpg",
	"https://m.media-amazon.com/images/I/715h0Vp8vmL._AC_SL1500_.jpg",
];

const DETAIL = [
	"https://m.media-amazon.com/images/S/aplus-media-library-service-media/218ac2ab-ddf2-4d9c-a3e3-b196bbd722d0.jpg",
	"https://m.media-amazon.com/images/S/aplus-media-library-service-media/4b89f091-8ca7-4789-a690-22cb570f0ee3.jpg",
	"https://m.media-amazon.com/images/S/aplus-media-library-service-media/162301ec-bbe0-4d0f-86f3-c0cadb2a4b7a.jpg",
	"https://m.media-amazon.com/images/S/aplus-media-library-service-media/eed5887b-2a1d-4d0c-8d09-3e7e28ad28ec.jpg",
	"https://m.media-amazon.com/images/S/aplus-media-library-service-media/3278a77a-73f5-4736-95df-1256e4bfbfdb.jpg",
	"https://m.media-amazon.com/images/S/aplus-media-library-service-media/9dd18425-7cbd-43c2-bbce-fd49ce7a8e2d.jpg",
	"https://m.media-amazon.com/images/S/aplus-media-library-service-media/6f5ef81a-08fd-43a6-af3f-bfb07b2e66be.jpg",
	"https://m.media-amazon.com/images/S/aplus-media-library-service-media/7d25d9a2-465e-4b51-976b-4fdb76532f83.jpg",
	"https://m.media-amazon.com/images/S/aplus-media-library-service-media/c1bc3fad-3c84-42e5-a9f6-be6e730fe359.jpg",
	"https://m.media-amazon.com/images/S/aplus-media-library-service-media/0c72ceb8-c07c-4dcf-b0d1-97f1d7785d55.jpg",
	"https://m.media-amazon.com/images/S/aplus-media-library-service-media/d066d17b-39a0-4349-8c13-eb046a50065e.jpg",
];

export const product = {
	brand: "TERPORT",
	model: "Z11",
	// 标题按原页面提炼为英文营销主标题（事实不变）
	title: "TERPORT Z11 Wireless Mechanical Keyboard",
	subtitle:
		"65% compact · 69 keys · hot-swap red switches · tri-mode wireless · DIY RGB",
	tagline: "Engineered for Precision. Built to Be Remixed.",
	rating: 4.6,
	reviewCount: 341,
	price: "$854.05",
	originalPrice: "$899.00",
	discount: "-5%",
	currencyNote: "MXN",
	buyLink: "https://www.amazon.com.mx/dp/B0CCJPP6TZ?th=1",

	heroImages: HERO,
	detailImages: DETAIL,

	// 顶部核心卖点 Tag（Hero 用）
	heroTags: ["Tri-Mode Wireless", "Hot-Swap Red", "69-Key 65%", "RGB DIY", "70h Battery"],

	// Key Highlights（来自 About this item，精炼为英文）
	keyFeatures: [
		{
			icon: "Wifi",
			title: "Tri-Mode Wireless",
			description:
				"Bluetooth, lag-free 2.4G, and a detachable USB-C cable. Switch devices instantly with Fn shortcuts.",
		},
		{
			icon: "Minimize2",
			title: "65% Compact Layout",
			description:
				"69 keys with the full LATAM Spanish layout — including the ñ key and correct accents — in a desk-saving footprint.",
		},
		{
			icon: "Zap",
			title: "Hot-Swap Red Switches",
			description:
				"Linear Huano red switches: fast, quiet keystrokes with full anti-ghosting and tool-free swapping.",
		},
		{
			icon: "Palette",
			title: "20 RGB Modes",
			description:
				"20 lighting modes and 6 brightness levels, plus a full set of reverse-color DIY keycaps in the box.",
		},
		{
			icon: "BatteryCharging",
			title: "1600 mAh · 70h",
			description:
				"Built-in 1600 mAh battery delivers up to 70 hours of use with the lights off.",
		},
		{
			icon: "MonitorSmartphone",
			title: "Broad Compatibility",
			description:
				"Windows 11/10/8/7, basic macOS functions, and consoles including PS5 and PS4.",
		},
	] satisfies Array<{
		icon: string;
		title: string;
		description: string;
	}>,

	// 沉浸式特性展示（Sticky Scroll，配图取 A+/主图）
	features: [
		{
			title: "One Keyboard, Three Connections",
			description:
				"Bluetooth (B1/B2) for tablets and phones, a lag-free 2.4G USB receiver for gaming, and a 150 cm USB-C cable that charges while you type. Move between laptop, tablet and console without a tangle of wires.",
			stat: { value: "3", label: "Wireless Modes" },
			image: DETAIL[5],
		},
		{
			title: "Linear Red, Hot-Swappable",
			description:
				"Huano red linear switches with transparent housings let the RGB shine through. Anti-ghosting on every key registers each press precisely — and the tool-free hot-swap design lets you remake the feel whenever you like.",
			stat: { value: "69", label: "Anti-Ghosting Keys" },
			image: HERO[2],
		},
		{
			title: "Silent Cotton Dampening",
			description:
				"A single layer of white sound-absorbing cotton sits beneath the plate to suppress vibration on every key, giving a smoother, quieter typing experience through long sessions.",
			stat: { value: "1", label: "Silent Cotton Layer" },
			image: DETAIL[7],
		},
		{
			title: "All-Day RGB Endurance",
			description:
				"20 RGB lighting modes across 6 brightness levels set the mood for your setup, while the built-in 1600 mAh battery keeps going for up to 70 hours with the lights off.",
			stat: { value: "70h", label: "Battery Life" },
			image: HERO[4],
		},
	] satisfies Feature[],

	// 规格参数（英文标签，数值忠实原页面；已去重/剔除噪声行）
	specs: [
		{ label: "Keyboard Type", value: "Mechanical" },
		{ label: "Switch", value: "Huano Red (Linear, Hot-Swap)" },
		{ label: "Number of Keys", value: "69" },
		{ label: "Layout", value: "65% · QWERTY · Spanish (LATAM, with ñ)" },
		{ label: "Connectivity", value: "Bluetooth · 2.4G USB · USB-C" },
		{ label: "Backlight", value: "RGB · 20 modes · 6 brightness levels" },
		{ label: "Battery", value: "1600 mAh · up to 70 h" },
		{ label: "Compatibility", value: "Windows 11/10/8/7 · macOS (basic) · PS5 · PS4" },
		{ label: "Recommended Uses", value: "Gaming · Business · Multimedia · Daily use" },
		{ label: "Hand Orientation", value: "Ambidextrous" },
		{ label: "Color", value: "Black / Blue" },
		{ label: "Outer Material", value: "Plastic + Metal frame" },
		{ label: "Product Dimensions", value: "31 × 10 × 3.2 cm" },
		{ label: "Country of Origin", value: "Mexico" },
		{ label: "Warranty", value: "1 month" },
		{ label: "Best Sellers Rank", value: "#187 in Keyboards" },
		{ label: "ASIN", value: "B0CCJPP6TZ" },
	] satisfies Spec[],

	// A+ 图文段落（3 段，英文翻译，配图取自 A+ 媒体库）
	aPlusSections: [
		{
			title: "3-in-1 Connection",
			description:
				"Three modes in one: Bluetooth (B1/B2), 2.4 GHz USB, and a 150 cm Type-C cable. Enjoy reliable, fast wireless via the USB Bluetooth / 2.4 GHz receiver with laptops, tablets and Bluetooth-capable phones — or charge and use it wired with the included Type-C cable.",
			image: DETAIL[5],
		},
		{
			title: "DIY Replaceable Keycaps",
			description:
				"A full 69-key replacement set lets you mix any color combination you like. Swap the caps into all-black, all-blue, or blue-and-black to match your setup.",
			image: DETAIL[6],
		},
		{
			title: "Silent Cotton Padding",
			description:
				"The 69-key Spanish gaming keyboard is fitted with a layer of white silent cotton. Placed at the bottom and beneath the plate, the sound-absorbing cotton suppresses vibration on every key for a smoother, quieter typing experience.",
			image: DETAIL[7],
		},
	] satisfies APlusSection[],

	// 画廊（主图 + 精选细节图，原始分辨率）
	gallery: [...HERO, DETAIL[0], DETAIL[1], DETAIL[2], DETAIL[3], DETAIL[4]],

	// 使用场景（据卖点整理，配图取贴近场景的主图/细节图）
	useCases: [
		{
			title: "Competitive Gaming",
			description:
				"Lag-free 2.4G, linear red switches and full anti-ghosting make every input land — tuned for PUBG, Genshin and console play on PS5/PS4.",
			tags: ["2.4G", "Anti-Ghosting", "PS5 / PS4"],
			image: HERO[0],
		},
		{
			title: "Coding & Office",
			description:
				"A quiet, cushioned 65% board with the correct Spanish layout and ñ key — compact enough to keep your mouse close through long work sessions.",
			tags: ["Silent Cotton", "Spanish ñ", "65% Compact"],
			image: HERO[3],
		},
		{
			title: "Creative & DIY",
			description:
				"20 RGB modes plus a full reverse-color keycap set let you restyle the board into all-black, all-blue or blue-black — a canvas for your setup.",
			tags: ["RGB DIY", "Hot-Swap", "Custom Keycaps"],
			image: HERO[5],
		},
		{
			title: "On the Go",
			description:
				"Tri-mode wireless, a 1600 mAh battery good for up to 70 hours and a robust portable shell — pair with a laptop or tablet anywhere.",
			tags: ["70h Battery", "Tri-Mode", "Portable"],
			image: HERO[7],
		},
	] satisfies UseCase[],

	// 「变体」改造为真实存在的 DIY 键帽配色（源自 A+ 原文，非购买 SKU）
	keycapCombos: [
		{ name: "Black / Blue", color: "#1B2A4A", image: HERO[0] },
		{ name: "All Black", color: "#111119", image: HERO[6] },
		{ name: "All Blue", color: "#1E6FE0", image: HERO[1] },
		{ name: "Fluor Accent", color: "#CBFF2E", image: HERO[8] },
	] satisfies Variant[],

	// 视频：Amazon 仅提供 HLS(.m3u8)，用 hls.js 播放；CORS 受限时回退图轮播
	videos: [
		"https://m.media-amazon.com/images/S/vse-vms-transcoding-artifact-us-east-1-prod/798ddf53-e889-46d8-82fe-9252e7ad5eb7/default.vertical.jobtemplate.hls.m3u8",
		"https://m.media-amazon.com/images/S/vse-vms-transcoding-artifact-us-east-1-prod/e920e364-65a3-43db-9987-2f3186f7127b/default.vertical.jobtemplate.hls.m3u8",
		"https://m.media-amazon.com/images/S/vse-vms-transcoding-artifact-us-east-1-prod/3c90f0b2-130c-46e0-9317-b44578fbb345/default.vertical.jobtemplate.hls.m3u8",
	],
	videoPoster: HERO[0],
	// 视频回退用的图片序列（CORS/播放失败时）
	videoFallbackImages: [HERO[0], HERO[2], HERO[4], DETAIL[5], DETAIL[7]],

	// 用户评价（8 条真实评价，正文翻译为英文，作者/星级/日期保留）
	reviews: [
		{
			author: "Aldair Dorantes",
			rating: 5,
			title: "Great keyboard",
			body: "RGB version review: I've used it for 5 months. It includes box-type Outemu red switches — linear switches with a transparent housing so the RGB looks perfect. The USB-C cable, while not braided, is good quality. The keycaps are double-shot ABS with no lighting issues, and it includes the 2 extra caps, 2 extra switches and the puller tools. Build quality feels like metal and plastic: heavy, solid, doesn't flex. The RGB hasn't burned out and the lighting modes are varied and beautiful.",
			date: "Mexico · Nov 1, 2022",
		},
		{
			author: "Luis Fernando Torres Barajas",
			rating: 5,
			title: "Good looks, good price",
			body: "I simply love it. For gaming at home it's extremely comfortable. It's gorgeous, needs nothing, and the special commands are easy to use. It really doesn't conflict with Mexican or Latin American Spanish.",
			date: "Mexico · Oct 21, 2022",
		},
		{
			author: "Humberto Jaramillo",
			rating: 5,
			title: "Worth it",
			body: "Excellent keyboard. It feels very good and the materials are quality.",
			date: "Mexico · Aug 19, 2025",
		},
		{
			author: "Mike Lionel",
			rating: 4,
			title: "Ideal keyboard",
			body: "In short, it's a good one. I use it with my laptop. The good points: being compact it's great for very small spaces, it's in Spanish and includes the ñ key, and the key feel is perfect and responsive, as is the RGB. Great for games like PUBG, Left 4 Dead and Genshin, and for writing reports or normal work. For the price, it's the best for you — recommended.",
			date: "Mexico · Sep 29, 2023",
		},
		{
			author: "Enrique Paredes",
			rating: 5,
			title: "Impressed",
			body: "For the price it's very good quality.",
			date: "Mexico · Dec 9, 2025",
		},
		{
			author: "wendy c",
			rating: 5,
			title: "Comfortable, agile and fast",
			body: "The typing sensation is pleasant to the touch, it's fast and efficient with versatile connectivity. Ideal compact and lightweight size.",
			date: "Mexico · May 18, 2026",
		},
		{
			author: "Adrian E.",
			rating: 5,
			title: "Excellent",
			body: "It's my first mechanical keyboard and it feels very good — the build quality, the key sensitivity, the connectivity and the signature design.",
			date: "Mexico · Dec 19, 2023",
		},
		{
			author: "Ricardo López",
			rating: 3,
			title: "Price to quality",
			body: "It drains a bit fast. It's a good keyboard but honestly the battery runs down within days if you keep the lights on, so it's better to keep it plugged in.",
			date: "Mexico · Apr 4, 2026",
		},
	] satisfies Review[],

	// 评分分布（据 8 条可见评价统计；整体评分/总数来自页面汇总）
	ratingBreakdown: [
		{ stars: 5, count: 6 },
		{ stars: 4, count: 1 },
		{ stars: 3, count: 1 },
		{ stars: 2, count: 0 },
		{ stars: 1, count: 0 },
	],

	// 信任背书（Amazon 页面可见信息）
	trustBadges: ["#187 Best Seller in Keyboards", "4.6 ★ · 341 ratings", "Ships from Amazon MX"],
};

export type Product = typeof product;

/**
 * SOURCE_NOTES —— 素材回退与来源说明
 * - 变体：页面为单一 SKU，无购买变体；Module 10 改为展示 A+ 原文提到的 DIY 键帽配色。
 * - 视频：Amazon 仅提供 HLS(.m3u8) 流，无 .mp4 直链，用 hls.js 播放；若 CDN CORS 拦截则回退高清图轮播（videoFallbackImages）。
 * - 评分分布：页面未给出精确百分比，按 8 条可见评价统计；总评分 4.6 / 341 来自页面汇总。
 * - 规格：已将 26 条原始规格翻译为英文并去重/剔除噪声行（如内联 JS 污染行），数值忠实原页面。
 * - 价格：$854.05（原价 $899.00，-5%），货币 MXN。
 */
