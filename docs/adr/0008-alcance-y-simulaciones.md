# ADR-0008: Alcance de la demo y qué se simula

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Contexto

Reproducir todo el sistema es innecesario para una referencia de UX y arriesgado (pagos, mensajería, claves). Hay que decidir qué entra, qué se simula y qué queda fuera, y decirlo en la propia demo.

## Decisión

| Capacidad | Original | Demo |
|---|---|---|
| Catálogo, búsqueda, orden, categorías | API + MongoDB | **Reproducido** (store local) |
| Producto con condiciones (obligatorias/opcionales/múltiples) | Sí | **Reproducido** |
| Carrito de una sola tienda, pedido mínimo | Sí | **Reproducido** |
| Puntos (costo, recompensa, saldo) | Sí | **Reproducido** (recompensa al entregar; devolución al cancelar) |
| Flujo de estados de la orden | Tienda/repartidor en vivo | **Simulado**: el aliado avanza estados desde su panel, o el cliente usa «Simular avance» |
| Chat cliente–tienda | Socket.IO | **Simulado**: la tienda responde con un mensaje de cortesía |
| Notificaciones | Socket.IO + sonido | **Reproducido** sin sonido ni WebSocket |
| Pagos (Nequi, ePayco) | Reales | **Simulado**: se elige el método, no se cobra |
| Mapas y geolocalización | Google Maps | **Omitido**: direcciones guardadas y un placeholder |
| SMS al aliado, recuperación de contraseña, PQRS | Sí | **Omitido** |
| Edición de tienda y de catálogo (secciones, productos, opciones, disponibilidad, imagen) | Sí | **Reproducido** ([ADR-0012](0012-editor-de-tienda-y-catalogo.md)) |
| Registro de nuevas tiendas | Sí | **Omitido** |
| Repartidor y pantallas `verifyDelivery`/`check` de reparto | Sí | **Omitido** como rol; se conserva la ruta de seguimiento del cliente |

La demo avisa de forma visible (banner permanente, página "Acerca de la demo", placeholders de mapa y pie) que es una demostración con datos de ejemplo.

## Consecuencias

- El recorrido comprador → tienda → entrega → reseña se puede probar completo con una sola persona.
- El editor de tienda y catálogo se agregó en una segunda fase ([ADR-0012](0012-editor-de-tienda-y-catalogo.md)).
