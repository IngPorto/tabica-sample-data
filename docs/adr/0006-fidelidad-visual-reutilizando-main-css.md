# ADR-0006: Fidelidad visual reutilizando main.css y los assets originales

- **Estado:** Reemplazada por [ADR-0011](0011-rediseno-responsive-y-ux.md)
- **Fecha:** 2026-12-02

## Contexto

La demo existe para mostrar **cómo se ve y se siente** Tabica. Reescribir el CSS (~28 KB, con la identidad de marca: verde Tabica `#2eb89c`, tipografías Inter/WorkSans/Dosis, patrón de fondo) daría una versión "parecida", no la real.

## Decisión

- `src/styles/main.css` es una **copia sin cambios** del `main.css` original. Las pantallas reusan sus clases (`tienda-card`, `shop-seccion-item`, `modal-movil`, `btn-cyan-tabica`, …).
- Lo que no existía en el original (stepper de estados, kanban del panel de aliado, banner de demo, placeholder de mapa) está en `src/styles/demo.css`, separado para que se vea qué es nuevo.
- Se copian solo los assets de marca y UI necesarios (`tabica-*.svg`, patrones, íconos, Nequi, fuentes). **No** se copian: librerías de terceros vendorizadas (`intl-tel-input`, `leaflet`), imágenes de marketing de terceros, ni claves.
- Los paneles dependen de reglas `#id { visibility: hidden }` del CSS original; el estado abierto/cerrado se aplica con estilo en línea.

## Consecuencias

- Fidelidad alta con poco código.
- Heredamos deuda del CSS original (selectores por id, media queries anidadas); no se refactoriza en esta fase.
