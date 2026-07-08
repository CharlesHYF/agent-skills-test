/*
 * 文件作用：真实用户评价数据 —— 取自 Amazon MX listing 公开评价（2026-07-06 抓取），
 *           不杜撰真人姓名/头像，仅展示公开评价标题与正文、星级、日期。
 * 创建日期：2026-07-06
 */

export type Review = {
	title: string;
	body: string;
	stars: number;
	date: string; // YYYY-MM
	source: "Amazon";
};

export const REVIEWS: Review[] = [
	{
		title: "Vale la pena",
		body: "Excelente teclado. Se siente muy bien y los materiales son de calidad.",
		stars: 5,
		date: "2025-08",
		source: "Amazon",
	},
	{
		title: "Lo amo jiji",
		body: "La sensación es excelente, los materiales son de calidad. Para iniciar con un teclado con buena estética y rendimiento, 100% recomendable, vale la pena la inversión.",
		stars: 5,
		date: "2025-07",
		source: "Amazon",
	},
	{
		title: "Bueno pero podría ser mejor",
		body: "Al principio no me convencía, pero con los meses le agarré cariño. La compañía incluye switches de repuesto y la herramienta, así que cambiarlos es muy fácil. Buen teclado para trabajar y jugar.",
		stars: 4,
		date: "2025-10",
		source: "Amazon",
	},
];
