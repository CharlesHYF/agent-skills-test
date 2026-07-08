# Prompts Higgsfield / Seedance 2.0 — NO EJECUTAR SIN APROBACIÓN

	Modelo: Seedance 2.0 (image-to-video). Cada prompt parte de una imagen fuente extraída de Amazon.
	Regla global: el producto no puede cambiar de geometría, materiales, botones, texto serigrafiado ni accesorios.

## Restricciones estándar (se anexan a TODOS los prompts)

```
Constraints:
- preserve exact product silhouette, proportions and geometry from the source image
- preserve button layout and label positions (HR, MIN, PROG, power, BOLD CORSÉ, 1-4 CUPS, CLEAN) — do not redraw or invent text
- preserve brushed stainless steel finish, black plastic trim, glass carafe appearance
- no added accessories, props, hands, or people
- no new product angles beyond what the source image shows
- no fake UI text, no invented display content beyond the existing clock digits
- no geometry drift, no warping, no surreal transformations
- photorealistic, controlled studio motion only
```

## M1 — Hero dolly-in (3–5 s, loop suave, 16:9 desktop + 9:16 crop móvil)

- **Subject**: SANGKEE DPS1-Pro drip coffee maker exactly as in source image
- **Source grounding**: `assets/amazon/main/main-6-orig.jpg` (alternativa: still limpio extraído de vid-2 a 1080p)
- **Action**: nothing on the product changes; only faint natural steam rises from the carafe area
- **Camera**: slow cinematic dolly-in, 8% total travel, perfectly level, ends framing the machine slightly off-center left
- **Lighting**: soft key from upper right, warm practical glow in background kept as-is, no new light sources
- **Material emphasis**: brushed steel vertical grain, glass carafe transparency with coffee inside
- **Output purpose**: hero background video, muted autoplay loop, must loop seamlessly (first/last frame match)

## M2 — Sheen de acero (2–3 s, loop, usado como textura de sección)

- **Subject**: right-side stainless steel panel of the SANGKEE DPS1-Pro with water level window
- **Source grounding**: crop lateral derecho de `main-7-orig.jpg`
- **Action**: a soft specular highlight sweeps once across the brushed steel, top-left to bottom-right; water level window glass catches a brief glint
- **Camera**: locked-off, zero camera movement
- **Lighting**: single moving softbox reflection, everything else static
- **Material emphasis**: brushed metal anisotropy; the highlight must follow the vertical grain
- **Output purpose**: detail loop inside "Detalles y acabados" sticky section

## M3 — Placa calefactora encendiéndose (3 s, una dirección, se reproduce al entrar en viewport)

- **Subject**: base heating plate area of the SANGKEE DPS1-Pro (carafe removed, as in source)
- **Source grounding**: crop inferior de `main-4-orig.jpg` (placa ámbar visible)
- **Action**: heating ring transitions from off (dark) to the exact amber glow state shown in the source image; subtle heat shimmer above the plate at the end
- **Camera**: locked-off macro framing
- **Lighting**: scene lighting constant; only the plate's own emissive glow changes
- **Material emphasis**: black gloss plate, amber emissive ring, steel base band reflection
- **Output purpose**: scroll-triggered one-shot clip for "Conservación de calor 4 horas"

## M4 — Jarra llenándose (4 s, una dirección)

- **Subject**: glass carafe seated in the SANGKEE DPS1-Pro, graduation marks 4–14 visible
- **Source grounding**: crop central de `main-6-orig.jpg`; referencia real adicional: tomas de vertido en `videos/vid-3-demostracion-completa.mp4`
- **Action**: coffee level inside the carafe rises smoothly from the 4-cup mark to the 14-cup mark; thin drip stream from the brew basket; light condensation on glass
- **Camera**: locked-off, slight 2% push-in maximum
- **Lighting**: unchanged from source
- **Material emphasis**: dark coffee against glass, printed graduation marks stay pin-sharp and unchanged
- **Output purpose**: scroll-scrubbed clip for "14 tazas, una sola ronda" (ScrollTrigger scrub)

## Notas de producción

- Generar primero M1; validar fidelidad de silueta/botones antes de encargar M2–M4.
- Cada clip: 1080p mínimo, H.264 alto bitrate; versión 9:16 solo para M1.
- Si Seedance altera geometría o texto del panel en 2 intentos, se descarta ese asset y la sección usa el material oficial (fotos + vid-2/vid-3). El sitio funciona 100 % sin ningún asset generado.
