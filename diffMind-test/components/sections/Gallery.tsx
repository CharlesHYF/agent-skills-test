/**
 * 文件作用：Module 07 图片画廊 —— CSS columns 瀑布流（masonry）展示 product.gallery 高清图，
 *           hover 放大 + overlay 描述；点击弹出全屏 Lightbox（左右切换 / ←→ 键 / ESC 关闭）。
 *           入场：奇偶列不同 yPercent 视差 + 各图 scale/opacity 交错入场。移动端 columns 降级。
 * 创建日期：2026-07-06
 */
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import SectionHeader from "@/components/ui/SectionHeader";
import { product } from "@/lib/product-data";

export default function Gallery() {
	const ref = useRef<HTMLElement>(null);
	const gridRef = useRef<HTMLDivElement>(null);
	const lightboxRef = useRef<HTMLDivElement>(null);

	// Lightbox 开关与当前索引（null 表示关闭）
	const [activeIndex, setActiveIndex] = useState<number | null>(null);
	const isOpen = activeIndex !== null;
	const total = product.gallery.length;

	useGSAP(
		() => {
			// 各图交错入场：scale 0.9 / opacity 0 → 1
			gsap.from("[data-gallery-item]", {
				scale: 0.9,
				opacity: 0,
				duration: 0.6,
				ease: "power2.out",
				stagger: 0.06,
				scrollTrigger: {
					trigger: gridRef.current,
					start: "top 85%",
				},
			});

			// 奇偶列不同 yPercent 视差（reduced-motion 时跳过）
			const reduce = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;
			if (!reduce) {
				const items = gsap.utils.toArray<HTMLElement>("[data-gallery-item]");
				items.forEach((el, i) => {
					gsap.to(el, {
						yPercent: i % 2 === 0 ? -10 : 10,
						ease: "none",
						scrollTrigger: {
							trigger: gridRef.current,
							start: "top bottom",
							end: "bottom top",
							scrub: 1,
						},
					});
				});
			}
		},
		{ scope: ref },
	);

	// Lightbox 打开/切换时的入场动效（事件驱动，用独立 useGSAP + 依赖）
	useGSAP(
		() => {
			if (!isOpen) return;
			gsap.fromTo(
				lightboxRef.current,
				{ opacity: 0 },
				{ opacity: 1, duration: 0.35, ease: "power2.out" },
			);
			gsap.fromTo(
				"[data-lightbox-img]",
				{ scale: 0.94, opacity: 0 },
				{ scale: 1, opacity: 1, duration: 0.4, ease: "power3.out" },
			);
		},
		{ scope: ref, dependencies: [activeIndex] },
	);

	/** 关闭 Lightbox */
	function close() {
		setActiveIndex(null);
	}

	/** 上一张（循环） */
	function prev() {
		setActiveIndex((i) => (i === null ? null : (i - 1 + total) % total));
	}

	/** 下一张（循环） */
	function next() {
		setActiveIndex((i) => (i === null ? null : (i + 1) % total));
	}

	// 键盘控制：←/→ 切换，ESC 关闭；打开时锁定 body 滚动
	useEffect(() => {
		if (!isOpen) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") close();
			else if (e.key === "ArrowLeft") prev();
			else if (e.key === "ArrowRight") next();
		};
		window.addEventListener("keydown", onKey);
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			window.removeEventListener("keydown", onKey);
			document.body.style.overflow = prevOverflow;
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isOpen, total]);

	return (
		<section ref={ref} id="gallery" className="relative bg-ink py-24 md:py-32">
			<div className="mx-auto max-w-7xl px-6">
				<SectionHeader
					eyebrow="GALLERY"
					title="See Every Angle"
					subtitle="Every detail, captured in full resolution — from anodized frame to per-key lighting."
					className="mb-14"
				/>

				{/* CSS columns 瀑布流 */}
				<div ref={gridRef} className="columns-1 gap-4 sm:columns-2 md:columns-3">
					{product.gallery.map((src, i) => (
						<button
							key={`${src}-${i}`}
							type="button"
							data-gallery-item
							onClick={() => setActiveIndex(i)}
							aria-label={`View gallery image ${i + 1}`}
							className="group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-panel border border-ink-600 bg-ink-800 will-change-transform"
						>
							<Image
								src={src}
								alt={`${product.brand} ${product.model} gallery ${i + 1}`}
								width={800}
								height={800}
								quality={100}
								sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
								className="h-auto w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
							/>
							{/* hover overlay 描述 */}
							<span className="pointer-events-none absolute inset-0 flex items-end bg-gradient-to-t from-ink-900/80 via-ink-900/10 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
								<span className="font-mono text-xs uppercase tracking-widest text-cyan">
									{product.model} · {String(i + 1).padStart(2, "0")}
								</span>
							</span>
						</button>
					))}
				</div>
			</div>

			{/* Lightbox 全屏查看 */}
			{isOpen && activeIndex !== null && (
				<div
					ref={lightboxRef}
					className="glass fixed inset-0 z-[100] flex items-center justify-center bg-ink-900/90 p-4"
					onClick={close}
					role="dialog"
					aria-modal="true"
					aria-label="Image lightbox"
				>
					{/* 关闭按钮 */}
					<button
						type="button"
						onClick={close}
						aria-label="Close"
						className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-ink-600 bg-ink-900/60 text-chalk transition-colors hover:border-cyan hover:text-cyan"
					>
						<X className="h-5 w-5" />
					</button>

					{/* 上一张 */}
					<button
						type="button"
						onClick={(e) => {
							e.stopPropagation();
							prev();
						}}
						aria-label="Previous image"
						className="absolute left-4 z-10 flex h-12 w-12 items-center justify-center rounded-full border border-ink-600 bg-ink-900/60 text-chalk transition-colors hover:border-cyan hover:text-cyan md:left-8"
					>
						<ChevronLeft className="h-6 w-6" />
					</button>

					{/* 下一张 */}
					<button
						type="button"
						onClick={(e) => {
							e.stopPropagation();
							next();
						}}
						aria-label="Next image"
						className="absolute right-4 z-10 flex h-12 w-12 items-center justify-center rounded-full border border-ink-600 bg-ink-900/60 text-chalk transition-colors hover:border-cyan hover:text-cyan md:right-8"
					>
						<ChevronRight className="h-6 w-6" />
					</button>

					{/* 主图（阻止冒泡，点击图片本身不关闭） */}
					<div
						data-lightbox-img
						className="relative h-[80vh] w-full max-w-5xl"
						onClick={(e) => e.stopPropagation()}
					>
						<Image
							src={product.gallery[activeIndex]}
							alt={`${product.brand} ${product.model} gallery ${activeIndex + 1}`}
							fill
							quality={100}
							sizes="90vw"
							priority
							className="object-contain"
						/>
					</div>

					{/* 计数指示 */}
					<span className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 font-mono text-xs uppercase tracking-widest text-muted">
						{String(activeIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
					</span>
				</div>
			)}
		</section>
	);
}
