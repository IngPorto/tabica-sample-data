# ADR-0013: Recuperar la identidad de marca con un proceso adversarial de diseño

- **Estado:** Aceptada
- **Fecha:** 2026-12-02
- **Ajusta:** [ADR-0011](0011-rediseno-responsive-y-ux.md)

## Contexto

El rediseño del ADR-0011 resolvió el layout ancho y la accesibilidad, pero dejó una interfaz gris e intercambiable: sin color de marca, sin comida, sin tiendas ni clientes con rostro. Además tenía defectos reales: el diálogo «Reiniciar demo» se pintaba dentro de la franja oscura de la cabecera y heredaba sus colores claros (texto ilegible), y había botones inconsistentes.

## Decisión

1. **Causa raíz del texto ilegible:** `Dialog` se renderiza con un portal en `document.body`, de modo que no hereda estilos de quien lo dispara.
2. **Identidad:** cálida y con comida a la vista (`docs/design/identity-brief.md`): fondo crema, tokens de color con roles (marca, tomate, sol, hoja, café) y un color por categoría; 18 ilustraciones SVG propias y rellenas (`FoodArt.tsx`) y glifos propios (`Glyphs.tsx`); el patrón de garabatos original como textura; voz, barrio y año de cada tienda en el seed; reseñas con nombre, barrio y producto.
3. **Proceso con dos agentes** definidos en `.claude/agents/`:
   - `tabica-visual-designer` implementa el cambio estético.
   - `tabica-design-critic` intenta refutarlo con una rúbrica de 100 puntos (identidad, UX/accesibilidad, anti-slop) y mide con `docs/design/contrast-audit.js`.
   - Se aprueba una ronda solo con 0 P0, 0 P1 y ≥ 80 puntos; máximo 3 rondas. Cada ronda queda en `docs/design/iterations.md`.
4. **Resultado:** 73 → 83 → 85 puntos en tres rondas. La ronda 3 no alcanzó la aprobación formal por un P1 (foco invisible en «Subir imagen»), corregido después con `.btn:has(input:focus-visible)` sin una cuarta ronda del crítico. Ese arreglo está verificado solo por compilación, no por una auditoría.

## Consecuencias

- La demo recupera identidad sin perder las prácticas de accesibilidad: 0 fallos de contraste, 0 desbordes y 0 objetivos < 44 px en el barrido de 19 rutas × 6 anchos × 3 sesiones (verificación hecha por el crítico, con iframes y ventana real).
- Pendientes conocidos (P2/P3 del crítico): iconos lucide de trazo en el cuerpo de la app, patrón de garabatos muy tenue, hueco en el panel de carrito con una línea, Tab real no recorrido en todas las pantallas.
- Los agentes y la rúbrica quedan en el repositorio para reutilizarlos en Nuque.
