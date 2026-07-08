/*
 * 文件作用：西语（墨西哥/LATAM）文案库 —— 网站所有可见文案集中于此，含正确重音与 Ñ。
 *           取自 PRD §13，并按真实 listing 略作校准。
 * 创建日期：2026-07-06
 */

export const es = {
	nav: {
		items: [
			{ id: "inicio", label: "Inicio" },
			{ id: "espanol", label: "Español" },
			{ id: "conexion", label: "Conexión" },
			{ id: "switches", label: "Switches" },
			{ id: "rgb", label: "RGB" },
			{ id: "specs", label: "Specs" },
			{ id: "opiniones", label: "Opiniones" },
		],
		comprar: "Comprar ahora",
	},
	hero: {
		titleLead: "El teclado mecánico que",
		titleAccent: "sí habla español",
		subtitle:
			"65% · 69 teclas con Ñ y acentos · Switch rojo hot-swap · Triple conexión inalámbrica · RGB",
		ctaPrimary: "Comprar en Amazon",
		ctaSecondary: "Descubre más",
		badge: "4.6 ★ · 341 opiniones · Envío FBA",
	},
	spanish: {
		kicker: "Diseño LATAM",
		title: "Por fin, una Ñ donde debe estar",
		body: "La mayoría de los teclados mecánicos vienen en inglés. El TERPORT Z11 trae la distribución completa en español latino: la letra Ñ, los acentos y los signos correctos. Escribe como hablas, sin atajos raros.",
		chips: ["Tecla Ñ dedicada", "Acentos á é í ó ú", "Distribución 69 teclas LATAM"],
		accents: ["á", "é", "í", "ó", "ú", "ü", "¿", "¡"],
	},
	connectivity: {
		kicker: "Conectividad",
		title: "Tres modos. Cero cables si quieres.",
		modes: [
			{
				name: "Bluetooth 5.0",
				short: "BT",
				desc: "Conecta laptop, tablet o celular. Cambia entre dispositivos con un atajo Fn.",
			},
			{
				name: "2.4 GHz",
				short: "2.4G",
				desc: "Receptor USB inalámbrico sin lag. Ideal para gaming competitivo.",
			},
			{
				name: "USB-C",
				short: "USB-C",
				desc: "Cable desmontable para modo alámbrico y carga simultánea.",
			},
		],
		note: "Batería de 1600 mAh · hasta 70 horas sin luces RGB",
	},
	switches: {
		kicker: "Switches rojos · Hot-swap",
		title: "Suaves, silenciosos y 100% tuyos",
		body: "Switches rojos lineales: pulsación suave y rápida, perfectos para escribir y para jugar. ¿Quieres otro tacto? Cámbialos en caliente, sin soldar, en segundos.",
		bullets: ["Lineal y silencioso", "Hot-swap sin soldadura", "Anti-ghosting en todas las teclas"],
		specs: [
			{ value: "45", unit: "g", label: "Fuerza de actuación" },
			{ value: "2.4", unit: "mm", label: "Distancia de actuación" },
			{ value: "4.4", unit: "mm", label: "Distancia de viaje" },
		],
	},
	rgb: {
		kicker: "Iluminación RGB",
		title: "20 modos. 6 niveles. Un show en tu escritorio.",
		body: "Personaliza la iluminación a tu estilo: olas, respiración, arcoíris y más. Ajusta el brillo en 6 niveles o apágala para ahorrar batería.",
		hint: "Prueba los efectos",
		effects: [
			{ id: "wave", label: "Olas" },
			{ id: "breathe", label: "Respiración" },
			{ id: "rainbow", label: "Arcoíris" },
			{ id: "ripple", label: "Ondas" },
			{ id: "solid", label: "Fijo" },
		],
	},
	specs: {
		kicker: "Especificaciones",
		title: "Todo lo que necesitas saber",
		items: [
			{ value: 69, suffix: "", label: "Teclas · Layout 65% español" },
			{ value: 3, suffix: "", label: "Modos · BT / 2.4G / USB-C" },
			{ value: 20, suffix: "", label: "Modos RGB · 6 niveles de brillo" },
			{ value: 1600, suffix: " mAh", label: "Batería · hasta 70 h sin luces" },
			{ value: 100, suffix: "%", label: "Anti-ghosting en todas las teclas" },
			{ value: 900, suffix: " g", label: "31 × 10 × 3.2 cm" },
		],
	},
	customize: {
		kicker: "Personaliza",
		title: "Cambia el look en segundos",
		body: "Incluye un juego extra de keycaps en colores invertidos (azul/negro) para que tu setup se vea justo como tú quieres.",
		variants: [
			{ id: "default", label: "Negro / Azul" },
			{ id: "inverted", label: "Invertido" },
		],
	},
	compatibility: {
		kicker: "Compatibilidad",
		title: "Funciona con todo lo que ya tienes",
		body: "Compatible con Windows 11/10/8/7, funciones básicas en macOS y consolas PS5/PS4. Doble almohadilla interna que amortigua vibraciones y reduce el ruido.",
		devices: ["Windows", "macOS", "PS5", "PS4", "Laptop", "Tablet"],
		battery: { label: "Batería 1600 mAh", value: 70, unit: "h", note: "sin luces RGB" },
	},
	reviews: {
		kicker: "Opiniones",
		title: "Lo que dicen quienes ya lo tienen",
		rating: "4.6",
		ratingLabel: "341 opiniones",
		tags: [
			"Buena calidad",
			"Excelente relación calidad-precio",
			"Teclas suaves y cómodas",
			"Materiales premium",
			"RGB atractivo",
			"Buen diseño",
		],
	},
	finalCta: {
		kicker: "Comprar",
		title: "Tu próximo teclado te está esperando",
		cta: "Comprar en Amazon",
		trust: "Vendido por TERPORT México (FBA) · 4.6★ · Envío rápido",
		faq: [
			{
				q: "¿Tiene la letra Ñ?",
				a: "Sí, distribución completa en español latino con Ñ y acentos.",
			},
			{
				q: "¿Puedo usarlo sin cable?",
				a: "Sí: Bluetooth y receptor 2.4G. También modo USB-C alámbrico.",
			},
			{
				q: "¿Los switches se pueden cambiar?",
				a: "Sí, es hot-swap: cambia los switches sin soldar.",
			},
			{
				q: "¿Funciona en PS5?",
				a: "Sí, compatible con PS5 y PS4, además de PC, laptop, tablet y Mac (funciones básicas).",
			},
			{
				q: "¿Cuánto dura la batería?",
				a: "Batería de 1600 mAh, hasta 70 horas con las luces RGB apagadas.",
			},
		],
	},
	footer: "TERPORT México · © 2026 · Este sitio dirige la compra a Amazon.",
	stickyBuy: "Comprar",
} as const;
