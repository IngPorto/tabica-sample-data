# Identidad de Tabica: brief para el rediseño estético

## Qué es Tabica
Un mercado de barrio en pantalla: alimentos de productores y cocinas de Cali, pedidos a tiendas con nombre y cara, entrega a domicilio sin costo. Marca original: logotipo verde con la etiqueta «Cali, CO», verde `#2eb89c`, patrón de garabatos de comida de fondo, amarillo `#fccf42` para los puntos, banner verde claro `#ebfbd2`, fotografía de comida y de agricultores.

## Qué se perdió en la versión «sobria» (v2)
El rediseño resolvió usabilidad y accesibilidad pero dejó una interfaz gris, intercambiable con cualquier app de gestión:
1. **Color:** fondo gris, un solo verde oscuro, sin acentos. La comida y las tiendas no tienen color propio.
2. **Comida ausente:** los marcadores de imagen son monogramas y un ícono suelto; no se ve un tomate, una taza, un plato.
3. **Personas ausentes:** tiendas y clientes son iniciales sobre gris; no hay voz, oficio ni lugar.
4. **Sin textura de marca:** se eliminó el patrón de garabatos y el banner con vida.
5. **Defectos:** diálogos con texto claro ilegible (heredaban estilos de la franja oscura; corregido con portal), botones con diseños inconsistentes.

## Dirección
**Cálido, terroso y con comida a la vista**, sin caer en plantilla genérica. Criterio: *si tapo el logotipo, debo saber que es un mercado local de comida de Cali.*

### Paleta (propuesta de partida; el diseñador puede afinarla, no empobrecerla)
- Fondo: crema cálido (no gris), p. ej. `#fbf7ee`; superficies blancas cálidas.
- Marca: verde Tabica. Texto/botones sobre blanco deben usar la variante accesible (≥ 4,5:1); el verde brillante original se usa en superficies grandes y detalles, nunca como color de texto pequeño.
- Acentos con función: **tomate/terracota** (acción secundaria, ofertas, platos), **amarillo sol** `#fccf42` (puntos, destacados), **hoja** claro `#ebfbd2` (banners, estados ok), **café** (café, conservas).
- Un color propio por categoría (verdura, café, pasta, bebida, conservas, platos), usado de forma consistente en chips, marcadores de imagen y detalles de tienda.

### Comida y lugar
- Sin fotos ni emojis. Se dibujan **ilustraciones vectoriales propias**, planas y sencillas (2–3 colores por pieza, formas geométricas): tomate, hoja, taza de café, plato/olla, pasta, botella/jugo, frasco, canasta, pan/arepa. Un solo estilo coherente, como componentes SVG reutilizables.
- Las ilustraciones de comida aparecen **en el primer viewport** de inicio, tienda y carrito vacío, y como marcador de imagen de producto (según categoría).
- Reutilizar el patrón de garabatos original (`public/images/pattern-food.svg`) con baja opacidad como textura en cabecera/hero y estados vacíos.

### Humanidad
- Cada tienda tiene **voz**: una frase en primera persona o un dato de oficio («Cocino desde las 6 a. m. con lo que llega de la plaza»), barrio y desde cuándo. Se agrega al seed de forma natural, sin slogans.
- Las personas (clientes, dueña) tienen avatares de color con iniciales; las reseñas muestran nombre, barrio y producto pedido.
- Microcopy cercano y concreto, sin exclamaciones vacías ni jerga de marketing. Se mantiene el voseo neutro colombiano («tú»).

### Lo que NO se pierde (buenas prácticas)
Diálogos accesibles (portal, foco, Esc), contraste AA, objetivos ≥ 44 px, etiquetas, errores junto al campo, layout responsive de 2 columnas, `prefers-reduced-motion`. El color y la ilustración se suman a la jerarquía; no la reemplazan.

### Anti-slop (qué evitar)
Degradados morados o «aurora», tarjetas con sombras difusas y píldoras de adorno, emojis como ilustración, íconos de línea idénticos en todo, titulares con superlativos, simetría perfecta sin intención, texto centrado en todas partes.
