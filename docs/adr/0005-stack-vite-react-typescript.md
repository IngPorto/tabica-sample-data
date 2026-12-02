# ADR-0005: Stack — Vite + React 18 + TypeScript + React Router

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Contexto

El front original usa Next.js 9.4 y React 16 (2020), con `@zeit/next-css`, `server.js` con Express y `express-sslify`. Está abandonado, no instala limpio con Node actual y su razón de ser (SSR + servidor propio) desaparece al ser estático. Reutilizar tal cual implicaría mantener dependencias vulnerables.

## Decisión

- **Vite 5 + React 18 + TypeScript** con `react-router-dom` 6; build a `dist/` para Firebase Hosting.
- Interfaz con CSS propio ([ADR-0011](0011-rediseno-responsive-y-ux.md)) e íconos `lucide-react`. (La primera versión usaba Bootstrap 4, Font Awesome y animate.css para conservar `main.css`; se retiraron.)
- Los paneles tipo modal (carrito, búsqueda, login, menú), que en el original dependían de jQuery y de manipular el DOM con `classList`, pasan a estado de React.
- Se mantienen las rutas del original: `/`, `/tienda/:id`, `/verifyDelivery`, `/check/:id`, `/deliveries`, `/aliado`, `/aliado/dashboard`, `/aliado/orden/:id`.

Alternativa descartada: migrar a Next.js actual con `output: 'export'`. Añade un framework de servidor que no se usa; el sitio personal ya demuestra ese camino y aquí no aporta.

## Consecuencias

- Sin jQuery, Popper ni scripts de terceros en tiempo de ejecución.
- Hay que declarar un `rewrite` a `index.html` en Firebase para las rutas del SPA ([ADR-0009](0009-despliegue-firebase-hosting.md)).
