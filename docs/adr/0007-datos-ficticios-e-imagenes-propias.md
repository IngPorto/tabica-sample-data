# ADR-0007: Datos 100 % ficticios e imágenes generadas localmente

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Contexto

Los datos de ejemplo del original (`utils/ejemplo*.js`, `initialDBSetup.js`) apuntan a imágenes de terceros (S3 de otra empresa, Freepik, Unsplash, Iconfinder) y a tiendas reales. Esas URLs pueden desaparecer o tener restricciones de uso, y las tiendas reales no autorizaron aparecer en una demo pública. Además, nada de lo publicado puede contener datos personales de usuarios reales.

## Decisión

- Tiendas, productos, personas y reseñas son **inventadas** (`src/mock/seed.ts`): 5 tiendas, 8 grupos, 23 productos (con condiciones obligatorias, opcionales y de selección múltiple, descuentos, puntos y un producto agotado), 10 reseñas y 3 órdenes en distintos estados.
- Los teléfonos son del tipo `300 000 00xx` y se rotulan "demo". Los perfiles de ejemplo son Camila Rojas (clienta) y Marta Villegas (dueña de una tienda).
- **No hay fotos.** La primera versión usaba SVG con emojis sobre degradados; se retiraron por parecer material genérico de plantilla. Ahora cada tienda, producto y persona muestra un marcador neutro (monograma o ícono de categoría sobre un tono apagado). El aliado puede subir su propia imagen desde el editor; se reduce a JPEG de hasta 480 px y se guarda en `localStorage`.
- Las fechas de reseñas y órdenes son relativas al momento de sembrar ("hace 2 días"), para que la demo no parezca vieja.

## Consecuencias

- Sin dependencias de URLs externas ni problemas de derechos o privacidad.
- La demo es visualmente sobria; si se quiere realismo, habrá que producir o licenciar fotos propias y cargarlas con el editor.

## Revisión (2026-12-02): texto de los datos de ejemplo

Se reescribieron las descripciones de tiendas y productos para evitar lenguaje promocional genérico («sin químicos», «100 % natural», «ideal para…») y las reseñas para que sean específicas y desiguales (hay de 3 y 4 estrellas con una queja concreta, no solo elogios). Los perfiles dejaron de llevar «(demo)» en el nombre: la aclaración vive en el selector de acceso. Se eliminó texto que explicaba el dato dentro del dato (por ejemplo, «así se ve un producto sin stock»). Versión del seed: 2.
