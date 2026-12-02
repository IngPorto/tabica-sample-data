# Iteraciones de diseño

## Ronda 1 — diseñador

**Punto de partida:** interfaz «sobria» (ADR-0011): fondo gris, un solo verde, monogramas en lugar de comida, diálogos ilegibles (corregido antes con portal en `Dialog`).

### Qué cambió, por criterio
- **A1/A2 Comida a la vista.** Nuevo `src/components/FoodArt.tsx`: 14 ilustraciones SVG planas (tomate, hoja, zanahoria, aguacate, canasta, taza, bolsa, olla, bowl, pasta, arepa, botella, frasco, vaso), una por producto (`artFor`) y por categoría como respaldo. Aparecen en el hero de inicio (primer viewport), cabecera de tienda, chips de categoría, tarjetas y marcadores de producto, diálogo de producto, estados vacíos y pie de página.
- **A3 Color con función.** Tokens en `:root`: crema (`--bg`), marca verde, tomate, sol, hoja, café, y `--cat-ink/bg/solid` por categoría (clases `.cat-*`) usados en chips, marcadores, borde de tarjetas, subnavegación y detalles de tienda.
- **A4 Gente y lugar.** `Shop` gana `voice`, `maker`, `neighborhood`, `since`; `User.neighborhood`; `Comment.product` (opcional; `submitReview` lo rellena). `SEED_VERSION` 2 → 3. Reseñas con nombre, barrio y producto pedido. Avatares de color (6 tonos con texto blanco ≥ 4,5:1).
- **A5 Coherencia.** Un solo estilo de ilustración (sin trazo, 2–3 colores, cuadrícula 64).
- **Textura.** `public/images/pattern-food.svg` como pseudo-elemento `.textured::before` (el texto queda sobre color liso, así el audit lo mide).
- **B1 Contraste.** Se eliminaron `opacity` en estados deshabilitados (agotado, opción llena, botones): ahora colores sólidos. Chips de categoría en el editor de tienda sin clase de categoría eran ilegibles: corregido.
- **B2 Botones.** Sistema único `.btn` (44 px también en `-sm`), disabled idéntico en todas las variantes, `.item` del menú de usuario ya no es `btn btn-ghost` anidado, enlaces de la franja demo con área de 44 px.
- **B3/B4.** Kanban con `auto-fit` (sin 5 columnas apretadas en tablet); acciones de sección del catálogo con wrap (desbordaba a 390 px); hero y cabecera de tienda en 1 columna en móvil.
- **B6 Estados.** Componente `EmptyState` ilustrado (búsqueda vacía, carrito, pedidos, 404, errores del panel). Skeleton sin degradado.
- **C.** Sin degradados ni emojis; sombras mínimas; copy con datos concretos (barrio, año, mínimo).

### Verificación
`tsc --noEmit` y `npm run build` sin errores. `contrast-audit.js`: 0 fallos en todas las rutas del documento de criterios (cliente y aliada), con diálogos abiertos (reiniciar demo desde la franja y desde /acerca-de-la-demo, entrar, producto con error, carrito, cancelar pedido, eliminar sección) y menú de usuario. 1440 px en ventana; 390 px en iframe (la ventana no baja de ~660 px). Sin desborde horizontal ni objetivos < 44 px (botones, chips, campos, pestañas).

### Lo que sigue débil
- Hover/foco de cada botón no se midió con el audit (solo estado en reposo).
- 768 y 1024 px no se recorrieron pantalla por pantalla.
- Reseñas nuevas del usuario muestran el barrio solo si el usuario lo tiene (Camila sí).
- Las ilustraciones son pequeñas en tarjetas de producto; no hay variación por producto dentro de la misma categoría salvo las mapeadas.
- Los productos creados en el panel usan la ilustración de su categoría.
- No se probó el recorrido por teclado completo (Tab) tras los cambios; el atrapado de foco del diálogo no se tocó.

## Ronda 1 — crítico

**Veredicto: NO APROBADA** (0 P0, 4 P1, 73/100). Método: iframes a 1440/1024/768/390 px con sesión de clienta (u-camila) y de aliada (u-marta); 18 rutas x 2 sesiones x 4 anchos = 144 corridas de `contrast-audit.js`, más comprobación de desborde, objetivos < 44 px y texto cortado. Luego diálogos abiertos (reiniciar demo desde la franja y desde /acerca-de-la-demo, entrar, producto con error, carrito, buscar móvil, eliminar sección, nueva sección con error, cancelar pedido), menús, textos largos y listas vacías. Consola: sin errores; solo avisos de React Router (future flags).

