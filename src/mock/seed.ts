import type {
  Category, Comment, DemoState, Group, Order, OrderState, Product, ProductCondition, Shop, User, CartLine,
} from './types'

/** Versión del seed: al subirla, el navegador descarta el estado guardado y vuelve a sembrar. */
export const SEED_VERSION = 7

export const DEFAULT_ORDER_STATES: OrderState[] = [
  { uuid: 'received', name: 'Recibido', description: 'La tienda ha recibido tu pedido.', status: '', closing_time: null },
  { uuid: 'preparing', name: 'Preparando orden', description: 'La tienda está preparando tu orden.', status: '', closing_time: null },
  { uuid: 'ready', name: 'Orden lista, pendiente a recogida', description: 'Tu orden está preparada y lista para llevar.', status: '', closing_time: null },
  { uuid: 'onroad', name: 'Orden en camino', description: 'Una persona está en dirección al punto de entrega.', status: '', closing_time: null },
  { uuid: 'delivered', name: 'Entregado', description: 'Verifica que todo esté en orden.', status: '', closing_time: null },
]

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()

/** Avatares descargados de https://pravatar.cc (Direct Image ID, CC0) y servidos desde public/images/avatars. Ver docs/adr/0015. */
export const avatar = (name: 'camila' | 'marta' | 'andres' | 'lucia' | 'jorge') => `/images/avatars/${name}.jpg`

export const DEMO_CLIENT_ID = 'u-camila'
export const DEMO_SHOP_ADMIN_ID = 'u-marta'

// ───────────────────────── categorías ─────────────────────────
const categories: Category[] = [
  { uuid: 'conservas', name: 'Conservas', image: '' },
  { uuid: 'cafe', name: 'Café', image: '' },
  { uuid: 'verdura', name: 'Verdura', image: '' },
  { uuid: 'pasta', name: 'Pasta', image: '' },
  { uuid: 'bebida', name: 'Bebida', image: '' },
  { uuid: 'platos', name: 'Platos', image: '' },
]

// ───────────────────────── usuarios (ficticios) ─────────────────────────
const users: User[] = [
  {
    uuid: DEMO_CLIENT_ID, name: 'Camila Rojas', phone: '3000000001', neighborhood: 'San Fernando', image: avatar('camila'), role: 'client',
    points: 4500, premium: false, owned_shops: [], notifications: [],
    locations: [
      { uuid: 'loc-casa', name: 'Casa', label: 'Cra. 24 #5-30, San Fernando, Cali', description: 'Apartamento 302, timbre.' },
      { uuid: 'loc-trabajo', name: 'Trabajo', label: 'Av. 6N #28-10, Granada, Cali', description: 'Recepción del edificio.' },
    ],
  },
  {
    uuid: DEMO_SHOP_ADMIN_ID, name: 'Marta Villegas', phone: '3000000002', image: avatar('marta'), role: 'shop',
    points: 30000, premium: true, owned_shops: ['shop-marta'], notifications: [], locations: [],
  },
  { uuid: 'u-andres', name: 'Andrés R.', phone: '3000000003', neighborhood: 'Meléndez', image: avatar('andres'), role: 'client', points: 0, premium: false, owned_shops: [], notifications: [], locations: [] },
  { uuid: 'u-lucia', name: 'Lucía M.', phone: '3000000004', neighborhood: 'San Antonio', image: avatar('lucia'), role: 'client', points: 0, premium: false, owned_shops: [], notifications: [], locations: [] },
  { uuid: 'u-jorge', name: 'Jorge T.', phone: '3000000005', neighborhood: 'Ciudad Jardín', image: avatar('jorge'), role: 'client', points: 0, premium: false, owned_shops: [], notifications: [], locations: [] },
]

