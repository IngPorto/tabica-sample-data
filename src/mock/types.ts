/**
 * Modelo de dominio de Tabica, simplificado a partir de los esquemas Mongoose de
 * innoagro-back/src/models. Los nombres de campo se conservan (snake_case) para que
 * la demo sea trazable contra el sistema real. Ver docs/adr/0002.
 */

export interface Category { uuid: string; name: string; image: string }

export interface ProductOption {
  uuid: string
  name: string
  price: number
  available_quantity: number // 0 = agotado
}

/** "Condición" de producto: grupo de opciones (presentación, adiciones, etc.) */
export interface ProductCondition {
  uuid: string
  name: string
  required: boolean
  selectable_quantity: number // 1 = selección única, >1 = máximo de opciones
  options: ProductOption[]
}

export interface Product {
  uuid: string
  shop: string
  group: string
  name: string
  description: string
  price: number
  discount: number // 0..1
  points_cost: number
  points_reward: number
  points_budget: number
  image: string
  available_quantity: number
  categories: string[]
  tags: string[]
  conditions: ProductCondition[]
}

export interface Group { uuid: string; shop: string; name: string; visible: boolean }

export interface Shop {
  uuid: string
  name: string
  image: string
  description: string
  contact_info: string
  categories: string[]
  groups: string[]
  average_products_cost: 1 | 2 | 3
  minimum_delivery_cost: number
  global_rating: number
  quantity_users_rating: number
  quality_rating: number
  speed_rating: number
  expectation_rating: number
  location: { label: string; lat: number; lng: number }
  verified: boolean
  vip: boolean
  whatsapp?: string
  instagram?: string
  owners: string[]
  voice: string // frase en primera persona
  maker: string // quién la atiende y su oficio
  neighborhood: string
  since: number // año en que empezó
}

export interface DeliveryLocation {
  uuid: string
  name: string
  label: string
  description: string
}

export type UserRole = 'client' | 'shop'

export interface Notification {
  id: string
  title: string
  body: string
  href: string
  created: string
}

export interface User {
  uuid: string
  name: string
  phone: string
  image: string
  role: UserRole
  neighborhood?: string
  points: number
  premium: boolean
  locations: DeliveryLocation[]
  owned_shops: string[]
  notifications: Notification[]
}

export interface Comment {
  uuid: string
  shop: string
  user: string
  order?: string
  quality_rating: number
  description: string
  creation_time: string
  product?: string // producto que pidió
}

export type OrderStateId = 'received' | 'preparing' | 'ready' | 'onroad' | 'delivered' | 'cancelled'
export type OrderStateStatus = '' | 'pending' | 'in_progress' | 'done'

export interface OrderState {
  uuid: OrderStateId
  name: string
  description: string
  status: OrderStateStatus
  closing_time: string | null
}

export interface SelectedOption { condition: string; conditionName: string; option: string; name: string; price: number }

export interface CartLine {
  lineId: string
  product: string
  name: string
  image: string
  unitPrice: number
  discount: number
  quantity: number
  points_cost: number
  points_reward: number
  selected: SelectedOption[]
  instructions: string
  total: number
  total_points: number
}

export interface Cart {
  shop: string
  lines: CartLine[]
}

export type PaymentMethod = 'cash' | 'nequi' | 'online'

export interface Order {
  uuid: string
  code: string
  shop: string
  user: string
  lines: CartLine[] // se "queman" al crear la orden, como en el sistema real
  delivery_location: DeliveryLocation
  delivery_date: string // 'asap' o ISO
  instructions: string
  payment_method: PaymentMethod
  nequi_account?: string
  paid: boolean
  subtotal: number
  delivery_cost: number
  total: number
  total_points: number
  total_points_reward: number
  states: OrderState[]
  finished: boolean // ya respondió la encuesta
  creation_time: string
}

export interface ChatMessage {
  uuid: string
  order: string
  senderType: 'client' | 'shop' | 'system'
  senderName: string
  message: string
  creation_time: string
}

export interface DemoState {
  version: number
  sessionUser: string | null
  cart: Cart | null
  categories: Category[]
  users: User[]
  shops: Shop[]
  groups: Group[]
  products: Product[]
  comments: Comment[]
  orders: Order[]
  chat: ChatMessage[]
}
