/**
 * 分步字幕 scrollStory
 * 作用: 依据拆解进度(由滑块/按钮驱动, 与滚动无关)选取并更新分步字幕文案。
 * 创建日期: 2026-07-02
 */

export interface StoryStep {
	at: number
	step: string
	title: string
	desc: string
}

/**
 * 依据拆解进度选取分步字幕写入 DOM; 进度接近 0 时隐藏
 */
export function updateCaption(caption: HTMLElement, steps: StoryStep[], p: number): void {
	if (p <= 0.03) {
		caption.classList.remove('is-visible')
		return
	}
	let cur = steps[0]
	for (const s of steps) if (p >= s.at) cur = s
	caption.innerHTML =
		`<div class="caption__step">STEP ${cur.step}</div>` +
		`<div class="caption__title">${cur.title}</div>` +
		`<div class="caption__desc">${cur.desc}</div>`
	caption.classList.add('is-visible')
}
