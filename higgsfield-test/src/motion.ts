// 文件作用: 电影式滚动编排 - 时间码 23:00->7:00 母题, pin 场景, 视频逐帧 scrub, 逐行标题遮罩, 夜/晨主题区间
// 创建日期: 2026-07-08
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

// 分钟数(可跨午夜)格式化为 HH:MM
function toHHMM(totalMin: number): string {
	const m = ((Math.round(totalMin) % 1440) + 1440) % 1440
	const h = Math.floor(m / 60)
	const mm = m % 60
	return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}

// 导航滚动态
function initNav(): void {
	const nav = document.getElementById('nav')
	if (!nav) return
	const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40)
	window.addEventListener('scroll', onScroll, { passive: true })
	onScroll()
}

// 主题区间: 晨幕从 #manana 持续到 #escenas 结束(créditos 回到夜幕收束)
function initTheme(): void {
	const start = document.getElementById('manana')
	const end = document.getElementById('escenas')
	if (!start || !end) return
	ScrollTrigger.create({
		trigger: start,
		start: 'top 60%',
		endTrigger: end,
		end: 'bottom 40%',
		onToggle: (self) => {
			document.body.setAttribute('data-theme', self.isActive ? 'morning' : 'night')
		}
	})
}

// 视频视口播放管理(scrub 视频除外)
function initVideoPlayback(): void {
	const videos = document.querySelectorAll<HTMLVideoElement>('video:not(#video-fill)')
	const io = new IntersectionObserver(
		(entries) => {
			for (const e of entries) {
				const v = e.target as HTMLVideoElement
				if (e.isIntersecting) void v.play().catch(() => {})
				else v.pause()
			}
		},
		{ rootMargin: '15% 0px' }
	)
	videos.forEach((v) => io.observe(v))
}

// 常驻时间码: 分段映射滚动进度 -> 叙事时刻
function initTimecode(): void {
	const el = document.getElementById('reloj')
	const val = document.getElementById('reloj-val')
	if (!el || !val) return

	gsap.to(el, { opacity: 1, duration: 0.8, delay: 1.2, ease: 'power2.out' })

	const NIGHT_START = 23 * 60           // 23:00
	const CYCLE_START = 30 * 60 + 40      // 06:40 (+1 día)
	const PLATE = 31 * 60                 // 07:00
	const MORNING = 31 * 60 + 4           // 07:04

	const set = (min: number) => { val.textContent = toHHMM(min) }

	// 长夜快进: interludio pin 期间 23:00 -> 06:40
	ScrollTrigger.create({
		trigger: '#noche',
		start: 'top bottom',
		end: 'bottom top',
		scrub: 0.3,
		onUpdate: (self) => set(NIGHT_START + self.progress * (CYCLE_START - NIGHT_START))
	})
	// 冲煮: 06:40 -> 07:00
	ScrollTrigger.create({
		trigger: '#ciclo',
		start: 'top bottom',
		end: 'bottom top',
		scrub: 0.3,
		onUpdate: (self) => set(CYCLE_START + self.progress * (PLATE - CYCLE_START))
	})
	// 清晨保持 07:04
	ScrollTrigger.create({
		trigger: '#manana',
		start: 'top 70%',
		onEnter: () => set(MORNING),
		onLeaveBack: () => set(PLATE)
	})
	// 终幕循环回 23:00
	ScrollTrigger.create({
		trigger: '#comprar',
		start: 'top 60%',
		onEnter: () => set(NIGHT_START),
		onLeaveBack: () => set(MORNING)
	})
}

// 逐行标题遮罩: 封面立即播放, 场景标题进入视口时播放
function initLineReveals(): void {
	gsap.from('.cover__title .line span', {
		yPercent: 112,
		duration: 1.15,
		ease: 'power4.out',
		stagger: 0.1,
		delay: 0.2
	})
	gsap.utils.toArray<HTMLElement>('.line-reveal').forEach((h) => {
		gsap.from(h.querySelectorAll('.line span'), {
			yPercent: 112,
			duration: 1,
			ease: 'power4.out',
			stagger: 0.09,
			scrollTrigger: { trigger: h, start: 'top 82%' }
		})
	})
}

// 通用浮现(默认可见, 仅增强)
function initReveals(): void {
	gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
		gsap.from(el, {
			y: 26,
			opacity: 0,
			duration: 0.9,
			ease: 'power3.out',
			scrollTrigger: { trigger: el, start: 'top 88%' }
		})
	})
}

// 封面运镜: 加载时轻推近, 滚出时视差下沉
function initCover(): void {
	gsap.from('.cover__media .media', { scale: 1.08, duration: 2.2, ease: 'expo.out' })
	gsap.to('.cover__media', {
		yPercent: 14,
		ease: 'none',
		scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom top', scrub: true }
	})
}

