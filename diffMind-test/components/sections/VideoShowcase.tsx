/**
 * 文件作用：Module 05 产品视频区 —— 全宽 HLS 视频展示。Amazon 仅提供 .m3u8 流，
 *           用 hls.js 播放（Safari 走原生），autoPlay/muted/loop。CDN 若 CORS 拦截
 *           或播放失败，无缝回退为 videoFallbackImages 高清图 GSAP 交叉淡入轮播，绝不留空白。
 *           入场用 clipPath 幕布揭开动效；提供静音/播放控制。移动端保留封面点击播放。
 * 创建日期：2026-07-06
 */
"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Hls from "hls.js";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import SectionHeader from "@/components/ui/SectionHeader";
import { product } from "@/lib/product-data";

export default function VideoShowcase() {
	const ref = useRef<HTMLElement>(null);
	const stageRef = useRef<HTMLDivElement>(null);
	const videoRef = useRef<HTMLVideoElement>(null);
	const hlsRef = useRef<Hls | null>(null);
	const fallbackTweenRef = useRef<gsap.core.Timeline | null>(null);

	// fallback：是否已切换到图片轮播（CORS/播放失败或移动端不自动播放时）
	const [useFallback, setUseFallback] = useState(false);
	// 播放/静音控制状态（仅视频模式有效）
	const [isPlaying, setIsPlaying] = useState(true);
	const [isMuted, setIsMuted] = useState(true);
	// 回退轮播当前索引
	const [fallbackIndex, setFallbackIndex] = useState(0);

	const videoSrc = product.videos[0];

	useGSAP(
		(_ctx, contextSafe) => {
			// 幕布揭开：容器 clipPath 从下方收拢到全显
			gsap.fromTo(
				stageRef.current,
				{ clipPath: "inset(100% 0 0 0)" },
				{
					clipPath: "inset(0% 0 0 0)",
					duration: 1.2,
					ease: "power3.inOut",
					scrollTrigger: {
						trigger: stageRef.current,
						start: "top 80%",
					},
				},
			);

			// 四角装饰线框从中心扩展
			gsap.from("[data-corner]", {
				scale: 0,
				opacity: 0,
				duration: 0.6,
				ease: "power2.out",
				stagger: 0.08,
				scrollTrigger: {
					trigger: stageRef.current,
					start: "top 70%",
				},
			});

			const video = videoRef.current;
			if (!video) return;

			// 切换到图片回退轮播：GSAP 交叉淡入循环
			const switchToFallback = contextSafe?.(() => {
				setUseFallback(true);
			});

			// 回退触发器（HLS 致命错误 / video 播放错误）统一入口
			const onFail = () => {
				if (switchToFallback) switchToFallback();
			};

			// 移动端不自动播放：直接展示封面 + 点击播放（此处仍尝试挂载，失败则回退）
			if (Hls.isSupported()) {
				// 非 Safari：用 hls.js 拉流
				const hls = new Hls({ enableWorker: true });
				hlsRef.current = hls;
				hls.on(Hls.Events.ERROR, (_evt, data) => {
					// 仅致命错误才回退，避免瞬时网络抖动误伤
					if (data.fatal) onFail();
				});
				hls.loadSource(videoSrc);
				hls.attachMedia(video);
			} else if (video.canPlayType("application/vnd.apple.mpegurl")) {
				// Safari / iOS 原生支持 HLS
				video.src = videoSrc;
			} else {
				// 既不支持 hls.js 也不原生支持 → 直接回退
				onFail();
				return;
			}

			// video 自身错误（含 CORS 导致的 media 解码失败）→ 回退
			video.addEventListener("error", onFail);

			return () => {
				video.removeEventListener("error", onFail);
			};
		},
		{ scope: ref },
	);

	// 回退图片轮播：交叉淡入循环（仅在进入 fallback 模式后运行）
	useGSAP(
		() => {
			if (!useFallback) return;
			const reduce = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;
			if (reduce) return;

			const total = product.videoFallbackImages.length;
			const tl = gsap.timeline({ repeat: -1 });
			// 每 3.5s 推进一张，纯状态驱动淡入（CSS 过渡负责视觉淡入）
			for (let i = 0; i < total; i++) {
				tl.call(() => setFallbackIndex((i + 1) % total), [], `+=3.5`);
			}
			fallbackTweenRef.current = tl;

			return () => {
				tl.kill();
				fallbackTweenRef.current = null;
			};
		},
		{ scope: ref, dependencies: [useFallback] },
	);

	// unmount 时销毁 hls 实例，释放解码资源
	useGSAP(() => {
		return () => {
			hlsRef.current?.destroy();
			hlsRef.current = null;
		};
	}, []);

	/** 切换播放/暂停 */
	function togglePlay() {
		const video = videoRef.current;
		if (!video) return;
		if (video.paused) {
			video.play().catch(() => setUseFallback(true));
			setIsPlaying(true);
		} else {
			video.pause();
			setIsPlaying(false);
		}
	}

	/** 切换静音 */
	function toggleMute() {
		const video = videoRef.current;
		if (!video) return;
		video.muted = !video.muted;
		setIsMuted(video.muted);
	}

	return (
		<section
			ref={ref}
			id="video"
			className="relative overflow-hidden bg-ink-800 py-24 md:py-32"
		>
			<div className="pointer-events-none absolute inset-0 -z-10 bg-grid-scan bg-grid opacity-[0.25]" />

			<div className="mx-auto max-w-7xl px-6">
				<SectionHeader
					eyebrow="IN MOTION"
					title="See It Perform"
					subtitle="Watch the Z11 come alive — hot-swap switches, RGB waves, and wireless response captured in full motion."
					className="mb-14"
				/>

				{/* 全宽视频舞台 */}
				<div
					ref={stageRef}
					className="relative aspect-video w-full overflow-hidden rounded-panel border border-ink-600 bg-ink-900 will-change-[clip-path]"
				>
					{/* 四角装饰线框 */}
					<span
						data-corner
						className="pointer-events-none absolute left-4 top-4 z-20 h-8 w-8 border-l-2 border-t-2 border-cyan/70"
					/>
					<span
						data-corner
						className="pointer-events-none absolute right-4 top-4 z-20 h-8 w-8 border-r-2 border-t-2 border-cyan/70"
					/>
					<span
						data-corner
						className="pointer-events-none absolute bottom-4 left-4 z-20 h-8 w-8 border-b-2 border-l-2 border-cyan/70"
					/>
					<span
						data-corner
						className="pointer-events-none absolute bottom-4 right-4 z-20 h-8 w-8 border-b-2 border-r-2 border-cyan/70"
					/>

					{/* 视频（未回退时展示） */}
					{!useFallback && (
						<video
							ref={videoRef}
							poster={product.videoPoster}
							autoPlay
							muted
							loop
							playsInline
							className="h-full w-full object-cover"
						/>
					)}

					{/* 回退图片轮播（CORS/播放失败）：交叉淡入 */}
					{useFallback && (
						<div className="absolute inset-0">
							{product.videoFallbackImages.map((src, i) => (
								<Image
									key={src}
									src={src}
									alt={`${product.brand} ${product.model} showcase ${i + 1}`}
									fill
									quality={100}
									sizes="100vw"
									priority={i === 0}
									className="object-cover transition-opacity duration-1000 ease-in-out"
									style={{ opacity: i === fallbackIndex ? 1 : 0 }}
								/>
							))}
							{/* 回退状态说明角标 */}
							<span className="absolute right-4 bottom-16 z-20 rounded-full border border-ink-600 bg-ink-900/70 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-muted backdrop-blur">
								Gallery Mode
							</span>
						</div>
					)}

					{/* 底部渐隐遮罩，增强层次 */}
					<div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-t from-ink-900/80 to-transparent" />

					{/* 播放控制（仅视频模式） */}
					{!useFallback && (
						<div className="absolute bottom-5 left-5 z-20 flex items-center gap-3">
							<button
								type="button"
								onClick={togglePlay}
								aria-label={isPlaying ? "Pause video" : "Play video"}
								className="flex h-11 w-11 items-center justify-center rounded-full border border-ink-600 bg-ink-900/60 text-chalk backdrop-blur transition-colors hover:border-cyan hover:text-cyan"
							>
								{isPlaying ? (
									<Pause className="h-5 w-5" />
								) : (
									<Play className="h-5 w-5" />
								)}
							</button>
							<button
								type="button"
								onClick={toggleMute}
								aria-label={isMuted ? "Unmute video" : "Mute video"}
								className="flex h-11 w-11 items-center justify-center rounded-full border border-ink-600 bg-ink-900/60 text-chalk backdrop-blur transition-colors hover:border-cyan hover:text-cyan"
							>
								{isMuted ? (
									<VolumeX className="h-5 w-5" />
								) : (
									<Volume2 className="h-5 w-5" />
								)}
							</button>
						</div>
					)}
				</div>
			</div>
		</section>
	);
}
