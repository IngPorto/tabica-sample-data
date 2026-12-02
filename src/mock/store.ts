/**
 * Backend simulado en el navegador (ver docs/adr/0004).
 *
 * Reemplaza a innoagro-back (Express + MongoDB + Socket.IO): mismo modelo de datos,
 * pero el estado vive en memoria y se persiste en localStorage. No hay red, ni
 * secretos, ni datos reales. "Reiniciar demo" vuelve al seed.
 */
import { useSyncExternalStore } from 'react'
import { buildSeed, DEFAULT_ORDER_STATES, SEED_VERSION } from './seed'
import type {
  Cart, CartLine, ChatMessage, DemoState, DeliveryLocation, Order, OrderStateId, PaymentMethod,
  Product, SelectedOption, Shop,
} from './types'

const STORAGE_KEY = 'tabica-demo-state'

function load(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState
      if (parsed.version === SEED_VERSION) return parsed
    }
  } catch {
    /* estado corrupto: se resiembra */
  }
  return buildSeed()
}

let state: DemoState = load()
const listeners = new Set<() => void>()

function commit(next: DemoState) {
  state = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* cuota llena o modo privado: la demo sigue funcionando en memoria */
  }
  listeners.forEach(l => l())
}
const mutate = (fn: (draft: DemoState) => void) => {
  const draft = structuredClone(state)
  fn(draft)
  commit(draft)
}

export const getState = () => state
export const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
export function useDemo<T>(selector: (s: DemoState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state))
}

export const resetDemo = () => commit(buildSeed())