### Puntaje
| Criterio | Pts | Nota |
|---|---|---|
| A1 Logotipo tapado | 6/8 | Inicio y tienda: sí (Cali, barrios, voz, comida). Carrito vacío y verifyDelivery: ninguna pista de lugar (P2-1). |
| A2 Comida a la vista | 6/8 | Hero y tarjetas sí; ilustración de 44–96 px en tarjetas; «Frutas» muestra una ensaladera con tomate. |
| A3 Color con función | 6/8 | Colores de marca presentes; tomate, peligro y categoría «platos» casi iguales; kanban con azul y ocre sin rol (declarado). |
| A4 Gente y lugar | 7/8 | Voz, oficio, barrio, reseñas con producto. Los 5 estados de /check/o-demo-2 muestran la misma hora. |
| A5 Coherencia de ilustración | 5/8 | Piezas planas coherentes entre sí, pero conviven con patrón de garabatos de línea, íconos lucide de línea y piezas con trazo (hojas, asas, vapor). |
| B1 Contraste | 9/10 | 0 fallos en 144 corridas y en 12 diálogos/menús. Límites del audit en P2-6. |
| B2 Botones | 6/8 | Sistema uniforme, pero el enviar del chat y dos campos rompen altura/anchura; `:focus-visible` cambia el radio. |
| B3 Jerarquía | 5/6 | Una acción primaria clara por pantalla; tablero con tarjetas de resumen que dejan hueco. |
| B4 Responsive | 3/6 | Desborde horizontal real en /aliado/catalogo a 390; nombres truncados a 1024; navegación principal oculta bajo 992 px. |
| B5 Teclado y foco | 3/6 | Trampa de foco y Esc correctos; objetivos < 44 px; el foco no va al primer campo con error. |
| B6 Estados | 3/4 | Vacíos ilustrados bien; errores solo texto rojo; columnas vacías del tablero solo «Sin pedidos.». |
| C1 Anti-slop | 5/6 | Sin degradados ni emojis. Insignias «Gana N pts» en casi cada tarjeta. |
| C2 Copy | 5/6 | Concreto. Horas idénticas; «Aún no tienes pedidos» genérico. |
| C3 Intercambio | 2/4 | Inicio y tienda son propios; checkout, seguimiento, pedidos y todo el panel de aliada podrían ser de cualquier app con otro logo. |
| C4 Ritmo | 2/4 | Hero distinto, luego rejilla de tarjetas iguales (3+2, 2 columnas de producto, kanban). |
| **Total** | **73/100** | A 30/40 · B 29/40 · C 14/20 |

### Hallazgos
**P0:** ninguno. 0 fallos de contraste, 0 errores de consola.

**P1**
1. `/aliado/catalogo` a 390 px (aliada): `documentElement.scrollWidth` = 491 > 390. Causa: un `span.sr-only` (`position:absolute`) dentro de la tabla (switch «Disponible») queda fuera del contenedor `overflow:auto` porque este no es `position:relative`, y empuja el ancho de la página 101 px. B4 pide 0 desbordes. Esperado: contenedor de la tabla con `position:relative`.
2. `/` (todos los anchos): `select` «Ordenar por» mide 191x40 (inline `minHeight: 40` en `Home.tsx:95`). B5 exige objetivos >= 44 px; el diseñador afirmó que no había ninguno.
3. `/check/:id` (3 pedidos, todos los anchos): botón de enviar del chat `btn btn-primary btn-sm` mide 40x44 a 1440, 39x44 a 1024 y 36x44 a 390: ancho < 44 px. Esperado `btn-icon`.
4. `/aliado/catalogo` (todos los anchos): campo de existencias con inline `minHeight: 36` (`AliadoCatalog.tsx:43`), 76x36. Objetivo < 44 px y altura distinta del resto de campos (B2/B5).

**P2**
1. A1/C3: panel de carrito vacío, `/verifyDelivery`, `/check/:id`, `/deliveries` y pantallas de aliada no contienen elemento de lugar ni de comida más allá del avatar; sin el logotipo son una app de pedidos genérica.
2. `/` a 1024 px (3 columnas): el nombre de tienda se corta con elipsis («Cocina de Doña Marta», «Huerta Valle Verde») en el seed real, sin título accesible; la voz se corta a 2 líneas a media frase. A 390 también se corta «Cocina de Doña Marta».
3. Bajo 992 px `.nav-links` es `display:none`. A 768 y 390, sin sesión, no hay enlace a «Soy aliado» (solo existe en esa nav). Con sesión, el menú del avatar sí lleva a Mis pedidos / Panel.
4. `:focus-visible { border-radius: 4px }` global (`app.css:75`) cambia al enfocar la forma de `.chip` (999 px), `.btn` (8 px) y avatares redondos. El azul `#1a73e8` está fuera de la paleta: 4,18:1 contra la crema (pasa 3:1) y 1,14:1 contra el verde de marca (solo se salva por el `outline-offset`).
5. Errores de formulario (`/aliado/producto/nuevo`, producto, verifyDelivery): solo texto rojo `.error`, sin borde ni ícono en el grupo; tras «Crear producto» con 2 errores el foco queda en `BODY` (el diálogo de sección sí enfoca el campo). B6/B5.
6. Límites del propio audit: el patrón `.textured::before` es pseudo-elemento y el script no lo ve (hero y cabecera de tienda llevan texto encima; pattern a 0,11 x 0,9 de opacidad, sin riesgo apreciable, pero «0 fallos» no lo cubre). Hover y foco no se miden con el script: verificados por cálculo sobre los tokens (peligro sobre `--danger-tint` 6,02; fantasma `--ink-2` sobre `--bg-2` 8,4; `--brand` sobre `--brand-tint` 4,44, hoy sin uso como texto) y un hover real: sin fallos, pero no es barrido automático.
7. `/aliado/dashboard` a 768: 3 tarjetas de resumen en rejilla de 2 dejan hueco; 5 columnas de kanban en 3+2; columnas vacías con solo «Sin pedidos.». Franjas ocre `#8a6200` y azul `#276f8f` duplican las de categoría pasta/bebida con otro significado.
8. A5: ilustraciones duplicadas por producto: `p-tomate-seco` usa el tomate fresco, `p-ajiaco` y `p-sancocho` la misma olla, `p-frutas` y `p-ensalada` la misma ensaladera con verdes y tomate, `p-limonada`/`p-smoothie` el mismo vaso.
9. A4/C2: `/check/o-demo-2` muestra 5 estados con la misma hora «12:32 a. m.»; el seguimiento deja de parecer vivo.

