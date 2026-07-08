# Plan del Sitio — SANGKEE DPS1-Pro (basado solo en hechos verificados)

## 1. Posicionamiento (ES)

> **"El café de toda la casa, listo cuando despiertas."**
>
> La SANGKEE DPS1-Pro prepara hasta 14 tazas en un solo ciclo, las mantiene calientes hasta 4 horas y se programa la noche anterior. Café de goteo sin fricción, para familias y oficinas que beben café de verdad.

Ángulo comercial: capacidad + autonomía (programación & conservación) + cero consumibles (filtro permanente). Tono: doméstico premium, cálido, directo. Sin lujo impostado — es una cafetera de goteo honesta de $1,275 MXN.

## 2. Estructura de la página (una sola página, scroll cinematográfico)

| # | Sección (etiqueta ES) | Contenido verificado | Fuente visual |
| --- | --- | --- | --- |
| 0 | **Barra superior** | SANGKEE · DPS1-Pro · CTA "Comprar en Amazon" | logo tipográfico (texto) |
| 1 | **Hero — "Despierta con café hecho"** | título, marca, 14 tazas / 2.1 L | main-1 recortado sobre fondo editorial + still del vid-2 |
| 2 | **Presentación — "Una silueta honesta"** | acero inoxidable + vidrio + negro | main-6 / still vid-2 (frontal limpia) con parallax por capas |
| 3 | **Detalles y acabados** (scroll-driven, sticky) | panel LCD, jarra graduada, filtro de malla, indicador de nivel | crops 1600px de main-3, main-7, main-8 + clip corto de vid-2 |
| 4 | **Funciones clave** (secuencia pin + steps) | PROG 12 h · CARAFE TEMP 3 niveles 70–80 °C · BOLD · 1-4 tazas · CLEAN · antigoteo 30 s | main-3, main-4, main-5, aplus-2 |
| 5 | **Capacidad — "14 tazas, una sola ronda"** | 2.1 L, familias/oficinas | main-6, aplus-5, escenas hogar/oficina (aplus-10/11) |
| 6 | **Filtro permanente** | reutilizable, ciclo CLEAN | aplus-6 + main-1 (filtro aislado) |
| 7 | **Especificaciones verificadas** | tabla: 1050 W, 2.1 L, semiautomático, café molido, materiales, modelo DPS1-Pro | tipografía pura |
| 8 | **Prueba social** | 4.6★ (27 calificaciones), 86 % 5★, citas reales cortas | tipografía; sin fotos de clientes |
| 9 | **CTA final** | precio visible en Amazon + botón al listado | main-1 o still vid-3 |
| — | **Pie** | disclaimer: "Datos e imágenes provienen del listado oficial de Amazon México" | — |

Omitido deliberadamente: historia de marca (no existe en la fuente), garantía (no visible), dimensiones/peso (conflicto en la fuente, ver informe E-3).

## 3. Dirección visual

- **Paleta**: grafito profundo (#101114), acero (#C9CDD3), crema porcelana (#F4F1EA), ámbar café (#B4622D como único acento — tomado del ámbar de la placa calefactora en main-4). Nada de neón ni gradientes SaaS.
- **Tipografía**: serif editorial de alto contraste para titulares (es una historia de mañanas, no un gadget), sans neutra para specs. Todo en español.
- **Composición**: producto siempre protagonista, grandes silencios, grillas asimétricas tipo editorial de cocina premium.
- **Efecto 3D-feel** (sin 3D real, sin fabricar ángulos):
  - Capas con parallax: producto recortado sobre fondos que se mueven a distinta velocidad.
  - Secciones sticky con reencuadres progresivos de la MISMA foto (zoom a panel → jarra → base) para simular travelling de cámara.
  - Los clips de video oficiales (vid-2 sobre todo: dolly frontal real de estudio) aportan el movimiento "de cámara" legítimo.
  - Micro-perspectiva CSS (rotateX/Y sutil ≤ 4°) en tarjetas de detalle, nunca deformando la foto del producto.
- **Motion**: GSAP + ScrollTrigger, easing suave, nada rebota. `prefers-reduced-motion` respetado.

## 4. Plan de assets

### Solo estáticos (Amazon directo, sin generación)
- Hero, presentación, specs, prueba social, CTA: main-1/3/4/5/6/7/8 en 1600px + crops.
- Escenas de contexto hogar/oficina: aplus-10, aplus-11 (ya existen en la fuente; no generar nuevas).

### Video oficial reutilizable (sin generación)
- vid-2 (16 s, 1080p, dolly frontal en set de cocina): hero de fondo o sección presentación.
- vid-3 (146 s): cortar micro-clips de 2–4 s (verter café, encender placa, colocar jarra) para insertos.
- vid-1 (79 s): demostración de uso; micro-clips de programación del panel.

### Candidatos a motion generado (Higgsfield / Seedance 2.0) — SOLO tras aprobación
| id | Propósito | Imagen fuente | Por qué generar |
| --- | --- | --- | --- |
| M1 | Hero: micro-dolly-in cinematográfico con vapor sutil | main-6 (o still limpio de vid-2) | los videos oficiales tienen encuadres fijos con texto en pantalla; un dolly limpio 3–5 s elevaría el hero |
| M2 | Detalle: luz recorriendo el acero cepillado (sheen pass) | crop lateral de main-7 | materialidad táctil que ninguna foto estática transmite |
| M3 | Funciones: placa calefactora pasando de fría a ámbar | crop base de main-4 | la fuente ya muestra la placa encendida; animar la transición es fiel |
| M4 | Capacidad: café llenando la jarra graduada (nivel subiendo 4→14) | crop jarra de main-6 | apoyo directo del claim 14 tazas; vid-3 tiene tomas reales de respaldo |

Secciones que se quedan minimalistas a propósito: specs (tipografía), prueba social (tipografía), filtro (foto estática basta).

## 5. Stack técnico propuesto

Vite + TypeScript vanilla (sin framework, página única) · GSAP 3 + ScrollTrigger + Lenis · imágenes AVIF/WebP con fallback · video H.264 muted autoplay loop · responsive desktop/móvil · lazy-load por sección.
