/*
 * 文件作用：应用入口 —— 挂载 React 根，注入全局样式。
 * 创建日期：2026-07-06
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
