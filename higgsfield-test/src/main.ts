// 文件作用: 站点入口 - 字体/样式加载, 动效初始化(可被 ?nomotion 或系统减动效偏好关闭)
// 创建日期: 2026-07-08
import '@fontsource-variable/bitter'
import '@fontsource-variable/archivo'
import './styles/main.css'
import { initMotion, initStatic } from './motion'

// 动效开关: URL 带 ?nomotion 或系统开启减动效时, 全部退化为静态呈现
const noMotion =
	new URLSearchParams(location.search).has('nomotion') ||
	window.matchMedia('(prefers-reduced-motion: reduce)').matches

if (noMotion) {
	initStatic()
} else {
	initMotion()
}
