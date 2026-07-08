/*
 * 文件作用：错误边界 —— 包裹易失败的子树（如 3D 场景），运行时抛错时渲染降级内容(fallback)，
 *           避免整页崩溃。用于 Hero 3D：3D 出错则回退静态主视觉。
 * 创建日期：2026-07-06
 */

import { Component, type ReactNode } from "react";

type Props = { children: ReactNode; fallback: ReactNode };
type State = { hasError: boolean };

export class ErrorBoundary extends Component<Props, State> {
	state: State = { hasError: false };

	static getDerivedStateFromError(): State {
		return { hasError: true };
	}

	componentDidCatch(error: unknown) {
		// 仅记录，不上报；降级已由 fallback 处理
		console.warn("[ErrorBoundary] 子树渲染失败，已降级：", error);
	}

	render() {
		return this.state.hasError ? this.props.fallback : this.props.children;
	}
}
