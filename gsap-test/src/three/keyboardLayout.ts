/*
 * 文件作用：程序化 3D 键盘布局生成 —— 近似 65%(69 键) 排布，输出每颗键帽的位置、宽度与配色，
 *           供 InstancedMesh 渲染。配色锚定实机：Esc/空格 = lime，部分修饰键 = indigo，其余 = dark。
 * 创建日期：2026-07-06
 */

export type KeyColor = "dark" | "indigo" | "lime";

export type KeyDef = {
	x: number; // 键中心 X（单位：键距）
	z: number; // 键中心 Z（行）
	w: number; // 宽度（键距）
	color: KeyColor;
};

// 每行用 [宽度, 配色] 描述；宽度 1 = 标准键
type Cell = [number, KeyColor];

const ROWS: Cell[][] = [
	// 数字行：Esc(lime) + 13 + 一个功能键
	[
		[1, "lime"],
		...Array.from({ length: 13 }, () => [1, "dark"] as Cell),
		[1, "indigo"],
	],
	// Tab 行
	[
		[1.5, "indigo"],
		...Array.from({ length: 12 }, () => [1, "dark"] as Cell),
		[1.5, "dark"],
		[1, "indigo"],
	],
	// Caps 行
	[
		[1.75, "indigo"],
		...Array.from({ length: 11 }, () => [1, "dark"] as Cell),
		[2.25, "dark"],
		[1, "indigo"],
	],
	// Shift 行
	[
		[2.25, "indigo"],
		...Array.from({ length: 10 }, () => [1, "dark"] as Cell),
		[1.75, "dark"],
		[1, "dark"],
		[1, "indigo"],
	],
	// 底行：Ctrl Win Alt [Space=lime] Alt Fn + 方向
	[
		[1.25, "indigo"],
		[1.25, "indigo"],
		[1.25, "indigo"],
		[6.25, "lime"],
		[1, "indigo"],
		[1, "indigo"],
		[1, "dark"],
		[1, "dark"],
		[1, "dark"],
	],
];

// 生成键位数组，居中于原点
export function buildKeyboard(): { keys: KeyDef[]; width: number; depth: number } {
	const gap = 0.08;
	const unit = 1; // 键距
	const rowDepth = 1 + gap;
	const keys: KeyDef[] = [];

	// 计算最大行宽用于整体居中
	let maxRowWidth = 0;
	const rowWidths = ROWS.map((row) => {
		const w = row.reduce((sum, [cw]) => sum + cw * unit + gap, -gap);
		maxRowWidth = Math.max(maxRowWidth, w);
		return w;
	});

	ROWS.forEach((row, ri) => {
		let cursor = -rowWidths[ri] / 2; // 每行水平居中
		const z = (ri - (ROWS.length - 1) / 2) * rowDepth;
		row.forEach(([cw, color]) => {
			const w = cw * unit;
			keys.push({ x: cursor + w / 2, z, w, color });
			cursor += w + gap;
		});
	});

	return { keys, width: maxRowWidth, depth: ROWS.length * rowDepth };
}