const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 9)}`
const nowIso = () => new Date().toISOString()
const delay = <T,>(value: T, ms = 120 + Math.random() * 180) => new Promise<T>(r => setTimeout(() => r(value), ms))

// ───────────────────────── sesión ─────────────────────────
export const login = (userUuid: string) => mutate(d => { d.sessionUser = userUuid })
export const logout = () => mutate(d => { d.sessionUser = null })
export const currentUser = (s: DemoState = state) => s.users.find(u => u.uuid === s.sessionUser) ?? null

// ───────────────────────── catálogo ─────────────────────────
export type ShopSort = 'rating' | 'min' | 'cost'
export interface ShopQuery { q?: string; category?: string; sort?: ShopSort }

export async function searchShops({ q = '', category = '', sort = 'rating' }: ShopQuery = {}) {
  const term = q.trim().toLowerCase()
  let shops = state.shops.filter(s => !category || s.categories.includes(category))
  if (term) {
    shops = shops.filter(s => {
      if (s.name.toLowerCase().includes(term)) return true
      return state.products.some(p => p.shop === s.uuid && (p.name.toLowerCase().includes(term) || p.tags.some(t => t.includes(term))))
    })
  }
  shops = [...shops].sort((a, b) => {
    if (a.vip !== b.vip) return a.vip ? -1 : 1 // las tiendas vip van primero, como en el sistema real
    if (sort === 'min') return a.minimum_delivery_cost - b.minimum_delivery_cost
    if (sort === 'cost') return a.average_products_cost - b.average_products_cost
    return b.global_rating - a.global_rating
  })
  return delay(shops.map(s => ({ ...s, categoriesDetails: state.categories.filter(c => s.categories.includes(c.uuid)) })))
}

export async function getShopDetail(uuid: string) {
  const shop = state.shops.find(s => s.uuid === uuid)
  if (!shop) return delay(null)
  const groups = shop.groups.map(g => state.groups.find(x => x.uuid === g)).filter(Boolean) as DemoState['groups']
  const products = state.products.filter(p => p.shop === uuid)
  const comments = state.comments
    .filter(c => c.shop === uuid)
    .map(c => ({ ...c, user: state.users.find(u => u.uuid === c.user) }))
    .sort((a, b) => b.creation_time.localeCompare(a.creation_time))
  return delay({ shop, groups, products, comments, categoriesDetails: state.categories.filter(c => shop.categories.includes(c.uuid)) })
}

// ───────────────────────── carrito ─────────────────────────
export function priceLine(product: Product, selected: SelectedOption[], quantity: number) {
  const optionsPrice = selected.reduce((s, o) => s + o.price, 0)
  const unit = product.price + optionsPrice
  const total = Math.round(unit * (1 - product.discount)) * quantity
  return { unit, total, total_points: product.points_cost * quantity }
}

export function addToCart(product: Product, selected: SelectedOption[], quantity: number, instructions: string) {
  const { unit, total, total_points } = priceLine(product, selected, quantity)
  const line: CartLine = {
    lineId: uid('l'), product: product.uuid, name: product.name, image: product.image, unitPrice: unit,
    discount: product.discount, quantity, points_cost: product.points_cost, points_reward: product.points_reward,
    selected, instructions, total, total_points,
  }
  mutate(d => {
    // El carrito es de una sola tienda; al cambiar de tienda se reemplaza (igual que Car.js del front real).
    if (!d.cart || d.cart.shop !== product.shop) d.cart = { shop: product.shop, lines: [] }
    d.cart.lines.push(line)
  })
}
export const removeFromCart = (lineId: string) => mutate(d => {
  if (!d.cart) return
  d.cart.lines = d.cart.lines.filter(l => l.lineId !== lineId)
  if (d.cart.lines.length === 0) d.cart = null
})
export const clearCart = () => mutate(d => { d.cart = null })

export function cartTotals(cart: Cart | null) {
  const lines = cart?.lines ?? []
  const subtotal = lines.reduce((s, l) => s + l.total, 0)
  const points = lines.reduce((s, l) => s + l.total_points, 0)
  const reward = lines.reduce((s, l) => s + l.points_reward * l.quantity, 0)
  return { subtotal, delivery_cost: 0, total: subtotal, total_points: points, total_points_reward: reward, count: lines.length }
}

// ───────────────────────── órdenes ─────────────────────────
export interface NewOrderInput {
  delivery_location: DeliveryLocation
  delivery_date: string
  instructions: string
  payment_method: PaymentMethod
  nequi_account?: string
}

export function createOrder(input: NewOrderInput): { ok: true; order: Order } | { ok: false; error: string } {
  const cart = state.cart
  const user = currentUser()
  if (!user) return { ok: false, error: 'Inicia sesión para enviar el pedido.' }
  if (!cart || cart.lines.length === 0) return { ok: false, error: 'Carrito vacío.' }
  const shop = state.shops.find(s => s.uuid === cart.shop)!
  const t = cartTotals(cart)
  if (t.subtotal < shop.minimum_delivery_cost && t.total_points === 0) return { ok: false, error: 'No alcanzas el pedido mínimo de la tienda.' }
  if (t.total_points > user.points) return { ok: false, error: 'Puntos insuficientes para realizar la operación.' }

  const number = 1050 + state.orders.length
  const order: Order = {
    uuid: uid('o'), code: `TB-${number}`, shop: cart.shop, user: user.uuid, lines: cart.lines,
    delivery_location: input.delivery_location, delivery_date: input.delivery_date, instructions: input.instructions,
    payment_method: input.payment_method, nequi_account: input.nequi_account, paid: false,
    subtotal: t.subtotal, delivery_cost: t.delivery_cost, total: t.total, total_points: t.total_points,
    total_points_reward: t.total_points_reward,
    states: DEFAULT_ORDER_STATES.map((s, i) => ({ ...s, status: i === 0 ? 'done' : i === 1 ? 'in_progress' : 'pending', closing_time: i === 0 ? nowIso() : null })),
    finished: false, creation_time: nowIso(),
  }
  mutate(d => {
    d.orders.unshift(order)
    d.cart = null
    const u = d.users.find(x => x.uuid === user.uuid)!
    u.points -= t.total_points
    notifyShopOwners(d, shop, `Nuevo pedido de ${user.name}`, `Pedido ${order.code} por ${order.total.toLocaleString('es-CO')}`, `/aliado/orden/${order.uuid}`)
    d.chat.push({ uuid: uid('m'), order: order.uuid, senderType: 'system', senderName: 'Tabica', message: 'Pedido enviado. La tienda lo revisará en breve.', creation_time: nowIso() })
  })
  return { ok: true, order }
}

function notifyShopOwners(d: DemoState, shop: Shop, title: string, body: string, href: string) {
  d.users.filter(u => u.owned_shops.includes(shop.uuid)).forEach(u => {
    u.notifications.unshift({ id: uid('n'), title, body, href, created: nowIso() })
  })
}

export const getOrder = (uuid: string) => state.orders.find(o => o.uuid === uuid) ?? null

const FLOW: OrderStateId[] = ['received', 'preparing', 'ready', 'onroad', 'delivered']
export const currentStateIndex = (o: Order) => {
  const i = o.states.findIndex(s => s.status === 'in_progress')
  if (i >= 0) return i
  const lastDone = [...o.states].map(s => s.status).lastIndexOf('done')
  return lastDone
}
export const isCancelled = (o: Order) => o.states.some(s => (s.uuid as string) === 'cancelled')

/** Avanza la orden al siguiente estado (lo hace la tienda, o el modo "simular avance"). */
export function advanceOrder(orderUuid: string) {
  mutate(d => {
    const o = d.orders.find(x => x.uuid === orderUuid)
    if (!o || isCancelled(o)) return
    const i = currentStateIndex(o)
    if (i < 0 || i >= FLOW.length - 1) {
      if (i === FLOW.length - 1 && o.states[i].status !== 'done') finishDelivered(d, o)
      return
    }
    o.states[i] = { ...o.states[i], status: 'done', closing_time: nowIso() }
    o.states[i + 1] = { ...o.states[i + 1], status: 'in_progress' }
    const next = o.states[i + 1]
    const client = d.users.find(u => u.uuid === o.user)
    client?.notifications.unshift({ id: uid('n'), title: next.name, body: next.description, href: `/check/${o.uuid}`, created: nowIso() })
    if (next.uuid === 'delivered') finishDelivered(d, o)
  })
}

function finishDelivered(d: DemoState, o: Order) {
  const i = o.states.findIndex(s => s.uuid === 'delivered')
  o.states[i] = { ...o.states[i], status: 'done', closing_time: nowIso() }
  o.paid = true
  const client = d.users.find(u => u.uuid === o.user)
  if (client && o.total_points_reward) client.points += o.total_points_reward
}

export function cancelOrder(orderUuid: string, by: 'client' | 'shop') {
  mutate(d => {
    const o = d.orders.find(x => x.uuid === orderUuid)
    if (!o || isCancelled(o)) return
    o.states = [
      ...o.states.map(s => (s.status === 'in_progress' ? { ...s, status: 'pending' as const } : s)),
      { uuid: 'cancelled', name: 'Cancelado', description: by === 'client' ? 'Cancelaste el pedido.' : 'La tienda ha cancelado el pedido.', status: 'done', closing_time: nowIso() },
    ]
    const client = d.users.find(u => u.uuid === o.user)
    if (client) client.points += o.total_points // se devuelven los puntos cobrados
  })
}

export const ordersForUser = (userUuid: string) => state.orders.filter(o => o.user === userUuid)
export const ordersForShop = (shopUuid: string) => state.orders.filter(o => o.shop === shopUuid)

export function submitReview(orderUuid: string, rating: number, description: string) {
  mutate(d => {
    const o = d.orders.find(x => x.uuid === orderUuid)
    if (!o) return
    o.finished = true
    d.comments.unshift({ uuid: uid('c'), shop: o.shop, user: o.user, order: o.uuid, quality_rating: rating, description, creation_time: nowIso(), product: o.lines[0]?.name })
  })
}

// ───────────────────────── chat ─────────────────────────
const SHOP_REPLIES = [
  '¡Claro! Con gusto. Ya lo tomamos en cuenta.',
  'Perfecto, gracias por avisarnos.',
  'Listo, en unos minutos sale tu pedido.',
]

export function sendChat(orderUuid: string, text: string, from: 'client' | 'shop') {
  const order = getOrder(orderUuid)
  if (!order || !text.trim()) return
  const shop = state.shops.find(s => s.uuid === order.shop)!
  const client = state.users.find(u => u.uuid === order.user)!
  const msg = (type: ChatMessage['senderType'], name: string, message: string): ChatMessage =>
    ({ uuid: uid('m'), order: orderUuid, senderType: type, senderName: name, message, creation_time: nowIso() })
  mutate(d => { d.chat.push(msg(from, from === 'client' ? client.name : shop.name, text.trim())) })
  // La demo no tiene a nadie del otro lado: la tienda responde con un mensaje de cortesía.
  if (from === 'client') {
    const reply = SHOP_REPLIES[Math.floor(Math.random() * SHOP_REPLIES.length)]
    setTimeout(() => mutate(d => { d.chat.push(msg('shop', shop.name, reply)) }), 1600)
  }
}

export const clearNotifications = (userUuid: string) => mutate(d => {
  const u = d.users.find(x => x.uuid === userUuid)
  if (u) u.notifications = []
})

// ───────────────────────── editor de tienda y catálogo (aliado) ─────────────────────────
export const newId = uid

export const shopOfUser = (s: DemoState = state) => {
  const u = currentUser(s)
  return u ? s.shops.find(x => u.owned_shops.includes(x.uuid)) ?? null : null
}

export type ShopPatch = Partial<Pick<Shop, 'name' | 'description' | 'contact_info' | 'minimum_delivery_cost' | 'average_products_cost' | 'categories' | 'whatsapp' | 'instagram' | 'image'>> & { location_label?: string }

export function updateShop(shopUuid: string, patch: ShopPatch) {
  mutate(d => {
    const s = d.shops.find(x => x.uuid === shopUuid)
    if (!s) return
    const { location_label, ...rest } = patch
    Object.assign(s, rest)
    if (location_label !== undefined) s.location = { ...s.location, label: location_label }
  })
}

export function saveGroup(shopUuid: string, group: { uuid?: string; name: string; visible: boolean }): string {
  const id = group.uuid ?? uid('g')
  mutate(d => {
    const existing = d.groups.find(g => g.uuid === id)
    if (existing) { existing.name = group.name; existing.visible = group.visible; return }
    d.groups.push({ uuid: id, shop: shopUuid, name: group.name, visible: group.visible })
    d.shops.find(s => s.uuid === shopUuid)?.groups.push(id)
  })
  return id
}

export function deleteGroup(groupUuid: string): { ok: boolean; error?: string } {
  if (state.products.some(p => p.group === groupUuid)) return { ok: false, error: 'La sección tiene productos. Muévelos o elimínalos antes.' }
  mutate(d => {
    d.groups = d.groups.filter(g => g.uuid !== groupUuid)
    d.shops.forEach(s => { s.groups = s.groups.filter(g => g !== groupUuid) })
  })
  return { ok: true }
}

export function moveGroup(shopUuid: string, groupUuid: string, dir: -1 | 1) {
  mutate(d => {
    const s = d.shops.find(x => x.uuid === shopUuid)
    if (!s) return
    const i = s.groups.indexOf(groupUuid)
    const j = i + dir
    if (i < 0 || j < 0 || j >= s.groups.length) return
    ;[s.groups[i], s.groups[j]] = [s.groups[j], s.groups[i]]
  })
}

export function saveProduct(product: Product) {
  mutate(d => {
    const i = d.products.findIndex(p => p.uuid === product.uuid)
    if (i >= 0) d.products[i] = product
    else d.products.push(product)
  })
}

export const deleteProduct = (uuid: string) => mutate(d => { d.products = d.products.filter(p => p.uuid !== uuid) })

export const setStock = (uuid: string, available_quantity: number) => mutate(d => {
  const p = d.products.find(x => x.uuid === uuid)
  if (p) p.available_quantity = Math.max(0, available_quantity)
})
