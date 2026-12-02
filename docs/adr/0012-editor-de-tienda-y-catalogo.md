# ADR-0012: Editor de tienda y catálogo del aliado

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Contexto

La primera fase solo permitía al aliado gestionar pedidos. En el sistema original, administrar la tienda era lo más grande del front (`aliado/tiendas/[id_shop]`, `aliado/producto/[id]`, `aliado/opcionproducto/[id]`, `aliado/grupo/[id]`) y es parte central de la propuesta a las tiendas.

## Decisión

El panel del aliado tiene tres pestañas (`AdminShell`):

| Ruta | Qué hace |
|---|---|
| `/aliado/dashboard`, `/aliado/orden/:id` | Pedidos por estado y gestión de cada orden (ya existía) |
| `/aliado/catalogo` | Secciones (crear, renombrar, ocultar, reordenar, eliminar si están vacías) y productos con precio, descuento, disponibilidad y unidades editables en línea |
| `/aliado/producto/:id` (`nuevo` para crear) | Datos básicos, imagen, precio, descuento, inventario, puntos de recompensa y **opciones configurables** (preguntas obligatorias, opcionales o de selección múltiple con máximo; alternativas con costo adicional y disponibilidad) |
| `/aliado/tiendas/editar` | Nombre, imagen, descripción, categorías, pedido mínimo, rango de precios, dirección, teléfono, WhatsApp e Instagram |

Decisiones de detalle:
- Las **condiciones** del sistema original (productos tipo `complement` enlazados desde `ProductCondition`) se modelan como opciones embebidas en el producto: mismo resultado para el cliente, mucho menos código y sin la indirección de productos auxiliares. Se pierde el reuso de una opción entre productos.
- Borrar una sección con productos se bloquea con un mensaje. Borrar un producto no altera los pedidos existentes, porque las órdenes guardan una copia (como en el original).
- La validación se hace en el cliente con mensajes junto al campo.
- Las imágenes subidas se reducen en el navegador (hasta 480 px, JPEG 0,78) para caber en `localStorage`.
- Los cambios del aliado se reflejan al instante en la vista de cliente del mismo navegador.

## Consecuencias

- Se puede mostrar la administración completa sin backend. Limitaciones: sin multiusuario, sin reordenar productos dentro de una sección y sin alta de nuevas tiendas.
- El estado crece con las imágenes subidas; «Reiniciar demo» lo limpia.
