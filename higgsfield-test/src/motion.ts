// 文件作用: 滚动动效编排 - Lenis 平滑滚动, GSAP 入场/视差/计数, 夜->晨主题切换, 视频视口播放管理
// 创建日期: 2026-07-08
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

// 导航滚动态: 下滑后加底色
function initNav(): void {
	const nav = document.getElementById('nav')
	if (!nav) return
	const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40)
	window.addEventListener('scroll', onScroll, { passive: true })
	onScroll()
}

// 主题切换: 晨幕从 #manana 持续到 #opiniones, 用单个区间触发器避免宽视口下双触发器错位
function initTheme(): void {
	const morningStart = document.getElementById('manana')
	const morningEnd = document.getElementById('opiniones')
	if (!morningStart || !morningEnd) return
	ScrollTrigger.create({
		trigger: morningStart,
		start: 'top 60%',
		endTrigger: morningEnd,
		end: 'bottom 45%',
		onToggle: (self) => {
			document.body.setAttribute('data-theme', self.isActive ? 'morning' : 'night')
		}
	})
}

// 视频视口管理: 离开视口暂停, 进入播放(省电/省资源)
function initVideoPlayback(): void {
	const videos = document.querySelectorAll<HTMLVideoElement>('video')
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

// 入场编排: hero 标题逐行升起; 其余 data-reveal 元素轻微上移浮现(默认可见, 仅增强)
function initReveals(): void {
	const heroLines = document.querySelectorAll('.hero__title .line span')
	gsap.from(heroLines, {
		yPercent: 110,
		duration: 1.05,
		ease: 'power4.out',
		stagger: 0.09,
		delay: 0.15
	})
	gsap.from('.hero__window', {
		scale: 1.045,
		opacity: 0,
		duration: 1.3,
		ease: 'expo.out',
		delay: 0.35
	})

	gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
		gsap.from(el, {
			y: 26,
			opacity: 0,
			duration: 0.9,
			ease: 'power3.out',
			scrollTrigger: {
				trigger: el,
				start: 'top 88%',
				toggleActions: 'play none none none'
			}
		})
	})
}

// 画框视差: 滚动时框内媒体纵向微移, 制造层深
function initParallax(): void {
	gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((frame) => {
		const media = frame.querySelector('.media')
		if (!media) return
		gsap.fromTo(
			media,
			{ yPercent: -5 },
			{
				yPercent: 5,
				ease: 'none',
				scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true }
			}
		)
	})
}

// 计数器: 滚过 Acto II 时 4 -> 14 (scrub, 与真实注满片段并行)
function initCounter(): void {
	const counter = document.getElementById('contador')
	const section = document.getElementById('ciclo')
	if (!counter || !section) return
	const state = { n: 4 }
	gsap.to(state, {
		n: 14,
		ease: 'none',
		scrollTrigger: { trigger: section, start: 'top 70%', end: 'bottom 60%', scrub: 0.4 },
		onUpdate: () => {
			counter.textContent = String(Math.round(state.n))
		}
	})
}

// 完整动效初始化
export function initMotion(): void {
	// Lenis 平滑滚动与 ScrollTrigger 同步
	const lenis = new Lenis({ lerp: 0.11 })
	lenis.on('scroll', ScrollTrigger.update)
	gsap.ticker.add((time) => lenis.raf(time * 1000))
	gsap.ticker.lagSmoothing(0)

	initNav()
	initTheme()
	initVideoPlayback()
	initReveals()
	initParallax()
	initCounter()
}

// 静态初始化: 无动画, 视频停在海报帧, 主题按滚动位置即时切换
export function initStatic(): void {
	initNav()
	// 去掉自动播放, 显示海报帧
	document.querySelectorAll<HTMLVideoElement>('video').forEach((v) => {
		v.removeAttribute('autoplay')
		v.pause()
	})
	// 主题仍需跟随滚动切换(即时, 无动画)
	const morningStart = document.getElementById('manana')
	const morningEnd = document.getElementById('opiniones')
	const update = () => {
		const inMorning =
			morningStart && morningEnd &&
			morningStart.getBoundingClientRect().top < window.innerHeight * 0.6 &&
			morningEnd.getBoundingClientRect().bottom > window.innerHeight * 0.45
		document.body.setAttribute('data-theme', inMorning ? 'morning' : 'night')
	}
	window.addEventListener('scroll', update, { passive: true })
	update()
}
