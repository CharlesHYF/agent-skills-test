/*
 * 文件作用：产品核心常量 —— 价格 / Amazon 链接 / 评分等易变数据集中管理，方便后续改价。
 *           数据来源于 Amazon MX listing B0CCJPP6TZ（2026-07-06 抓取）。
 * 创建日期：2026-07-06
 */

export const PRODUCT = {
	name: "TERPORT Z11",
	brand: "TERPORT",
	tagline: "El teclado mecánico que sí habla español",
	amazonUrl: "https://www.amazon.com.mx/dp/B0CCJPP6TZ?th=1",
	price: "$854.05",
	priceValue: 854.05,
	listPrice: "$1,199",
	currency: "MXN",
	discountPct: 29,
	rating: 4.6,
	reviews: 341,
	seller: "TERPORT México",
	fulfillment: "FBA",
} as const;

/* 产品图片（public/product 下，抓取自 listing 图集高清原图 1500px） */
export const IMAGES = {
	hero: "/product/hi-1.jpg", // 3/4 主视觉 + 倒影 + 配件
	layout: "/product/hi-3.jpg", // 西语 69 键平面布局（含 Ñ）
	connectivity: "/product/hi-2.jpg", // 接口 + BT/2.4G/USB-C
	rgb: "/product/hi-4.jpg", // 20 模式 RGB + Ñ 特写 + 尺寸
	switches: "/product/hi-5.jpg", // 红轴热插拔 + 45g/2.4mm/4.4mm
	acoustics: "/product/hi-6.jpg", // 消音棉爆炸图
	keycaps: "/product/hi-8.jpg", // 反色键帽特写（PBT）
	lifestyle: "/product/hi-9.jpg", // 人体工学桌面场景
} as const;

/* 产品演示视频（listing 官方短片，展示三模连接实拍） */
export const VIDEO = {
	src: "/product/demo.mp4",
	poster: "/product/demo-poster.jpg",
} as const;
