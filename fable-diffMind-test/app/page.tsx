/**
 * 文件作用：首页入口 —— 按 PRD 顺序组合 13 个 Module（Navbar → Hero → … → Footer）
 * 创建日期：2026-07-07
 */
import Navbar from '@/components/sections/Navbar'
import Hero from '@/components/sections/Hero'
import KeyHighlights from '@/components/sections/KeyHighlights'
import FeatureShowcase from '@/components/sections/FeatureShowcase'
import VideoShowcase from '@/components/sections/VideoShowcase'
import SpecsSection from '@/components/sections/SpecsSection'
import Gallery from '@/components/sections/Gallery'
import UseCases from '@/components/sections/UseCases'
import HorizontalShowcase from '@/components/sections/HorizontalShowcase'
import KeycapStudio from '@/components/sections/KeycapStudio'
import Reviews from '@/components/sections/Reviews'
import PurchaseCTA from '@/components/sections/PurchaseCTA'
import Footer from '@/components/sections/Footer'
import FloatingBuyBar from '@/components/sections/FloatingBuyBar'

export default function Home() {
	return (
		<main>
			<Navbar />
			<Hero />
			<KeyHighlights />
			<FeatureShowcase />
			<VideoShowcase />
			<SpecsSection />
			<Gallery />
			<UseCases />
			<HorizontalShowcase />
			<KeycapStudio />
			<Reviews />
			<PurchaseCTA />
			<Footer />
			<FloatingBuyBar />
		</main>
	)
}
