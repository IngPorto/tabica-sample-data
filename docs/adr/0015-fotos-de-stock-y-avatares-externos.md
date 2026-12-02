# ADR-0015: Foto de portada de Pexels y avatares de pravatar.cc

- **Estado:** Aceptada
- **Fecha:** 2026-12-02
- **Ajusta:** [ADR-0007](0007-datos-ficticios-e-imagenes-propias.md), [ADR-0014](0014-assets-generados-con-higgsfield.md)

## Contexto

El autor pidió un nivel más de realismo y profesionalidad: fotos reales en lugar de iniciales para los usuarios y una fotografía en lugar de la escena ilustrada del hero.

## Decisión

1. **Avatares de usuario** con [pravatar.cc](https://pravatar.cc) por *Direct Image ID* (`https://i.pravatar.cc/150?img=N`, fotos CC0), elegidos a mano para que sean naturales y coherentes con cada perfil, evitando gafas de sol, muecas, fotos en blanco y negro y rostros que parecen de personas conocidas:

   | Usuario | ID |
   |---|---|
   | Camila Rojas (clienta) | 44 |
   | Marta Villegas (dueña de Cocina de Doña Marta) | 35 |
   | Andrés R. | 13 |
   | Lucía M. | 32 |
   | Jorge T. | 17 |

   Se guardan en `User.image` del seed (`avatar(nombre)` en `src/mock/seed.ts`) y se muestran en la cabecera, el selector de entrada, las reseñas y el detalle del pedido del aliado. `Thumb` vuelve a las iniciales de color si la imagen no carga (`onError`), y usa `loading="lazy"` y `referrerPolicy="no-referrer"`.
2. **Hero** con la foto *Toma de cerca de frutas y verduras frescas en una mesa de madera* de **Engin Akyurt** en Pexels (ID 6465178), elegida entre los resultados de «healthy food» por encajar con la paleta cálida (madera, rojos, verdes, amarillos) y el tema de mercado. Se sirve con `srcset` (640/1260/1880 px), `aspect-ratio` 3:2, texto alternativo descriptivo y crédito visible con enlace a la foto. La escena ilustrada `public/art/scene-hero.svg` queda sin uso en el repositorio.
3. Las ilustraciones de producto, categorías y estados vacíos (ADR-0014) se mantienen.

## Consecuencias

- **Archivos locales (actualización):** a pedido del autor, las 5 fotos de avatar (150 × 150) y la foto del hero en 640, 1260 y 1880 px se descargaron y se sirven desde `public/images/avatars/` y `public/images/hero/` (≈ 456 KB). La demo sigue siendo autocontenida y no depende de pravatar ni de Pexels en tiempo de ejecución. `SEED_VERSION` 7.
- Licencias: pravatar sirve fotos CC0; la licencia de Pexels permite uso gratuito y no exige atribución, pero se acredita al fotógrafo de todas formas.
- Las caras son de personas reales que no son las nombradas en la demo; la página «Acerca de» lo aclara.
- Verificado: `tsc` y build en verde; en 8 rutas × 2 anchos × 2 sesiones, 0 fallos de contraste, 0 desbordes y 0 imágenes rotas (216 imágenes, 24 avatares).
