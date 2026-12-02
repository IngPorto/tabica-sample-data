import { useMemo, type ReactNode } from 'react'
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom'
import { Page } from '../components/Layout'
import { Thumb } from '../components/ui'
import { catClass } from '../components/FoodArt'
import { advanceOrder, cancelOrder, currentStateIndex, currentUser, isCancelled, login, shopOfUser, useDemo } from '../mock/store'
import { DEMO_SHOP_ADMIN_ID } from '../mock/seed'
import { money, timeAgo } from '../lib/format'
import { Stepper } from './TrackOrder'
import { ConfirmDialog, EmptyState } from '../components/ui'
import { useState } from 'react'

/** Entrada del aliado (/aliado). */
export function AliadoLanding() {
  const nav = useNavigate()
  return (
    <Page title="Aliados" wide={false}>
      <h1>Vende en Tabica</h1>
      <p className="muted mt-2" style={{ fontSize: '1.0625rem' }}>Recibe pedidos, administra tu catálogo y responde a tus clientes desde un solo panel.</p>
      <div className="card mt-4">
        <h2 style={{ fontSize: '1.125rem' }}>Entrar a la demo como aliada</h2>
        <p className="muted small mt-1">No hay contraseñas. Entras como Marta Villegas, dueña de Cocina de Doña Marta.</p>
        <button className="btn btn-primary mt-3" onClick={() => { login(DEMO_SHOP_ADMIN_ID); nav('/aliado/dashboard') }}>Entrar al panel</button>
      </div>
    </Page>
  )
}

function NeedShop() {
  return <Page title="Panel de la tienda" wide={false}><EmptyState as="h1" art="pot" tone="platos" title="Esta sección es para aliados"><p><Link className="btn btn-primary" to="/aliado">Entrar como aliada</Link></p></EmptyState></Page>
}

