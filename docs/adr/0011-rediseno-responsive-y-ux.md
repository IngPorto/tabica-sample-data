# ADR-0011: Rediseño responsive y de UX (reemplaza al ADR-0006)

- **Estado:** Aceptada
- **Fecha:** 2026-12-02
- **Reemplaza a:** [ADR-0006](0006-fidelidad-visual-reutilizando-main-css.md)

## Contexto

La primera versión reutilizaba `main.css` y Bootstrap del sitio original. Al abrirla en pantalla ancha, el resultado era una columna angosta con paneles a pantalla completa (carrito, login, búsqueda, detalle de producto) y mucho espacio vacío: el CSS original se diseñó solo para móvil. Además había problemas de UX y accesibilidad: texto blanco sobre `#2eb89c` (contraste de unos 2,6:1), controles sin etiqueta, `href="#"` usado como botón, `window.confirm`, paneles sin gestión de foco ni tecla Esc, cabecera de altura fija con separadores «a mano», y pantallas que dependían de selectores por `id`.

La petición era aplicar buenas prácticas con la skill «impeccable». **Esa skill no estaba instalada en el entorno**, así que se aplicaron criterios estándar (WCAG 2.1 AA, patrones responsive y de formularios) y se documentan abajo para poder auditarlos.

## Decisión

Se reemplaza la capa visual por un sistema propio (`src/styles/app.css`) y se reescriben las pantallas. De la marca original se conserva el verde (oscurecido a `#0e7c66`, contraste 5,2:1 con texto blanco), la tipografía Inter y el logotipo.

**Responsive**
- Contenedor de 1200 px; rejillas de 1, 2 o 3 columnas según el ancho.
- Tienda, checkout y seguimiento en dos columnas con resumen fijo (`sticky`) desde 992 px; en móvil el carrito es un panel lateral u hoja inferior.
- Cabecera fija con navegación visible, búsqueda en línea y carrito con contador en escritorio; búsqueda y menús compactos en móvil.
- Los paneles de pantalla completa pasan a **diálogos** centrados (escritorio) u hojas inferiores (móvil), y el carrito a **panel lateral**.

**Accesibilidad e interacción**
- `Dialog` propio: `role="dialog"`, `aria-modal`, foco inicial, trampa de foco, Esc, clic en el fondo y devolución del foco; bloqueo del scroll de fondo.
- Enlace «Saltar al contenido», `:focus-visible` visible, `prefers-reduced-motion`, objetivos táctiles de al menos 44 px, `label` asociado a cada campo, errores junto al campo con `role="alert"` y desplazamiento al primer error, `aria-current`, `aria-pressed`, `aria-live` en conteos, toasts y chat.
- Controles nativos (`select`, `input`, radios y casillas) en lugar de menús simulados; botones donde hay acción y enlaces donde hay navegación.
- Confirmaciones destructivas con diálogo propio (sin `window.confirm`), estados de carga con *skeleton*, estados vacíos con salida clara y mensajes de error que dicen qué hacer.
- Se retiraron Bootstrap, Font Awesome (≈1,5 MB de fuentes) y animate.css; íconos con `lucide-react` (solo los usados).

**Sin relleno visual**
- Sin degradados, sombras decorativas, emojis ni adornos; la jerarquía sale del tamaño, el peso y el espacio. Imágenes y textos: ver [ADR-0007](0007-datos-ficticios-e-imagenes-propias.md).

## Consecuencias

- Se pierde la fidelidad pixel a pixel con el sitio original; se gana usabilidad en escritorio y accesibilidad. Marca, flujos, nombres de rutas y modelo de datos se conservan.
- No se ejecutó una auditoría automática (Lighthouse o axe); queda como verificación recomendada antes de publicar.
