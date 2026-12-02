# Criterios adversariales de diseño (Tabica demo)

Un crítico **busca activamente razones para rechazar** el diseño. El diseñador no puede aprobar su propio trabajo. Cada hallazgo debe traer evidencia (pantalla, ruta, selector o valor medido).

## Severidad
- **P0 – bloquea:** texto ilegible (contraste < 3:1 o < 4,5:1 en texto normal), control inutilizable, contenido tapado, error de consola, flujo roto.
- **P1 – grave:** viola un criterio de identidad o accesibilidad, o un botón/estado inconsistente con el sistema.
- **P2 – mejora:** pulido visual o de copy.
- **P3 – detalle.**

**Se aprueba una ronda** solo con 0 P0, 0 P1 y puntaje ≥ 80/100. Máximo 3 rondas; si quedan P1, se informa al usuario con evidencia.

## A. Identidad (40 pts)
| # | Prueba (intento de refutar) | Pts |
|---|---|---|
| A1 | **Prueba del logotipo tapado:** en inicio, tienda y carrito vacío, ¿se identifica «mercado local de comida de Cali» sin leer el logo? | 8 |
| A2 | **Comida a la vista:** hay ilustración de comida reconocible en el primer viewport de inicio, tienda y estados vacíos; cada producto muestra la de su categoría. | 8 |
| A3 | **Color con función:** hay ≥ 4 colores de marca en uso con roles distintos (marca, tomate, sol, hoja, café); cada categoría tiene el suyo y es consistente en chips, marcadores y detalles. El fondo no es gris neutro. | 8 |
| A4 | **Gente y lugar:** cada tienda tiene voz propia (frase, barrio, oficio); reseñas con nombre, barrio y producto; avatares de color. | 8 |
| A5 | **Coherencia de ilustración:** un solo estilo (trazo, paleta, formas) en todas las piezas. | 8 |

## B. UX/UI y accesibilidad (40 pts)
| # | Prueba | Pts |
|---|---|---|
| B1 | **Contraste medido:** ejecutar `docs/design/contrast-audit.js` en cada pantalla y estado (incluidos diálogos abiertos, hover de botones, badges, chips activos, texto sobre ilustración o patrón). 0 fallos. | 10 |
| B2 | **Botones consistentes:** primario, secundario, peligro, fantasma y deshabilitado tienen forma, altura, radio y estados (hover, foco, disabled) uniformes en todas las pantallas; ningún botón de texto dentro de otro contenedor con estilo propio. | 8 |
| B3 | **Jerarquía:** una acción primaria clara por pantalla; titulares jerarquizados; no todo centrado ni todo del mismo peso. | 6 |
| B4 | **Responsive:** 1440, 1024, 768 y 390 px sin desbordes, sin texto cortado ni solapes; aside fijo no tapa contenido. | 6 |
| B5 | **Teclado y foco:** recorrido por Tab visible y lógico; diálogos atrapan foco y cierran con Esc; objetivos ≥ 44 px. | 6 |
| B6 | **Estados:** carga, vacío, error y éxito diseñados (no solo texto plano). | 4 |

## C. Contra el «AI slop» (20 pts)
| # | Prueba | Pts |
|---|---|---|
| C1 | Sin degradados decorativos, emojis, sombras difusas por defecto, píldoras de adorno ni íconos de línea repetidos sin criterio. | 6 |
| C2 | **Copy:** sin superlativos ni frases de plantilla; cada texto aporta un dato concreto (precio, barrio, oficio, tiempo). | 6 |
| C3 | **Prueba de intercambio:** ¿podría este diseño ser de cualquier app de reparto cambiando el logo? Si sí, pierde puntos. | 4 |
| C4 | Variación intencional de ritmo (tamaños, alineaciones, densidad), no una rejilla de tarjetas idénticas en todas partes. | 4 |

## Pantallas a revisar (todas, con sesión de cliente y de aliada)
`/` (con y sin filtros, vacío de búsqueda), `/tienda/:id` (menú, información, reseñas, aside con carrito vacío y con productos), diálogo de producto, panel de carrito, diálogo de entrada, `/verifyDelivery` (con errores), `/check/:id` (en curso, entregado con encuesta, cancelado), `/deliveries`, `/aliado`, `/aliado/dashboard`, `/aliado/orden/:id`, `/aliado/catalogo`, `/aliado/producto/:id` y `nuevo` (con errores), `/aliado/tiendas/editar`, `/acerca-de-la-demo`, 404, diálogo «Reiniciar demo» (abierto desde la franja superior **y** desde la página).

## Procedimiento iterativo
1. **Diseñador** aplica cambios; registra qué tocó.
2. **Crítico** audita todas las pantallas con los criterios A–C, corre el script de contraste, captura evidencia, y entrega informe: puntaje por criterio, lista P0–P3 con evidencia y *una predicción de qué intentaría romper después*.
3. **Diseñador** corrige solo lo señalado (sin reabrir lo aprobado).
4. Repetir. El crítico debe, en cada ronda, buscar **algo nuevo**: otro tamaño de ventana, otro estado, otro flujo.
5. Cada ronda se registra en `docs/design/iterations.md` (puntaje, hallazgos, correcciones).
