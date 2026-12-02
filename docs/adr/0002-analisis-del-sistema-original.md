# ADR-0002: Análisis del sistema Tabica original (innoagro-front + innoagro-back)

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Contexto

Tabica (nombre clave *innoagro*) fue un marketplace de alimentos saludables a domicilio en Cali. El contexto de la aplicación está repartido entre dos repositorios, que solo se entienden juntos:

| Repo | Rol | Stack |
|---|---|---|
| `innoagro-front` | Sitio web (clientes y aliados) | Next.js 9.4 (SSR con `server.js` + Express), React 16, Bootstrap 4 por CDN, jQuery, Font Awesome, axios, socket.io-client, Google Maps, ePayco checkout |
| `innoagro-back` | API REST + tiempo real | Node + Express 4, Mongoose 5 sobre MongoDB, `express-session` + `connect-mongo`, JWT, Socket.IO 2, Cloudinary (imágenes), `multer` |

Despliegue original: ambos en Heroku (`tabica-back.herokuapp.com`, `tabica.co`). El front decide la URL del API con `NODE_ENV`.

### Actores y roles

`UserType`: `client` (compra), `shop` (aliado, administra tienda), `deliverer` (repartidor), y de soporte `aux`, `tech`, `admin`. Un usuario tiene `type: []` y el middleware `authJwt` (`verifyToken`, `isShop`, `isAdmin`, `isSelfUpdate`) autoriza por rol. El inicio de sesión es por **teléfono + contraseña**; hay sesión de servidor (cookie) y token JWT en `x-access-token` para el cliente.

### Modelo de datos (Mongoose)

Relaciones por `uuid` (string), no por `ObjectId`; las consultas arman los "joins" con `$lookup` (campos `shopDetails`, `userDetails`, etc.).

- **Shop**: nombre, imagen, descripción, categorías, grupos, `average_products_cost` (1–3 → `$`/`$$`/`$$$`), `minimum_delivery_cost`, calificaciones (global, calidad, velocidad, expectativa), ubicación, `verified`, `vip`, redes sociales, `owners`.
- **Group**: sección del catálogo de una tienda (p. ej. "Almuerzos").
- **Product**: precio, `discount` (0–1), inventario, `product_type` (`catalog` visible / `complement` solo como opción), y tres campos de **puntos**: `points_cost` (se paga con puntos), `points_reward` (se gana al comprar), `points_budget` (tope de puntos que la tienda regala).
- **ProductCondition**: "condición" de un producto = grupo de opciones (`required`, `selectable_quantity`: 1 = única, >1 = máximo). Las opciones son otros productos (complementos).
- **Order**: *copia congelada* de los productos y estados al momento de crear la orden (para que cambios posteriores del catálogo no la alteren), ubicación de entrega, fecha, método de pago (efectivo / Nequi / ePayco), `paid`, totales, puntos cobrados y de recompensa, `states[]`, `finished` (ya respondió la encuesta).
- **OrderState**: `received → preparing → ready → onroad → delivered`, más `cancelled`. Cada uno con `status` (`pending`/`in_progress`/`done`) y `closing_time`.
- **Comment** (reseña con 3 puntajes), **ChatMessage** (por orden), **Location**, **Category**, **PQRS**, **Purchase** (registro crudo del webhook de pago), **RecoveryToken** (recuperación de contraseña).

### Flujos principales

1. **Descubrir**: `GET /search?source=shop&q=…` con ordenamientos (`sgr`, `smdc`, `sapc`, `svip`); las tiendas `vip` se priorizan. `/search` tiene ~12 fuentes (`product`, `usersorders`, `receivedorders`, `orderspreparinginshop`, …).
2. **Comprar**: el producto se configura en `DetallesItem` (condiciones + instrucciones + cantidad) → `Car` (carrito de **una sola tienda**, guardado en sesión del servidor vía `/api/car`) → `CarroCompras` valida el pedido mínimo → `verifyDelivery` (punto de entrega, fecha, método de pago, validación de puntos) → `POST /api/order`.
3. **Seguir**: `check/[id_delivery]` muestra estados y chat. El tiempo real va por Socket.IO (`order:created`, `order:update:state`, `chat:new:message`, `notification:new`); el servidor también persiste la notificación en `user.notifications` y el front reproduce un sonido.
4. **Operar (aliado)**: `/aliado/dashboard` (órdenes por tienda), `/aliado/orden/[id]` (aceptar, preparar, entregar, rechazar), `/aliado/tiendas/[id]` (editor completo de tienda, ~100 KB), `/aliado/producto/[id]`, `/aliado/opcionproducto/[id]`, `/aliado/grupo/[id]`, `/aliado/ventas`.
5. **Monetización propia**: puntos (`1 pt ≈ $20`); webhook `epayco_purchase_hook` acredita puntos (`points_purchase`) o verifica una tienda y regala 30.000 pts (`shop_verification`). SMS a administradores al crear una orden (`sms_gateway`).

### Observaciones de calidad (relevantes para decidir qué reproducir)

- El front mezcla "clases controladoras" (`classes/*.js`, una por entidad, con axios) y páginas gigantes (hasta 100 KB). La lógica de negocio (totales, puntos, recompensa) vive en el **cliente** (`Car.js`) y el servidor la acepta tal cual (campos `subtotal`, `total`, etc. "calculados en el front").
- `utils/ejemplo*.js` ya contenía datos de ejemplo, pero con URLs externas de terceros (S3, Freepik, Unsplash) e IDs aleatorios.
- Varias rutas PUT dicen en un comentario que "deberían validar que quien las ejecuta es administrador".
- Seguridad: ver [ADR-0010](0010-hallazgos-de-seguridad-en-el-codigo-original.md).

## Decisión

Se toma este análisis como **fuente de verdad del dominio** para la demo: se conservan los nombres de entidades, campos, estados, rutas del front y reglas visibles (pedido mínimo, condiciones obligatorias/opcionales, descuentos, puntos, flujo de estados). No se porta la arquitectura técnica.

## Consecuencias

- La demo es trazable contra el sistema real (mismos nombres de campo y de ruta).
- Lo que se omite (mapas, SMS, ePayco, Cloudinary, repartidores, PQRS, recuperación de clave) queda explícito en [ADR-0008](0008-alcance-y-simulaciones.md).
