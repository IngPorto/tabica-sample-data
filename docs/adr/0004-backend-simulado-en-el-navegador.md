# ADR-0004: Backend simulado en el navegador (store + localStorage)

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Contexto

Con [ADR-0003](0003-demo-estatica-sin-backend.md) las pantallas siguen necesitando "una API": buscar tiendas, armar un carrito, crear una orden, avanzar sus estados, chatear.

## Decisión

`src/mock/store.ts` implementa un store en memoria con el mismo modelo de datos del backend (`src/mock/types.ts`, derivado de `innoagro-back/src/models`):

- **Estado único** (`DemoState`) persistido en `localStorage` bajo `tabica-demo-state`, con `version`. Si `SEED_VERSION` cambia, se descarta y se resiembra.
- **Lecturas asíncronas con latencia simulada** (120–300 ms) para conservar los estados de carga (`loading-animation`) del diseño original.
- **Mutaciones puras** sobre un clon (`structuredClone`) y notificación a suscriptores; React las consume con `useSyncExternalStore`.
- **Reglas de negocio replicadas en un solo lugar** (totales, descuento, pedido mínimo, puntos cobrados/recompensados, estados, cancelación con devolución de puntos), en lugar de repartidas entre cliente y servidor como en el original.
- **Sesión simulada**: dos perfiles de ejemplo (cliente y aliado) sin contraseñas.

## Consecuencias

- La demo funciona sin red y es reproducible; "Reiniciar demo" restaura el seed.
- El estado puede crecer en `localStorage`; si la cuota falla, la demo sigue en memoria.
- Los selectores de `useDemo` deben devolver referencias estables (no `filter` directo): se filtra con `useMemo` en el componente.
