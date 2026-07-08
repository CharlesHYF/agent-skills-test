/*
 * 文件作用：Vite 构建配置 —— 接入 React 与 Tailwind v4 插件。3D 场景通过 React.lazy
 *           动态导入，Vite 会自动把 three / R3F 拆成独立 chunk，控制首屏 JS 体积。
 * 创建日期：2026-07-06
 */

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
	plugins: [react(), tailwindcss()],
});
