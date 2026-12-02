/**
 * Ilustraciones de comida de Tabica. Generadas con Higgsfield (gpt_image_2_6, salida SVG) a partir de un
 * mismo prompt de estilo: formas planas y rellenas, sin trazo ni degradados, paleta de app.css.
 * Viven en public/art/ (ver docs/adr/0014). Son decorativas (aria-hidden); el nombre accesible lo pone
 * el contenedor. La API (FoodArt, ArtKind, artFor, catClass) es la misma de la versión dibujada a mano,
 * así que las páginas no cambian.
 */

export type ArtKind =
  | 'tomato' | 'leaf' | 'carrot' | 'avocado' | 'basket' | 'cup' | 'bag' | 'pot' | 'bowl' | 'pasta'
  | 'arepa' | 'bottle' | 'jar' | 'glass' | 'dried' | 'soup' | 'fruit' | 'smoothie'
  // variantes que antes se resolvían con un color de acento
  | 'bag-coffee' | 'bag-cacao' | 'bag-panela' | 'jar-tomato' | 'jar-coconut' | 'jar-jam'
  | 'bottle-aguapanela' | 'bottle-kombucha'
  // escenas
  | 'scene-hero' | 'empty-cart' | 'no-orders' | 'no-results'

const FILE: Record<ArtKind, string> = {
  tomato: 'tomato', leaf: 'leaf', carrot: 'carrot', avocado: 'avocado', basket: 'basket', cup: 'cup',
  pot: 'pot', bowl: 'bowl', pasta: 'pasta', arepa: 'arepa', glass: 'glass', dried: 'dried', soup: 'soup',
  fruit: 'fruit', smoothie: 'smoothie',
  bag: 'bag-coffee', 'bag-coffee': 'bag-coffee', 'bag-cacao': 'bag-cacao', 'bag-panela': 'bag-panela',
  jar: 'jar-tomato', 'jar-tomato': 'jar-tomato', 'jar-coconut': 'jar-coconut', 'jar-jam': 'jar-jam',
  bottle: 'bottle-aguapanela', 'bottle-aguapanela': 'bottle-aguapanela', 'bottle-kombucha': 'bottle-kombucha',
  'scene-hero': 'scene-hero', 'empty-cart': 'empty-cart', 'no-orders': 'no-orders', 'no-results': 'no-results',
}

export const artSrc = (kind: ArtKind) => `/art/${FILE[kind]}.svg`

/** `accent` se conserva por compatibilidad; las variantes de color ahora son piezas propias. */
export function FoodArt({ kind, size = 64, className }: { kind: ArtKind; accent?: string; size?: number | string; className?: string }) {
  return <img className={className ? `food-art ${className}` : 'food-art'} src={artSrc(kind)} width={size} height={size} alt="" aria-hidden="true" draggable={false} decoding="async" />
}

// ───────── qué ilustración corresponde a cada cosa ─────────
const CATEGORY_ART: Record<string, ArtKind> = {
  verdura: 'leaf', cafe: 'cup', pasta: 'pasta', bebida: 'bottle', conservas: 'jar', platos: 'pot',
}

const PRODUCT_ART: Record<string, ArtKind> = {
  'p-tomate': 'tomato', 'p-lechuga': 'leaf', 'p-zanahoria': 'carrot', 'p-aguacate': 'avocado',
  'p-canasta': 'basket', 'p-cafe': 'cup', 'p-cafe-grano': 'bag-coffee', 'p-cacao': 'bag-cacao',
  'p-panela': 'bag-panela', 'p-aguapanela': 'bottle-aguapanela',
  'p-sancocho': 'pot', 'p-ajiaco': 'soup', 'p-pasta-napolitana': 'pasta', 'p-ensalada': 'bowl',
  'p-arepa': 'arepa', 'p-pasta-tomate': 'jar-tomato', 'p-tomate-seco': 'dried',
  'p-aceite-coco': 'jar-coconut', 'p-mermelada': 'jar-jam',
  'p-limonada': 'glass', 'p-smoothie': 'smoothie', 'p-frutas': 'fruit', 'p-kombucha': 'bottle-kombucha',
}

/** Elige la ilustración de un producto por su id; si es uno nuevo (creado en el panel), por su categoría. */
export function artFor(opts: { productId?: string; category?: string }): { kind: ArtKind; accent?: string } {
  const byProduct = opts.productId ? PRODUCT_ART[opts.productId] : undefined
  if (byProduct) return { kind: byProduct }
  return { kind: CATEGORY_ART[opts.category ?? ''] ?? 'basket' }
}

/** Clase de color por categoría (ver tokens --cat-* en app.css). */
export const catClass = (category?: string) => `cat-${category && category in CATEGORY_ART ? category : 'none'}`
