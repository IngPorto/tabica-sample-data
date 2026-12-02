# ADR-0003: Demo 100 % estática, sin backend

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Contexto

El objetivo es publicar Tabica en Firebase Hosting **solo como referencia de cómo se ve y cómo se usa** (experiencia de usuario), no como servicio operativo. El sistema original necesita un servidor Node, MongoDB, sesiones, Socket.IO y credenciales de terceros; mantenerlo vivo costaría dinero y expondría datos y claves sin aportar nada a una demo.

Alternativas consideradas:

1. **Redesplegar front y back** (Cloud Run + MongoDB Atlas). Fiel, pero con costo continuo, superficie de ataque y datos que habría que sembrar y proteger.
2. **Firebase (Firestore + Functions)** reescribiendo el back. Mucho trabajo para un resultado que el visitante no distingue.
3. **Sitio estático con backend simulado en el navegador.** Sin costo operativo, sin secretos, sin datos personales.

## Decisión

Opción 3. La aplicación es un sitio estático que se sirve desde Firebase Hosting. Toda la "API" vive en el navegador ([ADR-0004](0004-backend-simulado-en-el-navegador.md)).

## Consecuencias

- Costo operativo ≈ 0 y nada que mantener ni parchear en servidor.
- No hay multiusuario real: el "otro lado" (tienda, repartidor) se simula ([ADR-0008](0008-alcance-y-simulaciones.md)).
- El estado es por navegador: cada visitante parte del mismo seed y puede reiniciarlo.
