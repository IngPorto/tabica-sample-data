# ADR-0001: Registrar las decisiones de arquitectura como ADRs

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Contexto

Esta carpeta nace de reconstruir Tabica como una demo de referencia. Las decisiones (qué se conserva, qué se simula, por qué cambia el stack) se perderían si solo quedaran en el código o en una conversación.

## Decisión

Cada decisión relevante se documenta en `docs/adr/NNNN-titulo.md` con el formato: **Estado, Fecha, Contexto, Decisión, Consecuencias**. Los ADRs se escriben en español. Una decisión reemplazada no se borra: se marca `Reemplazada por ADR-XXXX`.

## Consecuencias

- El avance queda documentado en orden cronológico y se puede revisar en el repositorio.
- Hay un pequeño costo de escritura por cada cambio de rumbo, aceptado a cambio de trazabilidad.
