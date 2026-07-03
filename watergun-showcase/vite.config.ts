/**
 * Vite 构建配置
 * 作用: 配置水枪展示页的本地开发服务器与生产构建
 * 创建日期: 2026-07-02
 */
import { defineConfig } from 'vite'

export default defineConfig({
	base: './',
	server: {
		open: true,
	},
})
