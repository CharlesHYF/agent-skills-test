/*
 * 文件作用：页面装配 —— 按叙事顺序组合粘性导航与全部 section，挂载移动端粘性购买底栏。
 *           叙事流：震撼登场 → 差异化卖点 → 深度技术 → 信任背书 → 临门下单。
 * 创建日期：2026-07-06
 */

import { useEffect } from "react";
import { ScrollTrigger } from "./lib/gsap";
import { Navbar } from "./components/Navbar";
import { StickyBuyBar } from "./components/StickyBuyBar";
import { Hero } from "./sections/Hero";
import { SpanishLayout } from "./sections/SpanishLayout";
import { Connectivity } from "./sections/Connectivity";
import { Switches } from "./sections/Switches";
import { RGBShowcase } from "./sections/RGBShowcase";
import { SpecsWall } from "./sections/SpecsWall";
import { Customize } from "./sections/Customize";
import { Compatibility } from "./sections/Compatibility";
import { Reviews } from "./sections/Reviews";
import { FinalCTA } from "./sections/FinalCTA";

function App() {
	// 字体 / 图片加载完成后刷新 ScrollTrigger，校正因布局变化导致的触发点偏移
	useEffect(() => {
		const onLoad = () => ScrollTrigger.refresh();
		window.addEventListener("load", onLoad);
		if (document.fonts?.ready) {
			document.fonts.ready.then(() => ScrollTrigger.refresh());
		}
		return () => window.removeEventListener("load", onLoad);
	}, []);

	return (
		<>
			<Navbar />
			<main>
				<Hero />
				<SpanishLayout />
				<Connectivity />
				<Switches />
				<RGBShowcase />
				<SpecsWall />
				<Customize />
				<Compatibility />
				<Reviews />
				<FinalCTA />
			</main>
			<StickyBuyBar />
		</>
	);
}

export default App;