// 出血媒体视差
function initParallax(): void {
	gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((frame) => {
		const media = frame.querySelector('.media')
		if (!media) return
		gsap.fromTo(
			media,
			{ yPercent: -8 },
			{
				yPercent: 8,
				ease: 'none',
				scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true }
			}
		)
	})
}

// 长夜 interludio: 桌面端 pin 住一屏, "12 h" 数字随进度充能
function initNightPass(): void {
	const mm = gsap.matchMedia()
	mm.add('(min-width: 900px)', () => {
		gsap.fromTo(
			'.night-pass__big strong',
			{ scale: 0.92, opacity: 0.55 },
			{
				scale: 1,
				opacity: 1,
				ease: 'none',
				scrollTrigger: { trigger: '#noche', start: 'top bottom', end: 'center center', scrub: 0.4 }
			}
		)
		ScrollTrigger.create({ trigger: '#noche .night-pass__inner', start: 'center center', end: '+=45%', pin: true, pinSpacing: true })
	})
}

// ESCENA 2: 桌面端 pin 舞台, 视频逐帧 scrub + 计数 4 -> 14
function initCycle(): void {
	const counter = document.getElementById('contador')
	const video = document.getElementById('video-fill') as HTMLVideoElement | null
	const stage = document.querySelector<HTMLElement>('.cycle__stage')
	if (!counter || !stage) return

	const mm = gsap.matchMedia()

	mm.add('(min-width: 900px)', () => {
		// 桌面: 暂停自动播放, 交给 scrub 逐帧运镜
		if (video) {
			video.removeAttribute('autoplay')
			video.removeAttribute('loop')
			video.pause()
		}
		const state = { n: 4 }
		const st = ScrollTrigger.create({
			trigger: '#ciclo',
			start: 'top top',
			end: '+=160%',
			pin: stage,
			scrub: 0.4,
			onUpdate: (self) => {
				state.n = 4 + self.progress * 10
				counter.textContent = String(Math.round(state.n))
				if (video && video.duration && isFinite(video.duration)) {
					video.currentTime = Math.min(self.progress * video.duration, video.duration - 0.05)
				}
			}
		})
		return () => st.kill()
	})

	mm.add('(max-width: 899.98px)', () => {
		// 移动: 视频自动循环, 计数随滚动 scrub(不 pin)
		const state = { n: 4 }
		const tw = gsap.to(state, {
			n: 14,
			ease: 'none',
			scrollTrigger: { trigger: '#ciclo', start: 'top 75%', end: 'bottom 55%', scrub: 0.4 },
			onUpdate: () => { counter.textContent = String(Math.round(state.n)) }
		})
		return () => tw.kill()
	})
}

// 终幕 Ken Burns: 背景缓慢推近
function initCta(): void {
	gsap.fromTo(
		'.cta__bg img',
		{ scale: 1 },
		{
			scale: 1.12,
			ease: 'none',
			scrollTrigger: { trigger: '#comprar', start: 'top bottom', end: 'bottom top', scrub: true }
		}
	)
}

// 完整动效初始化
export function initMotion(): void {
	const lenis = new Lenis({ lerp: 0.1 })
	lenis.on('scroll', ScrollTrigger.update)
	gsap.ticker.add((time) => lenis.raf(time * 1000))
	gsap.ticker.lagSmoothing(0)
	// 暴露实例: 供调试/自动化用 lenis.scrollTo(..., {immediate: true}) 同步内部状态
	;(window as unknown as { lenis: Lenis }).lenis = lenis

	initNav()
	initTheme()
	initVideoPlayback()
	initTimecode()
	initLineReveals()
	initReveals()
	initCover()
	initParallax()
	initNightPass()
	initCycle()
	initCta()
}

// 静态初始化: 无动画, 视频停在海报帧, 时间码隐藏, 主题按滚动位置即时切换
export function initStatic(): void {
	initNav()
	const reloj = document.getElementById('reloj')
	if (reloj) reloj.style.display = 'none'
	document.querySelectorAll<HTMLVideoElement>('video').forEach((v) => {
		v.removeAttribute('autoplay')
		v.pause()
	})
	const start = document.getElementById('manana')
	const end = document.getElementById('escenas')
	const update = () => {
		const inMorning =
			start && end &&
			start.getBoundingClientRect().top < window.innerHeight * 0.6 &&
			end.getBoundingClientRect().bottom > window.innerHeight * 0.4
		document.body.setAttribute('data-theme', inMorning ? 'morning' : 'night')
	}
	window.addEventListener('scroll', update, { passive: true })
	update()
}