// ───────────────────────── tiendas (ficticias) ─────────────────────────
const shops: Shop[] = [
  {
    uuid: 'shop-huerta', name: 'Huerta Valle Verde', voice: 'Cosechamos por la tarde y entregamos al día siguiente. Lo que no está bonito no sale.', maker: 'Hernán Ocampo, agricultor', neighborhood: 'Jamundí', since: 2016, image: '', verified: true, vip: true,
    description: 'Verduras y hortalizas de tres fincas del norte del Valle del Cauca.\nSe cosecha el día anterior a la entrega.',
    contact_info: '300 000 0011', categories: ['verdura'], groups: ['g-huerta-1', 'g-huerta-2'],
    average_products_cost: 2, minimum_delivery_cost: 25000, global_rating: 4.5, quantity_users_rating: 126,
    quality_rating: 4.7, speed_rating: 3.9, expectation_rating: 4.5,
    location: { label: 'Km 5 vía Cali–Jamundí', lat: 3.3, lng: -76.54 }, whatsapp: '573000000011', instagram: 'https://instagram.com/', owners: [],
  },
  {
    uuid: 'shop-cafe', name: 'Café de la Montaña', voice: 'Tostamos los martes y despachamos el miércoles. El café no espera en bodega.', maker: 'Julián Caicedo, tostador', neighborhood: 'Centro', since: 2019, image: '', verified: true, vip: false,
    description: 'Café de especialidad de pequeños productores del Cauca, tostado cada semana.\nMolido a tu gusto.',
    contact_info: '300 000 0012', categories: ['cafe', 'bebida'], groups: ['g-cafe-1', 'g-cafe-2'],
    average_products_cost: 2, minimum_delivery_cost: 18000, global_rating: 4.6, quantity_users_rating: 84,
    quality_rating: 4.7, speed_rating: 4.4, expectation_rating: 4.6,
    location: { label: 'Cra. 9 #14-20, Cali', lat: 3.45, lng: -76.53 }, whatsapp: '573000000012', owners: [],
  },
  {
    uuid: 'shop-marta', name: 'Cocina de Doña Marta', voice: 'Cocino desde las 6 a. m. con lo que llega de la plaza de Alameda.', maker: 'Marta Villegas, cocinera', neighborhood: 'Tequendama', since: 2012, image: '', verified: true, vip: true,
    description: 'Platos caseros de la región, con ingredientes de mercado local.\nPedidos con 1 hora de anticipación.',
    contact_info: '300 000 0013', categories: ['platos', 'pasta'], groups: ['g-marta-1', 'g-marta-2'],
    average_products_cost: 2, minimum_delivery_cost: 20000, global_rating: 4.9, quantity_users_rating: 212,
    quality_rating: 4.9, speed_rating: 4.7, expectation_rating: 4.9,
    location: { label: 'Cll. 5 #38-40, Cali', lat: 3.42, lng: -76.54 }, whatsapp: '573000000013', instagram: 'https://instagram.com/', owners: [DEMO_SHOP_ADMIN_ID],
  },
  {
    uuid: 'shop-pacifico', name: 'Conservas del Pacífico', voice: 'Hacemos lotes de 200 frascos con el tomate de la semana. Sin conservantes.', maker: 'Rosa Angulo, conservera', neighborhood: 'Ciudad Jardín', since: 2018, image: '', verified: false, vip: false,
    description: 'Conservas de tomate, mermeladas y aceite de coco hechas en lotes pequeños en Buenaventura.',
    contact_info: '300 000 0014', categories: ['conservas', 'pasta'], groups: ['g-pac-1'],
    average_products_cost: 3, minimum_delivery_cost: 30000, global_rating: 4.5, quantity_users_rating: 57,
    quality_rating: 4.6, speed_rating: 4.2, expectation_rating: 4.5,
    location: { label: 'Cra. 100 #14-60, Cali', lat: 3.38, lng: -76.54 }, owners: [],
  },
  {
    uuid: 'shop-fresco', name: 'Fresco & Cía', voice: 'Exprimimos al momento. Si el mango no está dulce, ese jugo no se vende.', maker: 'Daniel Prado, jugos y frutas', neighborhood: 'Granada', since: 2021, image: '', verified: false, vip: false,
    description: 'Jugos, batidos y fruta cortada, preparados al momento.',
    contact_info: '300 000 0015', categories: ['bebida', 'verdura'], groups: ['g-fresco-1'],
    average_products_cost: 1, minimum_delivery_cost: 12000, global_rating: 4.2, quantity_users_rating: 33,
    quality_rating: 4.3, speed_rating: 4.0, expectation_rating: 4.2,
    location: { label: 'Av. 3N #45-10, Cali', lat: 3.47, lng: -76.52 }, owners: [],
  },
]

