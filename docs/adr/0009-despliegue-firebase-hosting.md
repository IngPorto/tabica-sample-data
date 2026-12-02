# ADR-0009: Despliegue en Firebase Hosting

- **Estado:** Aceptada (despliegue pendiente: requiere el repositorio y un proyecto Firebase del autor)
- **Fecha:** 2026-12-02

## Contexto

El destino acordado es Firebase Hosting. El autor creará primero el repositorio en GitHub y después lanzará el sitio.

## Decisión

- `firebase.json`: `public: dist`, `rewrites` de `**` a `/index.html` (SPA), caché inmutable de un año para `/assets/**` (los archivos llevan hash) y `no-cache` para `index.html`.
- **No se versiona `.firebaserc`** (está en `.gitignore`); se incluye `.firebaserc.example` con el project id como placeholder, para no atar el repo a un proyecto concreto.
- `<meta name="robots" content="noindex">`: es una demo, no debe competir con el sitio real en buscadores.

Pasos de lanzamiento (los ejecuta el autor):

```bash
npm install
npm run build            # tsc + vite build -> dist/
npm i -g firebase-tools
firebase login
cp .firebaserc.example .firebaserc   # y editar el project id
firebase deploy --only hosting
```

## Consecuencias

- Hosting estático gratuito dentro de la cuota de Firebase; dominio `*.web.app` por defecto, dominio propio opcional.
- Una futura integración continua (GitHub Actions → `firebase deploy`) necesitará un secreto del autor; no se configura aquí.
