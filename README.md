# Tabica — demo con datos de ejemplo

Reconstrucción estática de **Tabica** (nombre clave *innoagro*), un marketplace de alimentos saludables a domicilio en Cali, para mostrar su experiencia de usuario sin servidores, cuentas ni pagos. Todo lo que ves es **ficticio** y se guarda solo en tu navegador.

## Qué se puede probar

- Explorar tiendas, filtrar por categoría, ordenar y buscar.
- Abrir un producto, elegir sus opciones, añadirlo al carrito y enviar el pedido.
- Seguir el pedido («Simular avance»), chatear con la tienda y dejar una reseña.
- Entrar como tienda aliada (`/aliado`): mover pedidos entre estados, editar el catálogo (secciones, productos, opciones, disponibilidad) y los datos de la tienda.

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + build a dist/
```

## Estructura

```
docs/adr/        decisiones de arquitectura (empieza por el índice)
src/mock/        backend simulado: tipos, seed y store (localStorage)
src/pages/       pantallas (mismas rutas que el sitio original)
src/components/  layout, paneles, cabecera y pie
src/styles/      app.css (sistema de diseño propio)
public/          logotipos y fuente Inter
```

## Despliegue

Publicado en **https://tabica-demo.web.app** (Firebase Hosting, proyecto `sandbox-a806a`, sitio `tabica-demo`). Para redesplegar: `npm run build && firebase deploy --only hosting:tabica`. Detalle en [ADR-0009](docs/adr/0009-despliegue-firebase-hosting.md). No hay secretos en este repositorio ([ADR-0010](docs/adr/0010-hallazgos-de-seguridad-en-el-codigo-original.md)).