// ───────────────────────── grupos ─────────────────────────
const groups: Group[] = [
  { uuid: 'g-huerta-1', shop: 'shop-huerta', name: 'Hortalizas', visible: true },
  { uuid: 'g-huerta-2', shop: 'shop-huerta', name: 'Canastas', visible: true },
  { uuid: 'g-cafe-1', shop: 'shop-cafe', name: 'Café', visible: true },
  { uuid: 'g-cafe-2', shop: 'shop-cafe', name: 'Para endulzar', visible: true },
  { uuid: 'g-marta-1', shop: 'shop-marta', name: 'Almuerzos', visible: true },
  { uuid: 'g-marta-2', shop: 'shop-marta', name: 'Entradas y bebidas', visible: true },
  { uuid: 'g-pac-1', shop: 'shop-pacifico', name: 'Conservas y despensa', visible: true },
  { uuid: 'g-fresco-1', shop: 'shop-fresco', name: 'Jugos y frutas', visible: true },
]

// ───────────────────────── productos ─────────────────────────
const opt = (uuid: string, name: string, price = 0, available_quantity = 1) => ({ uuid, name, price, available_quantity })
const cond = (uuid: string, name: string, required: boolean, selectable_quantity: number, options: ProductCondition['options']): ProductCondition =>
  ({ uuid, name, required, selectable_quantity, options })

interface P {
  id: string; shop: string; group: string; name: string; description: string; price: number; image: string
  categories?: string[]; tags?: string[]; discount?: number; reward?: number; pointsCost?: number
  stock?: number; conditions?: ProductCondition[]
}
const product = (p: P): Product => ({
  uuid: p.id, shop: p.shop, group: p.group, name: p.name, description: p.description, price: p.price,
  discount: p.discount ?? 0, points_cost: p.pointsCost ?? 0, points_reward: p.reward ?? 0,
  points_budget: p.reward ? p.reward * 50 : 0, image: '',
  available_quantity: p.stock ?? 20, categories: p.categories ?? [], tags: p.tags ?? [], conditions: p.conditions ?? [],
})