**P3**
1. Búsqueda móvil: botón nativo de borrar (azul) y el `Dialog` recrea su efecto de foco en cada pulsación porque `onClose` llega en línea (`Layout.tsx:195`). Funciona (probado escribiendo «cafe» con teclado real), pero devuelve y retoma el foco en cada render.
2. Avisos de consola de React Router (`v7_startTransition`, `v7_relativeSplatPath`).
3. Insignia «Gana 4 pts» pegada al título «Acompañante» en el diálogo de producto.
4. Franja demo a 390 px ocupa 3 líneas (~78 px) antes de la cabecera.

### Verificado y sin fallo (para no reabrir)
Contraste 0/144; diálogo «Reiniciar demo» legible desde la franja y desde /acerca-de-la-demo (`rgb(43,33,24)` sobre `rgb(255,253,247)`, botones 44 px, foco inicial en «Cancelar»); trampa de foco con Tab y Esc (buscar móvil); textos largos (tienda de 90 caracteres, producto de 100) sin desborde ni solape a 390 y 1024; lista vacía de pedidos (u-lucia) y búsqueda sin resultados con ilustración; menú de avatar con ítems de 44 px.

### Qué intentaré romper en la ronda 2
Barrido real de Tab en cada pantalla (orden y visibilidad del aro, «Saltar al contenido»); hover/foco medidos con el script sobre `.chip`, `.product`, `.kcard`, filas de tabla; 1280 y 992 px exactos (donde aparece la nav); `prefers-reduced-motion`; zoom 200 %; foco devuelto tras cerrar el carrito con Esc desde el botón real; subir un archivo no imagen o muy grande en producto y tienda; reseñas nuevas de usuarios sin barrio; carrito con 8+ líneas en el aside fijo a 1024; pedido con muchas opciones en el kanban.

## Ronda 2 — diseñador

**Alcance:** solo lo señalado por el crítico en la ronda 1 (4 P1, P2 y P3 baratos). Seed v3 → v4.

### Qué cambió
**P1**
1. Desborde en `/aliado/catalogo` a 390 px: el contenedor de la tabla es `.table-wrap` (`overflow-x:auto; position:relative`). Además `.btn`, `.switch`, `.field`, `th`, `td` son `position:relative` y `.sr-only` lleva `clip-path`/margen, así ningún `.sr-only` ancla fuera de su caja.
2. «Ordenar por»: clase `.select-auto`, sin estilos en línea; mide 44 px (el `.select` base).
3. Enviar del chat: ya era `btn-icon`, pero el flex lo encogía a 36–40 px. `.btn-icon` ahora es `flex: 0 0 44px`.
4. Campo de existencias: clase `.input-narrow` (88 px de ancho, 44 de alto como todos los campos). Barrido de `minHeight`/`height`/`width` en línea: quedan solo ilustraciones, esqueletos y barras de calificación (no son controles). También `AliadoProduct` («Máximo») usa `.input-narrow`. El enlace de tienda en el detalle de `/check` medía 24 px: `.link-block` (44 px).

