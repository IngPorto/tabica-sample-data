# ADR-0010: Hallazgos de seguridad en el código original y regla de "cero secretos"

- **Estado:** Aceptada — **requiere acción del autor sobre los repos originales**
- **Fecha:** 2026-12-02

## Contexto

Al estudiar `innoagro-back` e `innoagro-front` se encontraron credenciales y malas prácticas en el código. No se reproducen aquí los valores; solo dónde están.

## Hallazgos

1. **`innoagro-back/src/config.json` está versionado** (el `.gitignore` solo excluye `node_modules`). Contiene cadenas de conexión a MongoDB (prod/dev/local), `SECRET_SALT` (firma de los JWT) e identificadores de tipos de usuario. Aunque se borre, **sigue en el historial de git**.
2. **`innoagro-back/src/api-routes/epayco_purchase_hook.js`** tiene incrustados el `p_cust_id_cliente` y la `p_key` de ePayco.
3. **`innoagro-front/components/ThirdPartyScripts.js`** incrusta una API key de Google Maps sin restricciones evidentes en el código.
4. `index.js` usa un secreto de sesión por defecto escrito en el código (valor omitido aquí) si no hay variable de entorno.
5. El webhook de ePayco acepta el POST sin verificar la firma de la transacción (se confía en `x_cod_response` del cuerpo), lo que permitiría acreditar puntos con una petición falsificada.
6. Varias rutas de actualización exigen solo un JWT válido (no rol ni propiedad del recurso), como reconoce un comentario del propio código; los totales de la orden los calcula el cliente.

## Decisión

- **La demo no contiene ninguno de esos valores** ni los lee: no se copió `config.json`, no hay claves, no hay llamadas de red a terceros, y el repositorio nuevo no debe incluir `.env` (ya está en `.gitignore`).
- Se recomienda al autor, sobre los repos originales: **rotar** las credenciales de MongoDB, ePayco y Google Maps y el `SECRET_SALT`; restringir la API key por dominio; sacar `config.json` del control de versiones y, si el repositorio fue o será público, limpiar el historial (`git filter-repo`) además de rotar.
- Antes de publicar los repos originales, no hacerlos públicos sin hacer lo anterior.

## Consecuencias

- La demo se puede publicar sin riesgo de filtrar accesos.
- La rotación en los repos originales queda como tarea del autor; no se modificó nada en ellos.