const products: Product[] = [
  // Huerta Valle Verde
  product({ id: 'p-tomate', shop: 'shop-huerta', group: 'g-huerta-1', name: 'Tomate chonto orgánico 1 kg', description: 'Tomate maduro, bueno para salsas y ensaladas.', price: 6800, image: 'p-tomate', categories: ['verdura'], reward: 2 }),
  product({ id: 'p-lechuga', shop: 'shop-huerta', group: 'g-huerta-1', name: 'Lechuga crespa hidropónica', description: 'Se corta el mismo día y llega con raíz.', price: 3500, image: 'p-lechuga', categories: ['verdura'] }),
  product({ id: 'p-zanahoria', shop: 'shop-huerta', group: 'g-huerta-1', name: 'Zanahoria 500 g', description: 'Zanahoria de la finca, sin lavar con cloro.', price: 3200, image: 'p-zanahoria', discount: 0.1, categories: ['verdura'] }),
  product({ id: 'p-aguacate', shop: 'shop-huerta', group: 'g-huerta-1', name: 'Aguacate Hass (3 unidades)', description: 'Se entrega en el punto de madurez que elijas.', price: 11500, image: 'p-aguacate', categories: ['verdura'], reward: 3,
    conditions: [cond('c-agu', 'Punto de madurez', true, 1, [opt('o-agu1', 'Para hoy'), opt('o-agu2', 'Para 3 días'), opt('o-agu3', 'Para la semana', 0, 0)])] }),
  product({ id: 'p-canasta', shop: 'shop-huerta', group: 'g-huerta-2', name: 'Canasta semanal de la huerta', description: 'Ocho productos de la semana, según lo que haya en la finca.', price: 48000, image: 'p-canasta', categories: ['verdura'], reward: 10,
    conditions: [
      cond('c-can1', 'Tamaño', true, 1, [opt('o-can1', 'Pequeña (2 personas)'), opt('o-can2', 'Mediana (3–4 personas)', 12000), opt('o-can3', 'Familiar (5+)', 26000)]),
      cond('c-can2', 'Extras', false, 2, [opt('o-can4', 'Huevos criollos x12', 9500), opt('o-can5', 'Hierbas frescas', 3000), opt('o-can6', 'Plátano maduro', 4500)]),
    ] }),

  // Café de la Montaña
  product({ id: 'p-cafe', shop: 'shop-cafe', group: 'g-cafe-1', name: 'Café de origen Cauca 340 g', description: 'Tostión media. Notas a panela y cítricos.', price: 32000, image: 'p-cafe', categories: ['cafe'], reward: 5,
    conditions: [cond('c-caf', 'Molienda', true, 1, [opt('o-caf1', 'Grano entero'), opt('o-caf2', 'Prensa francesa'), opt('o-caf3', 'Filtro / V60'), opt('o-caf4', 'Espresso')])] }),
  product({ id: 'p-cafe-grano', shop: 'shop-cafe', group: 'g-cafe-1', name: 'Café de Nariño 500 g', description: 'Cuerpo alto y acidez marcada. Sirve para filtrado y espresso.', price: 45000, image: 'p-cafe-grano', categories: ['cafe'], discount: 0.15 }),
  product({ id: 'p-cacao', shop: 'shop-cafe', group: 'g-cafe-1', name: 'Cacao en polvo 250 g', description: 'Cacao sin azúcar, de Tumaco.', price: 18500, image: 'p-cacao', categories: ['bebida'] }),
  product({ id: 'p-panela', shop: 'shop-cafe', group: 'g-cafe-2', name: 'Panela pulverizada 500 g', description: 'Panela molida, se disuelve rápido.', price: 7500, image: 'p-panela', categories: ['bebida'] }),
  product({ id: 'p-aguapanela', shop: 'shop-cafe', group: 'g-cafe-2', name: 'Agua de panela con limón (botella)', description: 'Botella de 500 ml, se toma fría o caliente.', price: 6000, image: 'p-aguapanela', categories: ['bebida'] }),

  // Cocina de Doña Marta
  product({ id: 'p-sancocho', shop: 'shop-marta', group: 'g-marta-1', name: 'Sancocho de gallina', description: 'Con plátano, yuca y mazorca. Porción individual.', price: 22000, image: 'p-sancocho', categories: ['platos'], reward: 4,
    conditions: [
      cond('c-san1', 'Acompañante', true, 1, [opt('o-san1', 'Arroz blanco'), opt('o-san2', 'Arroz con coco', 2000), opt('o-san3', 'Sin arroz')]),
      cond('c-san2', 'Adiciones', false, 2, [opt('o-san4', 'Aguacate', 3500), opt('o-san5', 'Ají de la casa', 1000), opt('o-san6', 'Tajada de plátano', 2500)]),
    ] }),
  product({ id: 'p-ajiaco', shop: 'shop-marta', group: 'g-marta-1', name: 'Ajiaco santafereño', description: 'Con pollo, mazorca, alcaparras y crema aparte. Porción individual.', price: 24000, image: 'p-ajiaco', categories: ['platos'], reward: 4 }),
  product({ id: 'p-pasta-napolitana', shop: 'shop-marta', group: 'g-marta-1', name: 'Pasta napolitana artesanal', description: 'Salsa de tomate, albahaca y queso rallado.', price: 19500, image: 'p-pasta-napolitana', categories: ['pasta'], discount: 0.1,
    conditions: [cond('c-pas', 'Pasta', true, 1, [opt('o-pas1', 'Espagueti'), opt('o-pas2', 'Penne'), opt('o-pas3', 'Sin gluten', 3000)])] }),
  product({ id: 'p-ensalada', shop: 'shop-marta', group: 'g-marta-2', name: 'Ensalada fresca de la casa', description: 'Lechuga, tomate, zanahoria y limón.', price: 9500, image: 'p-ensalada', categories: ['platos'] }),
  product({ id: 'p-arepa', shop: 'shop-marta', group: 'g-marta-2', name: 'Arepa de choclo con queso', description: 'Dos unidades, se hacen al pedir.', price: 8000, image: 'p-arepa', categories: ['platos'], pointsCost: 400 }),

  // Conservas del Pacífico
  product({ id: 'p-pasta-tomate', shop: 'shop-pacifico', group: 'g-pac-1', name: 'Pasta de tomate 1.040 g', description: 'Tomate y sal. Frasco de vidrio.', price: 16800, image: 'p-pasta-tomate', categories: ['conservas'], tags: ['tomate'], reward: 3 }),
  product({ id: 'p-tomate-seco', shop: 'shop-pacifico', group: 'g-pac-1', name: 'Tomate deshidratado 24 g', description: 'Secado lento, más de 20 horas.', price: 14200, image: 'p-tomate-seco', categories: ['conservas'] }),
  product({ id: 'p-aceite-coco', shop: 'shop-pacifico', group: 'g-pac-1', name: 'Aceite de coco extravirgen 500 ml', description: 'Prensado en frío. Se usa para cocinar.', price: 40000, image: 'p-aceite-coco', categories: ['conservas'], discount: 0.05 }),
  product({ id: 'p-mermelada', shop: 'shop-pacifico', group: 'g-pac-1', name: 'Mermelada de fresa 300 g', description: 'Fresa, panela y limón.', price: 12800, image: 'p-mermelada', categories: ['conservas'] }),

  // Fresco & Cía
  product({ id: 'p-limonada', shop: 'shop-fresco', group: 'g-fresco-1', name: 'Limonada de coco', description: 'Limón, leche de coco y hielo.', price: 8500, image: 'p-limonada', categories: ['bebida'] }),
  product({ id: 'p-smoothie', shop: 'shop-fresco', group: 'g-fresco-1', name: 'Smoothie de mango y maracuyá', description: 'Sin azúcar añadida. Vaso de 12 oz.', price: 9800, image: 'p-smoothie', categories: ['bebida'], reward: 1,
    conditions: [cond('c-smo', 'Base', true, 1, [opt('o-smo1', 'Agua'), opt('o-smo2', 'Leche entera'), opt('o-smo3', 'Leche de almendras', 2500)])] }),
  product({ id: 'p-frutas', shop: 'shop-fresco', group: 'g-fresco-1', name: 'Copa de frutas de temporada', description: 'Fruta cortada al momento, con o sin granola.', price: 7500, image: 'p-frutas', categories: ['verdura'] }),
  product({ id: 'p-kombucha', shop: 'shop-fresco', group: 'g-fresco-1', name: 'Kombucha de jengibre 330 ml', description: 'Fermentación artesanal, bajo en azúcar.', price: 9000, image: 'p-kombucha', categories: ['bebida'], stock: 0 }),
]

