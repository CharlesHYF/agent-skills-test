/**
 * 文件作用：Next.js 配置 —— 允许 Amazon 媒体 CDN 远程图片（原始高清），并放开尺寸。
 * 创建日期：2026-07-06
 */
/** @type {import('next').NextConfig} */
const nextConfig = {
	images: {
		// Amazon 图片以原始最高分辨率使用，禁止压缩失真
		formats: ["image/avif", "image/webp"],
		remotePatterns: [
			{ protocol: "https", hostname: "m.media-amazon.com" },
		],
		deviceSizes: [640, 750, 828, 1080, 1200, 1500, 1920],
	},
};

export default nextConfig;
