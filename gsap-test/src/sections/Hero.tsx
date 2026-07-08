/*
 * 文件作用：Hero 首屏 (S1) —— 3 秒内建立高级第一印象。左侧大标题 + 双 CTA + 评分角标，
 *           右侧为键盘主视觉（M5 会在此挂载 Three.js 3D 键盘，当前/降级时为高清实拍 + 光晕）。
 *           标题逐行上浮入场，向下滚动提示呼吸。
 * 创建日期：2026-07-06
 */

import { useRef, Suspense, lazy } from "react";
import { ArrowDown, Star } from "lucide-react";
import { gsap, useGSAP, EASE } from "../lib/gsap";
import { es } from "../i18n/es";
import { PRODUCT, IMAGES } from "../config/product";
import { CTAButton } from "../components/CTAButton";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { useIsMobile } from "../hooks/useMediaQuery";
import { detectWebGL } from "../lib/webgl";

// 3D 键盘懒加载（独立 chunk，不阻塞首屏）
const KeyboardHero3D = lazy(() => import("../three/KeyboardHero3D"));

// 静态主视觉：高清实拍 + 品牌光晕（降级 / 3D 加载中兜底）
function HeroPhoto() {
	return (
		<div className="relative flex items-center justify-center">
			<div className="absolute h-[70%] w-[85%] rounded-full bg-lime/20 blur-[90px]" />
			<div className="absolute h-[55%] w-[60%] translate-x-1/4 rounded-full bg-indigo/25 blur-[90px]" />
			<img
				src={IMAGES.hero}
				alt="Teclado mecánico TERPORT Z11 en vista 3/4 con retroiluminación RGB"
				className="relative w-full max-w-xl drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)]"
				width={1500}
				height={1198}
			/>
		</div>
	);
}

export function Hero() {
	const ref = useRef<HTMLDivElement>(null);
	const hintRef = useRef<HTMLAnchorElement>(null);
	const reduced = useReducedMotion();
	const isMobile = useIsMobile();
	// 移动端 / 无 WebGL / 减少动效 → 用静态主视觉；?force3d 供 QA 强制开启 3D
	const force3d = typeof window !== "undefined" && window.location.search.includes("force3d");
	const use3D = force3d || (!isMobile && !reduced && detectWebGL());

	useGSAP(
		() => {
			if (reduced || !ref.current) return;
			const tl = gsap.timeline({ delay: 0.15 });
			tl.from("[data-hero-line]", {
				yPercent: 120,
				opacity: 0,
				duration: 1,
				ease: EASE,
				stagger: 0.12,
			})
				.from(
					"[data-hero-fade]",
					{ y: 24, opacity: 0, duration: 0.8, ease: EASE, stagger: 0.1 },
					"-=0.5",
				)
				.from("[data-hero-visual]", { opacity: 0, scale: 0.94, duration: 1.1, ease: EASE }, "-=1");

			// 向下滚动提示：呼吸上下浮动（该元素在 scope 之外，用 ref 直接引用）
			if (hintRef.current) {
				gsap.to(hintRef.current, {
					y: 8,
					repeat: -1,
					yoyo: true,
					duration: 1.1,
					ease: "sine.inOut",
				});
			}
		},
		{ scope: ref, dependencies: [reduced] },
	);

	return (
		<section id="inicio" className="relative min-h-screen w-full overflow-hidden">
			<div
				ref={ref}
				className="mx-auto grid min-h-screen w-full max-w-7xl grid-cols-1 items-center gap-8 px-5 pt-24 pb-16 md:px-8 lg:grid-cols-[1.05fr_1fr] lg:pt-20"
			>
				{/* 左侧文案 */}
				<div className="relative z-10 text-center lg:text-left">
					<div data-hero-fade className="mb-5 inline-flex items-center gap-2 rounded-full glass px-3.5 py-1.5 text-xs text-ink-muted">
						<span className="kicker !text-[0.68rem]">{es.spanish.kicker}</span>
						<span className="h-3 w-px bg-line-strong" />
						<span>65% · Hot-swap · RGB</span>
					</div>

					<h1 className="display text-[clamp(2.6rem,6vw,5rem)]">
						<span className="block overflow-hidden">
							<span data-hero-line className="block">
								{es.hero.titleLead}
							</span>
						</span>
						<span className="block overflow-hidden">
							<span data-hero-line className="block text-gradient-brand">
								{es.hero.titleAccent}
							</span>
						</span>
					</h1>

					<p data-hero-fade className="mx-auto mt-6 max-w-lg text-base text-ink-muted lg:mx-0 lg:text-lg">
						{es.hero.subtitle}
					</p>

					<div data-hero-fade className="mt-9 flex flex-col items-center gap-3 sm:flex-row lg:items-start">
						<CTAButton variant="primary">{es.hero.ctaPrimary}</CTAButton>
						<CTAButton variant="ghost" anchor="#espanol">
							{es.hero.ctaSecondary}
						</CTAButton>
					</div>

					{/* 评分角标 */}
					<div data-hero-fade className="mt-8 flex items-center justify-center gap-3 text-sm text-ink-muted lg:justify-start">
						<span className="flex items-center gap-1 text-lime">
							{Array.from({ length: 5 }).map((_, i) => (
								<Star key={i} size={15} fill="currentColor" strokeWidth={0} />
							))}
						</span>
						<span>
							{PRODUCT.rating} · {PRODUCT.reviews} opiniones · Envío {PRODUCT.fulfillment}
						</span>
					</div>
				</div>

				{/* 右侧主视觉 */}
				<div data-hero-visual className="relative h-[42vh] min-h-[320px] lg:h-[70vh]">
					{use3D ? (
						<ErrorBoundary fallback={<HeroPhoto />}>
							<Suspense fallback={<HeroPhoto />}>
								<KeyboardHero3D />
							</Suspense>
						</ErrorBoundary>
					) : (
						<HeroPhoto />
					)}
				</div>
			</div>

			{/* 向下滚动提示 */}
			<a
				ref={hintRef}
				href="#espanol"
				aria-label="Descubre más"
				className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-ink-faint transition-colors hover:text-lime"
			>
				<ArrowDown size={24} />
			</a>
		</section>
	);
}
