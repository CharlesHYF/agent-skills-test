// 文件作用: Vite 构建配置, 固定端口 5178 供预览工具使用
// 创建日期: 2026-07-08
import { defineConfig } from 'vite'

export default defineConfig({
	server: {
		port: 5178,
		strictPort: true
	}
})