/** Marco común del panel: cabecera de la tienda y pestañas. */
export function AdminShell({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  const user = useDemo(s => currentUser(s))
  const shop = useDemo(s => shopOfUser(s))
  if (!user || !shop) return <NeedShop />
  return (
    <Page title={`${title} · ${shop.name}`}>
      <div className={`band textured ${catClass(shop.categories[0])}`}>
        <Thumb name={shop.name} src={shop.image} category={shop.categories[0]} size={64} round />
        <div style={{ minWidth: 0 }}>
          <p className="place">Panel de la tienda · {shop.neighborhood}, Cali</p>
          <h1>{shop.name}</h1>
          <p>{shop.maker} · desde {shop.since}</p>
        </div>
        <Link className="btn btn-secondary btn-sm" to={`/tienda/${shop.uuid}`}>Ver como cliente</Link>
      </div>
      <nav className="admin-tabs" aria-label="Secciones del panel">
        <NavLink to="/aliado/dashboard" end>Pedidos</NavLink>
        <NavLink to="/aliado/catalogo">Catálogo</NavLink>
        <NavLink to="/aliado/tiendas/editar">Datos de la tienda</NavLink>
      </nav>
      <div className="row between row-wrap" style={{ marginBottom: 16 }}>
        <h2>{title}</h2>
        {actions}
      </div>
      {children}
    </Page>
  )
}

const COLUMNS = [
  { id: 'received', title: 'Recibidos', empty: 'Cuando llegue un pedido nuevo, aparece aquí y suena la campana.' },
  { id: 'preparing', title: 'En preparación', empty: 'Aceptas un pedido y pasa aquí mientras lo cocinas o lo alistas.' },
  { id: 'ready', title: 'Listos', empty: 'Pedidos empacados que esperan a quien los lleve.' },
  { id: 'onroad', title: 'En camino', empty: 'Pedidos que ya salieron hacia la puerta del cliente.' },
  { id: 'delivered', title: 'Entregados', empty: 'Aquí se juntan las ventas cerradas.' },
] as const

export function AliadoDashboard() {
  const nav = useNavigate()
  const shop = useDemo(s => shopOfUser(s))
  const orders = useDemo(s => s.orders)
  const mine = useMemo(() => orders.filter(o => o.shop === shop?.uuid), [orders, shop])
  const column = (o: (typeof mine)[number]) => (isCancelled(o) ? 'cancelled' : o.states[Math.max(0, currentStateIndex(o))].uuid)
  if (!shop) return <AdminShell title="Pedidos"><span /></AdminShell>
  const active = mine.filter(o => !['delivered', 'cancelled'].includes(column(o))).length
  const sales = mine.filter(o => column(o) === 'delivered').reduce((s, o) => s + o.total, 0)
  const cancelled = mine.filter(o => column(o) === 'cancelled').length

  return (
    <AdminShell title="Pedidos">
      <div className="summary">
        <div className="summary-main">
          <p className="num">{active}</p>
          <div><p className="strong">{active === 1 ? 'pedido en curso' : 'pedidos en curso'}</p><p className="small" style={{ color: 'var(--ink-2)' }}>{active > 0 ? 'Míralos en las columnas de abajo.' : 'Cuando entre uno, suena la campana.'}</p></div>
        </div>
        <dl className="summary-side">
          <div><dt>Vendido (entregados)</dt><dd>{money(sales)}</dd></div>
          <div><dt>Cancelados</dt><dd>{cancelled}</dd></div>
        </dl>
      </div>
      <div className="kanban">
        {COLUMNS.map(col => {
          const list = mine.filter(o => column(o) === col.id)
          return (
            <section key={col.id} className="kcol" aria-label={col.title}>
              <h3>{col.title} ({list.length})</h3>
              {list.length === 0 && <p className="empty-col">{col.empty}</p>}
              {list.map(o => (
                <button key={o.uuid} className="kcard" onClick={() => nav(`/aliado/orden/${o.uuid}`)}>
                  <span className="row between"><span className="strong small">{o.code}</span><span className="small">{money(o.total)}</span></span>
                  <span className="xs muted clamp-2" style={{ display: 'block' }}>{o.lines.map(l => `${l.quantity}× ${l.name}`).join(', ')}</span>
                  <span className="xs muted">{timeAgo(o.creation_time)}</span>
                </button>
              ))}
            </section>
          )
        })}
      </div>
    </AdminShell>
  )
}

const NEXT_LABEL: Record<string, string> = {
  received: 'Aceptar y empezar a preparar',
  preparing: 'Marcar como lista',
  ready: 'Salió a entregar',
  onroad: 'Marcar como entregada',
}

export function AliadoOrder() {
  const { id = '' } = useParams()
  const orders = useDemo(s => s.orders)
  const users = useDemo(s => s.users)
  const shop = useDemo(s => shopOfUser(s))
  const [askReject, setAskReject] = useState(false)
  const order = orders.find(o => o.uuid === id)
  if (!shop) return <AdminShell title="Pedido"><span /></AdminShell>
  if (!order || order.shop !== shop.uuid) return <AdminShell title="Pedido"><EmptyState art="pot" tone="platos" title="Pedido no encontrado"><p><Link to="/aliado/dashboard">Volver a los pedidos</Link></p></EmptyState></AdminShell>

  const client = users.find(u => u.uuid === order.user)
  const cancelled = isCancelled(order)
  const idx = currentStateIndex(order)
  const current = order.states[Math.max(0, idx)]
  const done = !cancelled && order.states[order.states.length - 1].status === 'done'

  return (
    <AdminShell title={`Pedido ${order.code}`} actions={<Link to="/aliado/dashboard" className="btn btn-ghost btn-sm">← Todos los pedidos</Link>}>
      <div className="two-col">
        <section className="card" aria-labelledby="h-gest">
          <h3 id="h-gest" style={{ marginBottom: 16 }}>Estado</h3>
          <Stepper order={order} />
          <div className="mt-4">
            {cancelled && <p className="notice notice-danger">El pedido fue cancelado.</p>}
            {done && <p className="notice notice-ok">Pedido entregado.</p>}
            {!cancelled && !done && (
              <div className="row row-wrap">
                <button className="btn btn-primary" onClick={() => advanceOrder(order.uuid)}>{NEXT_LABEL[current.uuid]}</button>
                {idx <= 1 && <button className="btn btn-danger" onClick={() => setAskReject(true)}>Rechazar</button>}
              </div>
            )}
          </div>
        </section>
        <aside className="card" aria-label="Detalle">
          <div className="row"><Thumb name={client?.name ?? '?'} src={client?.image} size={40} round /><div><p className="strong">{client?.name}</p><p className="xs muted">Teléfono de ejemplo</p></div></div>
          <p className="small mt-3"><span className="strong">Entrega:</span> {order.delivery_location.label}</p>
          <p className="small"><span className="strong">Cuándo:</span> {order.delivery_date === 'asap' ? 'Lo antes posible' : new Date(order.delivery_date).toLocaleString('es-CO')}</p>
          <p className="small"><span className="strong">Pago:</span> {order.payment_method === 'cash' ? 'Efectivo' : order.payment_method === 'nequi' ? 'Nequi' : 'En línea'} · {order.paid ? 'pagado' : 'pendiente'}</p>
          {order.instructions && <p className="small"><span className="strong">Notas del cliente:</span> {order.instructions}</p>}
          <hr className="rule" />
          {order.lines.map(l => (
            <div key={l.lineId} className="small" style={{ padding: '4px 0' }}>
              <div className="row between"><span>{l.quantity}× {l.name}</span><span>{l.total > 0 ? money(l.total) : ''}</span></div>
              {l.selected.length > 0 && <span className="xs muted">{l.selected.map(o => o.name).join(', ')}</span>}
            </div>
          ))}
          <hr className="rule" />
          <div className="row between"><span className="strong">Total</span><span className="strong">{money(order.total)}</span></div>
        </aside>
      </div>
      <ConfirmDialog open={askReject} title="Rechazar el pedido" message="El cliente será avisado y, si pagó con puntos, se le devuelven." confirmLabel="Rechazar pedido" danger
        onCancel={() => setAskReject(false)} onConfirm={() => { cancelOrder(order.uuid, 'shop'); setAskReject(false) }} />
    </AdminShell>
  )
}
