# ADR-0009: Despliegue en Firebase Hosting (multi-sitio)

- **Estado:** Aceptada — desplegado en https://tabica-demo.web.app
- **Fecha:** 2026-12-02

## Contexto

El destino es Firebase Hosting, en el proyecto `sandbox-a806a`. En ese mismo proyecto se desplegará más adelante Nuque, así que cada demo necesita su propio sitio.

## Decisión

- **Un sitio de Hosting por demo** dentro del proyecto `sandbox-a806a`. Tabica usa el sitio `tabica-demo` (https://tabica-demo.web.app). El sitio por defecto `sandbox-a806a` (https://sandbox-a806a.web.app) queda libre para una portada o para Nuque.
- **Deploy target `tabica`** → sitio `tabica-demo`, declarado en `firebase.json` (`"target": "tabica"`) y en `.firebaserc`. Así `firebase deploy` desde este repo nunca publica en otro sitio del proyecto.
- **`.firebaserc` se versiona** (reemplaza la decisión inicial de ignorarlo): el ID del proyecto y los targets no son secretos y son necesarios para el multi-sitio. Se eliminó `.firebaserc.example`.
- `firebase.json`: `public: dist`, `rewrites` de `**` a `/index.html` (SPA). Cabeceras:
  - `**` → `Cache-Control: no-cache` (HTML, imágenes y fuentes se revalidan con ETag; un despliegue se ve de inmediato) y `X-Content-Type-Options: nosniff`.
  - `/assets/**` → `public, max-age=31536000, immutable` (bundles con hash). Verificado que esta regla prevalece sobre `**` para esos archivos.
  - Nota: Firebase usa RE2 en `regex`, sin *lookahead*; por eso se usan dos reglas glob.
- `<meta name="robots" content="noindex">`: es una demo, no debe competir con el sitio real en buscadores.

Desplegar:

```bash
npm install
npm run build                                   # tsc + vite build -> dist/
firebase deploy --only hosting:tabica           # usa .firebaserc (sandbox-a806a)
```

## Para Nuque (más adelante)

```bash
firebase hosting:sites:create nuque-demo --project sandbox-a806a
firebase target:apply hosting nuque nuque-demo   # en el repo de Nuque
# firebase.json de Nuque: "hosting": { "target": "nuque", ... }
firebase deploy --only hosting:nuque
```

## Consecuencias

- Hosting estático dentro de la cuota gratuita (Spark) del proyecto; cada sitio tiene su `*.web.app` y puede tener dominio propio.
- Los sitios comparten proyecto (cuotas, facturación y permisos IAM): quien pueda desplegar en uno puede desplegar en los demás.
- Una futura integración continua (GitHub Actions → `firebase deploy`) necesitará una cuenta de servicio del autor como secreto del repositorio; no se configura aquí.