// ───────────────────────── reseñas ─────────────────────────
const c = (uuid: string, shop: string, user: string, rating: number, description: string, minutesAgo: number, product?: string): Comment =>
  ({ uuid, shop, user, quality_rating: rating, description, creation_time: ago(minutesAgo), product })

const comments: Comment[] = [
  c('c1', 'shop-huerta', 'u-andres', 5, 'La lechuga llegó con raíz y duró más de una semana en la nevera.', 60 * 24 * 2, 'Lechuga crespa'),
  c('c2', 'shop-huerta', 'u-lucia', 4, 'La canasta rinde para dos personas toda la semana. Esta vez no venía cilantro.', 60 * 24 * 6, 'Canasta semanal'),
  c('c3', 'shop-huerta', 'u-jorge', 3, 'Producto bueno, pero llegó una hora y media después de lo acordado.', 60 * 24 * 12, 'Canasta semanal'),
  c('c4', 'shop-cafe', 'u-lucia', 5, 'Pedí el molido para prensa francesa y quedó en el punto justo.', 60 * 24 * 3, 'Café de origen Cauca'),
  c('c5', 'shop-cafe', 'u-andres', 4, 'Buen café. El empaque podría traer válvula para conservar el aroma.', 60 * 24 * 9, 'Café de Nariño'),
  c('c6', 'shop-marta', 'u-jorge', 5, 'El sancocho llegó caliente y con el plátano aparte, como lo pedí.', 60 * 24, 'Sancocho de gallina'),
  c('c7', 'shop-marta', 'u-andres', 4, 'La pasta estaba rica; la porción de queso me pareció corta.', 60 * 24 * 4, 'Pasta napolitana'),
  c('c8', 'shop-marta', 'u-lucia', 5, 'Respondieron por el chat en menos de cinco minutos.', 60 * 24 * 8, 'Arepa de choclo'),
  c('c9', 'shop-pacifico', 'u-jorge', 4, 'La pasta de tomate es la mejor que he probado, aunque es cara.', 60 * 24 * 5, 'Pasta de tomate'),
  c('c10', 'shop-fresco', 'u-lucia', 4, 'El batido de mango no tenía azúcar, como decía.', 60 * 24 * 2, 'Smoothie de mango'),
]

