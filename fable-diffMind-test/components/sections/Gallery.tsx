/**
 * 文件作用：Module 07 图片画廊 —— 三列瀑布流（列级视差错落），图片原始分辨率直出，
 *          hover 放大+描述遮罩，点击 Lightbox 全屏查看（左右/键盘/ESC 导航）
 * 创建日期：2026-07-07
 */
'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { gsap, useGSAP } from '@/lib/gsap'
import { motionEnabled } from '@/lib/motion'
import SectionHeader from '@/components/ui/SectionHeader'
import { productData } from '@/lib/product-data'

/** 画廊图源：全部主图 + A+ 宽幅细节图（原始分辨率） */
const GALLERY_IMAGES = [
	...productData.heroImages,
	'/assets/images/aplus/aplus-06.jpg',
	'/assets/images/aplus/aplus-07.jpg',
	'/assets/images/aplus/aplus-08.jpg',
	'/assets/images/aplus/aplus-09.jpg',
	'/assets/images/aplus/aplus-10.jpg',
	'/assets/images/aplus/aplus-11.jpg',
]

const CAPTIONS = [
	'Z11 full view — black/blue Spanish layout',
	'3 connection modes — USB-C · 2.4G · Bluetooth',
	'69-key Spanish layout + matching keycap set',
	'Rainbow LED backlight — 20 modes, 6 levels',
	'Durable hot-swap red switches — 45 g / 2.4 mm',
	'Dual silent-cotton construction',
	'Connects up to 3 devices — 1600 mAh battery',
	'Neon double-shot keycaps',
	'Ergonomic 8° angle with foldable feet',
	'Z-11 with its replaceable keycap set',
	'3 modes in one — BT · 2.4GHz · Type-C',
	'Silencing foam — 90% hollow sound removed',
	'Outemu red switches — 50M keystrokes',
	'65% compact — more desk space',
	'Double-shot ABS keycap detail',
]

export default function Gallery() {
	const rootRef = useRef<HTMLElement>(null)
	const [lightbox, setLightbox] = useState<number | null>(null)

	// 三列分配（index % 3）
	const columns: number[][] = [[], [], []]
	GALLERY_IMAGES.forEach((_, i) => columns[i % 3].push(i))

	useGSAP(() => {
		if (!motionEnabled()) return
		// 列级视差：奇数列下移、偶数列上移，滚动 scrub 抵消
		gsap.utils.toArray<HTMLElement>('[data-gallery-col]').forEach((col, i) => {
			gsap.fromTo(
				col,
				{ yPercent: i % 2 === 0 ? 6 : -6 },
				{
					yPercent: i % 2 === 0 ? -6 : 6,
					ease: 'none',
					scrollTrigger: { trigger: rootRef.current, start: 'top bottom', end: 'bottom top', scrub: 1.2 },
				},
			)
		})
		// 图片交错缩放入场
		gsap.from('[data-gallery-item]', {
			scale: 0.9,
			opacity: 0,
			duration: 0.6,
			stagger: 0.07,
			scrollTrigger: { trigger: rootRef.current, start: 'top 75%', toggleActions: 'play none none reverse' },
		})
	}, { scope: rootRef })

	/** Lightbox 键盘导航 */
	const navigate = useCallback(
		(dir: 1 | -1) => {
			setLightbox((cur) => (cur === null ? null : (cur + dir + GALLERY_IMAGES.length) % GALLERY_IMAGES.length))
		},
		[],
	)

	useEffect(() => {
		if (lightbox === null) return
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setLightbox(null)
			if (e.key === 'ArrowRight') navigate(1)
			if (e.key === 'ArrowLeft') navigate(-1)
		}
		window.addEventListener('keydown', onKey)
		return () => window.removeEventListener('keydown', onKey)
	}, [lightbox, navigate])

	return (
		<section ref={rootRef} id="gallery" className="relative py-24 md:py-32">
			<div className="mx-auto max-w-7xl px-5 md:px-8">
				<SectionHeader
					eyebrow="Gallery"
					title="Every angle, original resolution"
					description="All imagery pulled straight from the Amazon listing at its highest available resolution."
				/>
				<div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5">
					{columns.map((col, ci) => (
						<div key={ci} data-gallery-col className="flex flex-col gap-4 md:gap-5">
							{col.map((idx) => (
								<button
									key={idx}
									data-gallery-item
									onClick={() => setLightbox(idx)}
									className="group relative overflow-hidden rounded-2xl"
									aria-label={`View image: ${CAPTIONS[idx] ?? 'product detail'}`}
								>
									{/* eslint-disable-next-line @next/next/no-img-element -- 原始分辨率直出 */}
									<img
										src={GALLERY_IMAGES[idx]}
										alt={CAPTIONS[idx] ?? 'TERPORT Z11 product detail'}
										loading="lazy"
										className="w-full transition-transform duration-500 group-hover:scale-[1.03]"
									/>
									<span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-bg-deep/90 to-transparent p-4 text-left font-mono text-xs text-text-primary transition-transform duration-300 group-hover:translate-y-0">
										{CAPTIONS[idx]}
									</span>
								</button>
							))}
						</div>
					))}
				</div>
			</div>

			{/* Lightbox 全屏查看 */}
			{lightbox !== null && (
				<div
					className="fixed inset-0 z-[80] flex items-center justify-center bg-bg-deep/95 p-4 backdrop-blur-sm"
					role="dialog"
					aria-modal="true"
					aria-label="Image lightbox"
					onClick={() => setLightbox(null)}
				>
					{/* eslint-disable-next-line @next/next/no-img-element -- 原始分辨率直出 */}
					<img
						src={GALLERY_IMAGES[lightbox]}
						alt={CAPTIONS[lightbox] ?? 'TERPORT Z11 product detail'}
						className="max-h-[86vh] max-w-full rounded-xl object-contain"
						onClick={(e) => e.stopPropagation()}
					/>
					<button
						onClick={() => setLightbox(null)}
						className="glass-panel absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full text-text-primary hover:text-accent-cyan"
						aria-label="Close lightbox"
					>
						<X size={20} />
					</button>
					<button
						onClick={(e) => { e.stopPropagation(); navigate(-1) }}
						className="glass-panel absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-text-primary hover:text-accent-cyan"
						aria-label="Previous image"
					>
						<ChevronLeft size={20} />
					</button>
					<button
						onClick={(e) => { e.stopPropagation(); navigate(1) }}
						className="glass-panel absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-text-primary hover:text-accent-cyan"
						aria-label="Next image"
					>
						<ChevronRight size={20} />
					</button>
					<span className="absolute bottom-6 font-mono text-xs text-text-secondary">
						{lightbox + 1} / {GALLERY_IMAGES.length} · {CAPTIONS[lightbox]}
					</span>
				</div>
			)}
		</section>
	)
}
