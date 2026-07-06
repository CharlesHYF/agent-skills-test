/**
 * 文件作用：Module 05 产品视频区 —— 主视频"幕布揭开"clipPath 入场、四角线框扩展绘制、
 *          多视频缩略图切换、静音/全屏控制；移动端封面图+点击播放降级；素材为 Amazon 页面视频本地转存
 * 创建日期：2026-07-07
 */
'use client'

import { useRef, useState } from 'react'
import { Volume2, VolumeX, Maximize, Play } from 'lucide-react'
import { gsap, useGSAP } from '@/lib/gsap'
import { motionEnabled, isCoarsePointer } from '@/lib/motion'
import SectionHeader from '@/components/ui/SectionHeader'
import { productData } from '@/lib/product-data'
import { cn } from '@/lib/utils'

/** 视频清单（main 为横版主视频，其余为竖版实拍短片） */
const VIDEO_LABELS = ['Official Overview', 'Typing Feel', 'RGB Show', 'Unboxing', 'Full Review']

export default function VideoShowcase() {
	const rootRef = useRef<HTMLElement>(null)
	const videoRef = useRef<HTMLVideoElement>(null)
	const [current, setCurrent] = useState(0)
	const [muted, setMuted] = useState(true)
	// 粗指针（移动端）默认不自动播放，显示封面+播放按钮
	const [needsTap, setNeedsTap] = useState(false)

	useGSAP(() => {
		if (typeof window !== 'undefined') setNeedsTap(isCoarsePointer())
		if (!motionEnabled()) return
		const tl = gsap.timeline({
			scrollTrigger: { trigger: rootRef.current, start: 'top 70%', toggleActions: 'play none none none' },
		})
		// 幕布揭开
		tl.fromTo(
			'[data-video-frame]',
			{ clipPath: 'inset(100% 0 0 0)' },
			{ clipPath: 'inset(0% 0 0 0)', duration: 0.9, ease: 'power3.inOut' },
		)
			// 四角装饰线框从中心向四角扩展
			.from('[data-corner]', { scale: 0, opacity: 0, duration: 0.4, stagger: 0.08 }, '-=0.3')
			// 旁侧说明文字依次亮起
			.from('[data-video-caption]', { opacity: 0, y: 16, stagger: 0.1, duration: 0.5 }, '-=0.2')
	}, { scope: rootRef })

	/** 切换视频源并保持播放状态 */
	const switchVideo = (i: number) => {
		setCurrent(i)
		requestAnimationFrame(() => {
			videoRef.current?.load()
			if (!needsTap) videoRef.current?.play().catch(() => undefined)
		})
	}

	const handleTapPlay = () => {
		setNeedsTap(false)
		requestAnimationFrame(() => videoRef.current?.play().catch(() => undefined))
	}

	return (
		<section ref={rootRef} className="relative py-24 md:py-32">
			<div className="mx-auto max-w-6xl px-5 md:px-8">
				<SectionHeader
					eyebrow="In Motion"
					title="See the Z11 in action"
					description="Footage from the official Amazon listing — typing feel, RGB modes and real-world use."
				/>

				<div data-video-frame className="relative overflow-hidden rounded-3xl bg-bg-graphite">
					{/* 四角装饰线框 */}
					{(['top-3 left-3 border-t-2 border-l-2', 'top-3 right-3 border-t-2 border-r-2', 'bottom-3 left-3 border-b-2 border-l-2', 'bottom-3 right-3 border-b-2 border-r-2'] as const).map((pos) => (
						<span key={pos} data-corner className={`pointer-events-none absolute z-20 h-8 w-8 border-accent-cyan/70 ${pos}`} />
					))}

					<video
						ref={videoRef}
						className="aspect-video w-full object-contain"
						poster="/assets/images/video-poster.jpg"
						autoPlay={!needsTap}
						muted={muted}
						loop
						playsInline
						preload={needsTap ? 'none' : 'metadata'}
						aria-label={`Product video: ${VIDEO_LABELS[current]}`}
					>
						<source src={productData.videos[current]} type="video/mp4" />
					</video>

					{/* 移动端点击播放遮罩 */}
					{needsTap && (
						<button
							onClick={handleTapPlay}
							className="absolute inset-0 z-20 flex items-center justify-center bg-bg-deep/40"
							aria-label="Play video"
						>
							<span className="glass-panel flex h-16 w-16 items-center justify-center rounded-full text-accent-cyan">
								<Play size={26} fill="currentColor" />
							</span>
						</button>
					)}

					{/* 控制按钮：静音切换 / 全屏 */}
					<div className="absolute bottom-4 right-4 z-20 flex gap-2">
						<button
							onClick={() => setMuted((m) => !m)}
							className="glass-panel flex h-10 w-10 items-center justify-center rounded-full text-text-primary transition-colors hover:text-accent-cyan"
							aria-label={muted ? 'Unmute video' : 'Mute video'}
						>
							{muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
						</button>
						<button
							onClick={() => videoRef.current?.requestFullscreen().catch(() => undefined)}
							className="glass-panel flex h-10 w-10 items-center justify-center rounded-full text-text-primary transition-colors hover:text-accent-cyan"
							aria-label="Play fullscreen"
						>
							<Maximize size={18} />
						</button>
					</div>
				</div>

				{/* 缩略切换列表 */}
				<div className="mt-6 flex flex-wrap justify-center gap-3">
					{productData.videos.map((_, i) => (
						<button
							key={i}
							data-video-caption
							onClick={() => switchVideo(i)}
							className={cn(
								'rounded-full px-4 py-2 font-mono text-xs uppercase tracking-wider transition-all',
								current === i
									? 'border border-accent-cyan bg-accent-cyan/10 text-accent-cyan shadow-glow-cyan'
									: 'glass-panel text-text-secondary hover:text-text-primary',
							)}
							aria-pressed={current === i}
						>
							{VIDEO_LABELS[i]}
						</button>
					))}
				</div>
			</div>
		</section>
	)
}