**P2**
- **Lugar y comida en pantallas «genéricas».** Nuevo `PageBand` (color de la categoría de la tienda, ilustración, barrio, textura de patrón) en `/verifyDelivery`, `/check/:id` y `/deliveries`; el panel de aliada usa la misma banda con barrio, oficio y año de la tienda. Carrito vacío (panel y página): lista de barrios con tienda, de Cali. Tarjetas de pedido con borde del color de la tienda y barrio. Microcopy: «Llega a tu casa, San Fernando, Cali».
- **Nombres cortados.** Nombre, barrio, categorías y voz de la tienda en inicio hacen wrap; la voz se muestra completa. Las tarjetas pasan a 3 columnas desde 1200 px (antes 1024).
- **Navegación < 992 px.** Botón «Menú» (44 px) abre un cajón con Tiendas, Mis pedidos / Panel de la tienda / Soy aliado y Cómo funciona.
- **Foco.** `:focus-visible` sin `border-radius`; aro `--focus` (#0a5a49, 7:1 sobre crema, 8:1 sobre blanco, de la paleta de marca).
- **Errores.** `ErrorText` con ícono, borde de 2 px y fondo en el campo inválido, prefijo del campo en rojo, grupos de radio con borde izquierdo (`.is-invalid`) y `focusFirstInvalid()` mueve el foco al primer campo inválido (producto, tienda, verifyDelivery, diálogo de producto y de sección).
- **Tablero.** Tarjetas de resumen en 3 columnas desde 560 px (1 debajo), sin huecos; kanban en rejilla de 6 partes entre 640 y 1023 px (3 + 2 anchas, sin huecos) y 5 columnas desde 1024; columnas vacías con instrucción útil. Colores de estado como tokens `--st-*` (sol, tomate, hoja, café oscuro, marca): ya no se reutilizan el ocre y el azul de pasta/bebida.
- **A5 ilustraciones.** Cuatro piezas nuevas: `dried` (tomate deshidratado en bandeja), `soup` (ajiaco en cazuela con mazorca y papa), `fruit` (copa de frutas), `smoothie` (vaso alto con mango y maracuyá). Sancocho conserva la olla, ensalada el bol, limonada el vaso ancho.
- **Hora de los estados.** `withStates` recibe minutos de cierre por estado: `o-demo-2` cierra a +4, +22, +51, +63 y +94 min; `o-demo-1` a +3.
- **Roles de color.** Tomate `#b94a1e` (naranja-rojizo, contadores y ofertas), peligro `#a8122f` (carmín frío, siempre con ícono o borde) y categoría «platos» pasa a berenjena `#5e3a82 / #ece3f4 / #6a4690`.

**P3.** `Dialog` guarda `onClose` en una ref: el efecto de foco ya no se recrea en cada render (y se usa `useCallback` en la búsqueda móvil). El botón nativo de borrar del campo de búsqueda usa un SVG café. La franja demo a 390 px es de una línea («Demo con datos de ejemplo» + enlaces).

### Verificación
`tsc --noEmit` y `npm run build` sin errores. Barrido en iframes a 390, 768, 1024 y 1440 px, con tres sesiones (clienta u-camila, aliada u-marta, sin sesión), 17 rutas cada una (incluye `/tienda/shop-fresco`, `/check/o-demo-1..3`, `/verifyDelivery` con carrito, `/aliado/producto/nuevo`, 404): 204 corridas de `contrast-audit.js` sin fallos, sin desborde horizontal (`scrollWidth` ≤ ancho), sin objetivos interactivos < 44 px (excluidos los enlaces dentro de párrafos, casillas/radios nativos con etiqueta de 44 px y el enlace «Saltar al contenido») y sin textos con elipsis cortados. Nota del método: una primera pasada usó un estado guardado v3 que la app ignora, y se repitió sembrando `buildSeed()` (v4) con la sesión puesta.

## Ronda 2 — crítico

**Veredicto: NO APROBADA** (0 P0, 1 P1, 83/100). El puntaje supera 80, pero queda un P1. Método: iframes con `buildSeed()` v4 y sesión puesta (u-camila, u-marta, sin sesión) en 17 rutas × 768/992/1024/1280/1440 (255 corridas) y 390 (51 corridas), con `contrast-audit.js` más desborde horizontal, objetivos < 44 px (casillas/radios medidos por su etiqueta), elipsis cortadas y elementos fuera de un contenedor con scroll. Luego, en la ventana real (Chrome, ~1022 px a dpr 0,9 y 1440 px): diálogo de producto con Tab y Esc reales, error de «Agregar» sin opción, error de `/aliado/producto/nuevo`, carrito de 5/6/8/10 líneas en el aside fijo, foco con scroll bajo la cabecera pegajosa, hover, subida de PDF, y 320/360/640 px (reflujo/zoom 200–400 %). Consola: no se leyó error alguno.

### Verificado como corregido (con medición)
- Desborde en `/aliado/catalogo` a 390: `scrollWidth` 373 ≤ 390 (era 491).
- Select «Ordenar por» 43,99–44 px; botón de chat, campo de existencias: ya no aparecen en el barrido de objetivos < 44 px.
- Barrido 768–1440 y 390 con tres sesiones: 0 fallos de contraste, 0 desbordes, 0 objetivos < 44 px, 0 textos cortados (solo `.sr-only`, ignorados).
- Pistas de lugar (banda con barrio y comida en checkout/seguimiento/pedidos/panel; barrios en carrito vacío), nombres de tienda completos, cajón de navegación móvil, `focusFirstInvalid` (foco al radio inválido del diálogo y al campo «Nombre»), tablero a 768 sin huecos, horas de `o-demo-*` distintas («hace 4 min», «hace 25 min»).
- Diálogos tras el cambio de ref: Tab real atrapa foco (6 paradas, vuelve a «Cerrar»), Esc cierra, devuelve el foco a la tarjeta del producto y restaura `body.overflow`; contraste 0 con el diálogo abierto y con error.
- `prefers-reduced-motion` existe en `app.css:88` (no se emuló en la ventana).

### Puntaje
| Criterio | Pts | Nota |
|---|---|---|
| A1 | 7/8 | Cali, barrios, comida y voz en inicio, tienda y carrito vacío; hero con texto de promesa («en tu puerta»). |
| A2 | 7/8 | Hero y tarjetas con comida; ilustración de ~86–104 px en tarjetas de tienda, pequeña frente al texto. |
| A3 | 7/8 | Roles distinguibles (tomate, peligro, berenjena, sol, hoja, café); chips y bordes consistentes. Tomate/peligro siguen en familia cálida. |
| A4 | 7/8 | Voz, barrio, oficio, reseñas con producto; horas ya distintas. Sin verificar reseña nueva de usuario sin barrio. |
| A5 | 6/8 | Piezas planas coherentes y sin duplicados; conviven con patrón de trazo fino, íconos lucide (campana, carrito, lupa) y vapor/hojas con trazo. |
| B1 | 9/10 | 0 fallos en 306 corridas y diálogos; el patrón `.textured::before` y el hover siguen fuera del script (hover de `.btn-secondary` medido a mano: bien). |
| B2 | 7/8 | Sistema uniforme; con foco, el borde rojo del campo inválido queda casi tapado por el aro verde. |
| B3 | 5/6 | Una acción primaria por pantalla; tablero con 3 tarjetas de resumen idénticas. |
| B4 | 4/6 | P1-1 (aside) y P2-2 (cabecera a 320/360). |
| B5 | 4/6 | Trampa y Esc correctos; objetivos ≥ 44 px; P2-1 (foco tapado por la cabecera). |
| B6 | 4/4 | Errores con ícono, borde, foco y texto; vacíos ilustrados. |
| C1 | 5/6 | «Gana N pts» sigue en casi cada tarjeta de producto. |
| C2 | 5/6 | Concreto; promesas de hero («Lo que se cocina y se cosecha… en tu puerta»). |
| C3 | 3/4 | Inicio, tienda y panel tienen identidad; el tablero kanban y el checkout se parecen a cualquier app con otro logo y otra banda de color. |
| C4 | 3/4 | Mejor ritmo (hero, bandas, kanban 3+2); la lista de tiendas y de productos es rejilla de tarjetas iguales. |
| **Total** | **83/100** | A 34/40 · B 33/40 · C 16/20 |

### Hallazgos
**P0:** ninguno.

**P1**
1. `/tienda/:id` con carrito de 10 líneas (aside `.sticky-aside`, ventana ~1022×724, pestaña Menú): el aside mide 1483 px, sin `max-height` ni `overflow-y` (computado `none`/`visible`). Con el scroll al máximo, «Continuar con el pedido» queda con `bottom` = 834 px > 724 de la ventana y «Vaciar carrito» más abajo: no se alcanzan con scroll de página. Con 5 líneas sí cabe (691 px). Se llega al pago solo desde el ícono de carrito de la cabecera. B4 pide que el aside fijo no tape contenido; la acción primaria queda inalcanzable. Esperado: aside con `max-height: calc(100vh - header)` y scroll propio o botón de pago fijo al pie.

**P2**
1. Foco tapado por la cabecera pegajosa (WCAG 2.4.11): `html` tiene `scroll-padding-top: auto`. En `/` (ventana ~1022×724) al enfocar con Shift+Tab/`focus()` las tarjetas «Cocina de Doña Marta» y «Huerta Valle Verde», quedan con `top` = 0 y la cabecera termina en 66 px: título y aro quedan bajo la cabecera. Esperado: `scroll-padding-top: calc(var(--header-h) + 8px)` (y más con el `.subnav`).
2. Reflujo: a 360 px `scrollWidth` 362; a 320 px 362 (42 px de desborde) en todas las rutas con sesión (`.header-actions` termina en x = 362; hijos 44+44+44+66 px más huecos); sin sesión 330. Desborde horizontal en el ancho de teléfono Android más común y en zoom 400 % de 1280. No se alcanza a 390.
3. Errores de campo: con el campo enfocado el aro verde de 3 px (`--focus`) con `outline-offset: 2px` deja el borde rojo de 1–2 px apenas visible; el color de error queda solo en el texto y la tinta. Esperado: aro que no se confunda con el estado, p. ej. `outline-color: var(--danger)` en `[aria-invalid=true]:focus-visible`.
4. Aviso de método: en una ventana a 90 % de zoom `getComputedStyle` devuelve 1,11 px para un borde de 2 px (el motor lo redondea a píxeles del dispositivo); no es un defecto del CSS, pero el diseñador debe medir a 100 %.

**P3**
1. `readImage` convierte todo a JPEG: un PNG con transparencia queda con fondo negro; no hay límite de tamaño de archivo (se reduce a 480 px, funciona). Un PDF muestra «El archivo no es una imagen válida.» como `.error` (correcto).
2. La reducción de movimiento no se emuló en la ventana real; solo se verificó la regla CSS.
3. Una pestaña vacía «Nueva pestaña» quedó abierta al cerrar el grupo (la creó el propio crítico y ya no está en el grupo).

### Lo que no se alcanzó
Hover/foco de `.chip`, `.product` y filas de tabla con el script; reseñas nuevas de usuarios sin barrio; el tablero con pedido de muchas opciones; Tab de punta a punta en cada una de las 17 pantallas (solo diálogo de producto, formulario de producto y barrido programático de foco en inicio y tienda); emulación real de `prefers-reduced-motion` y zoom del navegador (se sustituyó por iframes de 320/360/640 px).

### Qué intentaré romper en la ronda 3
Aside con 10 líneas a 1280×720 y 1024×768; Shift+Tab desde el pie en las 17 pantallas con `scroll-padding`; 360 px en todas las rutas con sesión; foco en campo inválido tras corregir el aro; `prefers-reduced-motion` emulado; reseñas de usuarios sin barrio; PNG transparente como imagen de producto.

## Ronda 3 — diseñador

**Alcance:** solo lo señalado por el crítico en la ronda 2 (1 P1, P2 y P3 baratos). Seed sin cambios (SEED_VERSION 4).

### Qué cambió
**P1 – aside de carrito.** `.sticky-aside` (desde 992 px) es flex en columna con `max-height: calc(100vh - header - offset - 24px)`. `CartSummary` se parte en `.cart-sum` > cabecera de tienda + `.scroll-list` (las líneas, con scroll propio) + `.aside-foot` (total, «Continuar con el pedido», «Vaciar carrito»), que queda siempre visible al pie. Mismo patrón en el panel lateral (`.dialog-body:has(> .cart-sum)` sin scroll propio; solo la lista se desplaza) y en los asides de `/verifyDelivery` (botón «Enviar pedido» en el pie) y `/check/:id`. El aside de la tienda es ahora la propia tarjeta.
Medición (tienda, sesión u-camila, 1, 5, 10 y 15 líneas): a 1280×720 el aside mide ≤ 568 px y a 1024×768 ≤ 616 px; con scroll a media página el pie queda en 623–675 px (< 720) y 671–723 (< 768); al final de la página, en 457–509 / 506–558. La lista hace scroll interno desde 5 líneas. Panel lateral con 1/10/15 líneas a 1280×720, 390×700 y 360×640: botones a ≤ 700, 680 y 620 px, sin scroll del cuerpo. Checkout con 15 líneas: botón a 675 (720) y 723 (768).

**P2**
1. `html { scroll-padding-top: calc(var(--header-h) + 11px) }` y, con `.subnav`, `+ 46px` (121 px). Medido con foco programático en inicio y tienda (1024×724, scroll suave desactivado): las tarjetas quedan a ≥ 75 px con cabecera de 66 px.
2. Reflujo: botón de usuario sin nombre a < 992 px (padding 8, 44 px de ancho); a ≤ 399 px el botón de búsqueda sale de la cabecera y el cajón de menú lleva su propio campo de búsqueda (`#q-menu`), con padding 8, logotipo 28 px y sin huecos. Los 4 controles de la derecha terminan en x = 295 a 320 px. También se corrigió un desborde a 320 px en inicio con filtros (`.toolbar > .row` con wrap).
3. `[aria-invalid='true']:focus-visible, .is-invalid :focus-visible { outline-color: var(--danger) }` (#a8122f, ≥ 7:1 sobre crema). Comprobado en `/aliado/producto/nuevo` tras «Crear producto»: foco en `#pname`, aro `rgb(168,18,47)`.
4. C1: «Gana N pts» ya no aparece en las tarjetas de producto (queda en el detalle del producto «Gana N puntos por unidad»). En las tarjetas solo quedan agotado, descuento y precio en puntos.
5. A5: todas las ilustraciones de `FoodArt` son formas rellenas (0 `stroke`): hojas, nervios, vapor (volutas rellenas), asas, pajillas, trama de la canasta, fideos. Íconos de cabecera y de cierre de diálogos (campana, bolsa, lupa, menú, flecha, cerrar) sustituidos por piezas propias rellenas y redondeadas (`Glyphs.tsx`), sin lucide.
6. `readImage` pinta fondo blanco antes del JPEG y rechaza archivos > 8 MB con «La imagen pesa X MB; el máximo es 8 MB.»
7. C3/C4: la primera tienda de la lista es destacada (ocupa 2 de 3 columnas, o el ancho completo desde 640 px; miniatura de 148 px, voz en 1,125 rem, fondo del color de su categoría) si hay ≥ 3 resultados. El resumen del panel de aliada pasa de tres tarjetas iguales a una cifra principal en banda de hoja (pedidos en curso) y dos datos secundarios en línea. Hero: «Verduras de Jamundí, café de esta semana y almuerzos del día», sin frase de promesa.

### Verificación (100 % de zoom de CSS en iframes; ventana real con dpr 0,9 solo para el aro)
`tsc --noEmit` y `npm run build` sin errores. Barrido de 18 rutas (las 17 del documento más `/?cat=` y `/tienda/shop-marta` con carrito de 3 líneas) × 360, 320, 390, 768, 1024, 1280 y 1440 px × 3 sesiones (u-camila, u-marta, sin sesión), sembrando `buildSeed()` v4: `contrast-audit.js` 0 fallos, `scrollWidth` ≤ ancho, 0 objetivos < 44 px (excluidos enlaces en párrafo y .sr-only). Diálogos (carrito, menú, producto) abiertos a 320 y 1280: 0 fallos y sin desborde. Primer barrido a 320 detectó el desborde de la barra de filtros (348 px); corregido y repetido.

### Lo que sigue débil
- No se hizo un recorrido con Tab real en las 17 pantallas; el foco se verificó por código en inicio y tienda, y el aro de error en un formulario.
- El patrón de garabatos de marca (`pattern-food.svg`) sigue siendo de trazo fino a 0,11 de opacidad; no se rediseñó (es el activo original) y el script de contraste no lo ve.
- Íconos lucide siguen en el cuerpo (papelera, estrella, mapa, teléfono, verificado, pago); solo la cabecera y el cierre de diálogos son piezas propias.
- Hover/foco de chips, tarjetas y botones no se midieron con barrido automático; los colores son los de la ronda 2, sin cambios.
- `prefers-reduced-motion` y zoom del navegador del 200–400 % no se emularon; el reflujo se probó con iframes de 320/360.
- El destacado de la primera tienda cambia con el orden («Mejor calificadas»): con otro orden destaca otra. Checkout y seguimiento siguen siendo estructuralmente simples.
- Con 1 línea, la lista del panel lateral deja un hueco entre la línea y el total (el pie queda fijo al fondo).

## Ronda 3 — crítico

**Veredicto: NO APROBADA** (0 P0, 1 P1, 85/100). El puntaje supera 80, pero queda un P1 nuevo (foco invisible en los campos de subida de imagen). El P1 de la ronda 2 (aside del carrito) quedó corregido. Método: ventana real de Chrome (viewport 1520×897, dpr 0,9) con Tab real de punta a punta, hover real del ratón y diálogos; iframes del mismo origen para tamaños exactos (1280×720, 1024×768, 1100, 768, 640×360, 390, 360, 320); estado sembrado con `buildSeed()` (SEED_VERSION 4) y sesiones u-camila, u-marta y sin sesión. Barrido automático: 19 rutas × 6 anchos (1280, 1024, 768, 390, 360, 320) × 3 sesiones con `contrast-audit.js` + desborde horizontal + objetivos < 44 px (casillas medidas por su etiqueta: 102×44) + elipsis cortadas. Consola: sin errores (el seguimiento de consola solo empezó a registrar al final).

### Verificado como corregido (con medición)
- **P1 aside del carrito.** Tienda (u-camila, 1/5/10/15 líneas): 1280×720 con scroll al final, «Continuar con el pedido» a 413–457 y «Vaciar carrito» a 465–509; a 1024×768, 461–505 y 513–557; a mitad de página 579–623 / 675 (< 720) y 627–671 / 723 (< 768). La lista hace scroll interno desde 5 líneas. Panel lateral (1/5/10/15 líneas): botones a ≤ 700 px a 1280×720 y ≤ 748 a 1024×768; sin scroll del cuerpo; con Tab real se recorre Cerrar → 10 «Quitar» → «Continuar» → «Vaciar» → vuelve a Cerrar, todos visibles (top 608/660 de 724). Checkout con 15 líneas: «Enviar pedido» a 467–511 (720) y 514–558 (768); a 390×700 y 360×640 al final de la página el botón queda a 388–432 y 329–373. Seguimiento con 15 líneas: pie del aside a 373–509 (720) y 421–557 (768).
- Scroll-padding: `scroll-padding-top` computado 75 px; foco real por Tab en tienda, inicio y checkout: 0 elementos tapados por la cabecera (`elementFromPoint`).
- Reflujo a 360 y 320: 0 desborde en 19 rutas × 3 sesiones; 0 objetivos < 44 px.
- Aro en campo inválido: en el diálogo de producto («Agregar» sin opción) el foco va al radio inválido y el aro es `rgb(168,18,47)`; texto y borde con ícono; 0 fallos de contraste.
- C1: «Gana N pts» = 0 en las 5 tiendas; 0 emojis.
- `readImage`: PNG transparente → píxel de esquina [255,255,255,255] (ya no negro); archivo de 9 MB → «La imagen pesa 9,0 MB; el máximo es 8 MB.»; PDF → «El archivo no es una imagen válida.»; el error se muestra en el formulario.
- Íconos propios (Glyphs.tsx): `aria-hidden`, botones con `aria-label` («Menú», «Buscar», «Notificaciones, 0 sin leer», «Carrito, 3 productos», «Cerrar»), objetivos 44 px, aro visible.
- C3/C4: la tienda destacada es siempre una vip (el orden vip primero la mantiene arriba en «Mejor calificadas», «Menor pedido» y «Menor costo»; con «Menor costo» destaca Huerta). Con 1 o 2 resultados no hay destacado y las tarjetas son normales. Con 3, 4 y 5 resultados a 1520 no hay solapes; a 1100 queda en 2 columnas sin huecos. El resumen del panel (cifra «2 pedidos en curso» en banda de hoja + 2 datos en línea) rompe la rejilla de 3 tarjetas.
- Diálogos con Tab real: producto, carrito, «Entrar a la demo», «Reiniciar demo» (desde la franja y desde /acerca-de-la-demo) atrapan foco, cierran con Esc y devuelven el foco; 0 fallos de contraste con cada uno abierto.
- Hover/foco medidos: chip (hover 6,3–6,7:1; activo 5,5:1), botón primario hover 5,13:1, tarjeta de tienda hover (borde de la categoría, texto ≥ 5,3:1). Aro de foco de 3 px `#0a5a49` visible sobre chips.
- `prefers-reduced-motion`: la regla existe y, inyectada sin media query, deja 0 elementos con animación o transición y `scroll-behavior: auto` (no se pudo emular la preferencia del sistema con las herramientas disponibles).
- Zoom: no hay atajo de zoom disponible; el 200 % se sustituyó por iframes de 640×360 (200 % de 1280×720) y 320×180 (400 %): 0 desborde horizontal.
- Tab real recorrido en: /, /tienda/shop-marta, /verifyDelivery, /check/o-demo-1, /deliveries, /aliado/dashboard, /aliado/catalogo, /aliado/producto/nuevo, /aliado/tiendas/editar, /aliado/orden/o-demo-1, 404 y los diálogos. Orden lógico, objetivos ≥ 44 px, sin elementos tapados; la excepción es P1-1.

### Puntaje
| Criterio | Pts | Nota |
|---|---|---|
| A1 | 7/8 | Cali, barrios, comida y voz en inicio, tienda y carrito vacío; patrón de garabatos visible en hero y bandas. |
| A2 | 7/8 | Comida en hero, chips, tarjetas y producto. |
| A3 | 7/8 | Seis roles de color por categoría, consistentes; fondo crema. |
| A4 | 7/8 | Voz, barrio, oficio, reseñas; no se probó reseña nueva sin barrio. |
| A5 | 6/8 | Ilustraciones e íconos de cabecera/cierre rellenos y coherentes, pero 7–10 íconos lucide de trazo por pantalla de tienda conviven con ellos. |
| B1 | 9/10 | 0 fallos en el barrido y en todos los diálogos; el patrón no entra al script y `.muted` de 14 px sobre él cae a ~4,35:1 en el peor caso. |
| B2 | 7/8 | Sistema uniforme, pero «Subir imagen» no muestra foco. |
| B3 | 5/6 | Acción primaria clara; kanban de 5 columnas con 3 vacías al inicio. |
| B4 | 6/6 | Aside fijo y panel resueltos a 1280×720, 1024×768, 390, 360, 320. |
| B5 | 4/6 | P1-1: foco invisible en 2 formularios; resto del recorrido, trampa y Esc correctos. |
| B6 | 4/4 | Errores con ícono, borde y foco; vacíos ilustrados; esqueletos. |
| C1 | 5/6 | «Gana N pts» eliminado; papelera repetida en cada línea del carrito (10 íconos con 10 líneas). |
| C2 | 5/6 | Concreto; hero con datos. |
| C3 | 3/4 | Inicio y tienda con identidad; checkout y seguimiento siguen siendo formularios estándar bajo una banda de color. |
| C4 | 3/4 | Destacado y panel con ritmo; la lista de productos sigue en tarjetas iguales. |
| **Total** | **85/100** | A 34/40 · B 35/40 · C 16/20 |

### Hallazgos
**P0:** ninguno.

**P1**
1. **Foco de teclado invisible en la subida de imagen.** `/aliado/tiendas/editar` y `/aliado/producto/nuevo` (u-marta): al tabular llega un `input[type=file]` de 1×1 px (`.sr-only`) y su etiqueta `.btn.btn-secondary` «Subir imagen» queda con `outline-style: none` y `box-shadow: none` (con `:focus-visible` verdadero y captura ampliada: sin aro). `app.css` no tiene `:focus-within` ni `:has(input:focus-visible)` para ese caso. Tab muestra una parada sin indicador (WCAG 2.4.7; B5). Esperado: `.btn:has(input:focus-visible)` con el mismo aro `--focus`.

**P2**
1. Íconos lucide de trazo (papelera «Quitar», +/−, mapa, teléfono, verificado) siguen mezclados con las piezas rellenas; en un carrito de 10 líneas hay 10 papeleras idénticas. A5/C1.
2. Patrón de garabatos: el SVG ya trae `opacity: 0.11` y `.textured::before` aplica 0,9/0,7/0,6/0,5 encima (efecto ≈ 0,10 a 0,055). Se ve en hero y bandas, pero sobre `.shop-hero` los textos `.muted` de 14 px («(84)», «Julián Caicedo, tostador») tienen peor caso de 4,35:1 (café) y 4,45:1 (berenjena) contra un trazo; el script de contraste no ve el pseudoelemento.
3. Panel lateral con 1 línea: la lista mide 245 px y deja ~170 px en blanco entre la línea y el total.

**P3**
1. Mensaje de `readImage` con 8 MB + 1 byte: «La imagen pesa 8,0 MB; el máximo es 8 MB.» (redondeo).
2. Con `prefers-reduced-motion` el esqueleto sigue con `animation-iteration-count: infinite` a 0,01 ms (parpadeo en vez de estático).
3. Con 3 o 4 resultados (ej. búsquedas «ca» o «en») a ≥ 1200 px queda un hueco en la última fila tras el destacado.
4. A 200 % con 360 px de alto, las tarjetas de tienda (358–380 px) no caben bajo la cabecera; el borde superior queda recortado al enfocarlas.
5. Al final de la página de seguimiento con 15 líneas, la parte alta del aside queda fuera de pantalla (top −85) aunque el total sigue visible.
6. Aviso de método: la extensión de pruebas inyecta un `<div>` vacío al final de `body`; recibe foco en cada vuelta del Tab y no pertenece a la aplicación.

### Qué intentaría romper si hubiera otra ronda
Reseña nueva sin barrio; Tab real en el panel lateral a 360 px; foco de `.switch` y radios nativos con colores forzados; pedido con opciones largas en el aside de seguimiento; reducción de movimiento emulada por el sistema; zoom real del navegador al 200 %.
