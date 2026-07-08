# Design

## Concepto (v2 · "El amanecer programado")

	La página es una película corta y el scroll es el tiempo: un timecode fijo (esquina inferior izquierda) avanza de 23:00 a 7:00 mientras se recorre la página, y vuelve a 23:00 en el cierre ("Esta noche, prográmala."). Escenas con marcas horarias (23:00 La víspera / interludio nocturno pin con "12 h" gigante / 06:40 El ciclo con video scrubbed a pantalla completa y numeral 4→14 / 07:00 La placa / 07:04 La mañana). La ficha técnica se compone como créditos de cierre y las reseñas reales como críticas. Media a sangre completa con grade cinematográfico (viñeta + scrims), tipografía display hasta 21rem en numerales-objeto.

## Color (OKLCH)

	Estrategia: Committed. El grafito nocturno carga ~55% de la superficie; el ámbar de la placa calefactora (tomado de main-4) es el único acento.

| Token | Valor | Uso |
| --- | --- | --- |
| --night | oklch(0.17 0.012 260) | fondo Acto I/II, footer |
| --night-2 | oklch(0.22 0.014 260) | superficies elevadas sobre noche |
| --steel | oklch(0.87 0.006 250) | texto principal sobre noche |
| --steel-dim | oklch(0.72 0.008 250) | texto secundario sobre noche (≥4.5:1) |
| --ember | oklch(0.62 0.14 55) | acento único: CTA, subrayados, placa |
| --ember-deep | oklch(0.50 0.13 50) | acento sobre claro (≥4.5:1 en texto grande) |
| --morning | oklch(0.965 0.008 75) | fondo Acto III (off-white hacia el hue ámbar propio) |
| --morning-2 | oklch(0.925 0.012 75) | superficies sobre mañana |
| --ink | oklch(0.24 0.02 60) | texto sobre mañana |
| --ink-dim | oklch(0.42 0.02 60) | secundario sobre mañana |

## Tipografía

	Dos familias de fundiciones argentinas (voz LatAm genuina, no reflejo editorial):

	- Display: Bitter (slab serif, Huerta Tipográfica) 600/700. Robusta y doméstica, como la rotulación de un empaque de café bien hecho. clamp() máx 5.5rem, tracking -0.02em.
	- Cuerpo/UI: Archivo (grotesca, Omnibus-Type) 400/500/600. Números tabulares en specs vía font-variant-numeric.
	- Escala modular 1.333 (display) / 1.25 (cuerpo). text-wrap: balance en h1-h3.

## Layout

	- Contenedor máx 1200px para prosa; imágenes y video full-bleed.
	- Composición asimétrica: producto anclado a un lado, texto contrapesado; nada de grids de cards idénticas.
	- Secciones sticky para reencuadres progresivos de una misma foto (simulación de travelling).
	- Espaciado fluido clamp(4rem, 10vh, 9rem) entre actos; apretado dentro de grupos.

## Motion

	- GSAP + ScrollTrigger + Lenis (suavizado). Ease: power3.out / expo.out; nada elástico.
	- Hero: video oficial (vid-2, dolly real de estudio) en loop mudo.
	- Reencuadres sticky: scale/objectPosition sobre la MISMA imagen (main-7, main-8), ≤4° de perspectiva CSS.
	- Jarra 4→14: clip de vid-3 con scrub, o contador + clip-path como fallback.
	- prefers-reduced-motion y ?nomotion: todo visible sin animación, videos → poster.

## Componentes

	- CTA único: pastilla ámbar "Ver en Amazon" con flecha, hover eleva 2px + sombra cálida; versión fantasma para barra superior.
	- Tabla de specs: filas con regla 1px --night-2/20%, números tabulares, sin cards.
	- Cita de reseña: comillas grandes Bitter, texto Archivo, estrellas como SVG inline ámbar.
	- Barra superior: fija, transparente sobre hero, fondo --night al hacer scroll; logo tipográfico SANGKEE en Archivo 600 tracking amplio.

## Assets

	Única fuente: assets/amazon/ (extraídos del listado oficial). Galería 1600×1600, A+ 1464px, 3 videos 1080p oficiales. Derivados web en public/media/ (WebP 1200px + micro-clips H.264 2-4s).
