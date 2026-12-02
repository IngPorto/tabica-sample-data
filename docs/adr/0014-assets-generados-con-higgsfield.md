# ADR-0014: Ilustraciones generadas con Higgsfield e íconos de interfaz propios

- **Estado:** Aceptada
- **Fecha:** 2026-12-02
- **Ajusta:** [ADR-0013](0013-identidad-y-proceso-adversarial-de-diseno.md)

## Contexto

Las ilustraciones de comida estaban dibujadas a mano en código (`FoodArt.tsx`, cuadrícula de 64) y la interfaz mezclaba glifos propios rellenos con íconos de trazo de `lucide-react`; el crítico lo marcó como pendiente (A5/C1). El autor pidió crear los assets de aplicación con Higgsfield, planteándolos antes. Quedan fuera las imágenes de usuarios y tiendas (avatares, imágenes subidas), el logotipo, el favicon y la imagen OG.

## Decisión

1. **Ilustraciones, escenas y textura → Higgsfield**, modelo `gpt_image_2_6` con salida **SVG** (vectorial real), calidad alta, 1:1 (hero 4:3).
   - Estilo aprobado por el autor tras una muestra (tomate, taza, olla): plano relleno cálido, sin trazo, sin degradados, sin texto, fondo transparente, paleta de `app.css`.
   - Como el modo SVG no acepta imágenes de referencia, la coherencia sale de un bloque de estilo fijo repetido en cada prompt.
   - 28 piezas en `public/art/`: 18 alimentos, 6 variantes que antes eran un color de acento (`bag-*`, `jar-*`, `bottle-*`), escena del hero, 3 estados vacíos (`empty-cart`, `no-orders`, `no-results`) y la textura `pattern.svg`. Total ≈ 160 KB.
   - Las categorías reutilizan las ilustraciones de alimentos (no se generaron piezas aparte).
2. **Íconos de interfaz → a mano** en `src/components/Glyphs.tsx` (rejilla 24, rellenos, esquinas redondeadas, `currentColor`), con los mismos nombres que `lucide-react` para un reemplazo directo. Se retiró la dependencia `lucide-react`. Motivo: a 16–24 px la generación da grosores y geometría inconsistentes.
3. **Integración sin tocar las páginas:** `FoodArt` conserva su API (`FoodArt`, `ArtKind`, `artFor`, `catClass`) y ahora renderiza `<img src="/art/<pieza>.svg">` decorativa (`alt=""`, `aria-hidden`). La textura nueva no trae opacidad interna, así que `.textured::before` la escala ×0,11 para igualar la presencia del patrón original.
4. **Revisión técnica de cada SVG** antes de integrarlo: paths reales, sin `<image>`, sin `<text>`, sin trazos ni degradados, `viewBox` propio. Las 28 piezas pasaron sin regenerar.

## Consecuencias

- Costo: 28 generaciones × 1,25 = **35 créditos** (409,96 → 374,96).
- Verificado: `tsc` y `build` en verde; 0 imágenes rotas en 12 rutas; `contrast-audit.js` con 0 fallos y 0 desbordes en 14 rutas a 1280 y 390 px. No se corrió una nueva ronda del crítico.
- Origen: piezas generadas por IA desde la cuenta del autor en Higgsfield; quedan también en su galería. Los términos de uso de esas imágenes son los de Higgsfield para su plan.
- Los productos creados desde el panel usan la ilustración de su categoría; si se necesitan piezas nuevas, se reutiliza el mismo bloque de estilo del prompt.
- `public/images/pattern-food.svg` (patrón original de Tabica, trazo fino) se usa como fondo del chat con la tienda (`.chat`, mosaico de 960 px que se desplaza con los mensajes). Los mensajes de sistema llevan fondo sólido para que su texto no quede sobre el patrón.