// ───────────────────────── órdenes de ejemplo ─────────────────────────
const line = (productId: string, name: string, image: string, price: number, quantity: number, reward = 0, discount = 0): CartLine => {
  const total = Math.round(price * (1 - discount)) * quantity
  return {
    lineId: `l-${productId}`, product: productId, name, image: '', unitPrice: price, discount, quantity,
    points_cost: 0, points_reward: reward, selected: [], instructions: '', total, total_points: 0,
  }
}
/** Estados de un pedido ya empezado. `at` da los minutos después de crearse en que se cerró cada estado, para que cada paso tenga su hora. */
const withStates = (done: string[], current: string | undefined, createdMinutesAgo: number, at: Record<string, number> = {}): OrderState[] =>
  DEFAULT_ORDER_STATES.map(s => {
    if (done.includes(s.uuid)) return { ...s, status: 'done', closing_time: ago(createdMinutesAgo - (at[s.uuid] ?? 0)) }
    if (s.uuid === current) return { ...s, status: 'in_progress' }
    return { ...s, status: 'pending' }
  })

const home = users[0].locations[0]

const orders: Order[] = [
  {
    uuid: 'o-demo-1', code: 'TB-1048', shop: 'shop-marta', user: DEMO_CLIENT_ID,
    lines: [line('p-sancocho', 'Sancocho de gallina', 'p-sancocho', 22000, 2, 4), line('p-ensalada', 'Ensalada fresca de la casa', 'p-ensalada', 9500, 1)],
    delivery_location: home, delivery_date: 'asap', instructions: 'Sin cilantro, por favor.', payment_method: 'cash', paid: false,
    subtotal: 53500, delivery_cost: 0, total: 53500, total_points: 0, total_points_reward: 8,
    states: withStates(['received'], 'preparing', 25, { received: 3 }), finished: false, creation_time: ago(25),
  },
  {
    uuid: 'o-demo-2', code: 'TB-1031', shop: 'shop-huerta', user: DEMO_CLIENT_ID,
    lines: [line('p-canasta', 'Canasta semanal de la huerta', 'p-canasta', 48000, 1, 10), line('p-aguacate', 'Aguacate Hass (3 unidades)', 'p-aguacate', 11500, 1, 3)],
    delivery_location: home, delivery_date: 'asap', instructions: '', payment_method: 'nequi', nequi_account: '3000000001', paid: true,
    subtotal: 59500, delivery_cost: 0, total: 59500, total_points: 0, total_points_reward: 13,
    states: withStates(['received', 'preparing', 'ready', 'onroad', 'delivered'], undefined, 60 * 24 * 7, { received: 4, preparing: 22, ready: 51, onroad: 63, delivered: 94 }), finished: true, creation_time: ago(60 * 24 * 7),
  },
  {
    uuid: 'o-demo-3', code: 'TB-1049', shop: 'shop-marta', user: 'u-andres',
    lines: [line('p-pasta-napolitana', 'Pasta napolitana artesanal', 'p-pasta-napolitana', 19500, 2, 0, 0.1)],
    delivery_location: { uuid: 'loc-x', name: 'Casa', label: 'Cll. 9 #34-12, Cali', description: 'Casa de dos pisos.' },
    delivery_date: 'asap', instructions: '', payment_method: 'cash', paid: false,
    subtotal: 35100, delivery_cost: 0, total: 35100, total_points: 0, total_points_reward: 0,
    states: withStates([], 'received', 4), finished: false, creation_time: ago(4),
  },
]

export function buildSeed(): DemoState {
  return {
    version: SEED_VERSION,
    sessionUser: null,
    cart: null,
    categories, users, shops, groups, products, comments, orders,
    chat: [
      { uuid: 'm1', order: 'o-demo-1', senderType: 'shop', senderName: 'Cocina de Doña Marta', message: 'Hola Camila, ya estamos alistando tu pedido.', creation_time: ago(20) },
    ],
  }
}
