/**
 * 文件作用：首页入口 —— 按序组合 13 个 Module 组成单页长滚屏展示站。
 * 创建日期：2026-07-06
 */
import Navbar from "@/components/sections/Navbar";
import Hero from "@/components/sections/Hero";
import KeyHighlights from "@/components/sections/KeyHighlights";
import FeatureShowcase from "@/components/sections/FeatureShowcase";
import VideoShowcase from "@/components/sections/VideoShowcase";
import Specs from "@/components/sections/Specs";
import Gallery from "@/components/sections/Gallery";
import UseCases from "@/components/sections/UseCases";
import HorizontalShowcase from "@/components/sections/HorizontalShowcase";
import KeycapShowcase from "@/components/sections/KeycapShowcase";
import Reviews from "@/components/sections/Reviews";
import PurchaseCTA from "@/components/sections/PurchaseCTA";
import Footer from "@/components/sections/Footer";

export default function Home() {
	return (
		<main className="relative bg-ink-900">
			{/* 01 导航 */}
			<Navbar />
			{/* 02 英雄区 */}
			<Hero />
			{/* 03 核心卖点速览 */}
			<KeyHighlights />
			{/* 04 沉浸式特性展示（Sticky） */}
			<FeatureShowcase />
			{/* 05 产品视频区 */}
			<VideoShowcase />
			{/* 06 规格参数 */}
			<Specs />
			{/* 07 图片画廊 */}
			<Gallery />
			{/* 08 使用场景 */}
			<UseCases />
			{/* 09 横向滚动画廊 */}
			<HorizontalShowcase />
			{/* 10 DIY 键帽配色 */}
			<KeycapShowcase />
			{/* 11 用户评价 */}
			<Reviews />
			{/* 12 购买转化区 */}
			<PurchaseCTA />
			{/* 13 页脚 */}
			<Footer />
		</main>
	);
}
