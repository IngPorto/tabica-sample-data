import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Page } from '../components/Layout'
import { EmptyState, PageBand, Thumb } from '../components/ui'
import { catClass } from '../components/FoodArt'
import { currentStateIndex, currentUser, isCancelled, login, useDemo } from '../mock/store'
import { DEMO_CLIENT_ID } from '../mock/seed'
import { money, timeAgo } from '../lib/format'

export default function Deliveries() {
  const user = useDemo(s => currentUser(s))
  const orders = useDemo(s => s.orders)
  const shops = useDemo(s => s.shops)
  const mine = useMemo(() => orders.filter(o => o.user === user?.uuid), [orders, user])

  if (!user) {
    return <Page title="Mis pedidos" wide={false}><EmptyState as="h1" art="no-orders" tone="verdura" title="Entra para ver tus pedidos"><p>Aquí quedan los pedidos que hagas a las tiendas de barrio de Cali.</p><p><button className="btn btn-primary" onClick={() => login(DEMO_CLIENT_ID)}>Entrar como Camila Rojas</button></p></EmptyState></Page>
  }

  return (
    <Page title="Mis pedidos" wide={false}>
      <PageBand art="basket" tone="verdura" eyebrow={`${user.neighborhood ? `${user.neighborhood} · ` : ''}Cali`} title="Mis pedidos">
        {mine.length > 0 ? `Llevas ${mine.length} ${mine.length === 1 ? 'pedido' : 'pedidos'} a tiendas de barrio.` : 'Todavía no le has pedido a ninguna tienda.'}
      </PageBand>
      {mine.length === 0 ? (
        <EmptyState art="no-orders" tone="verdura" title="Aún no tienes pedidos"><p>Cuando pidas, aquí verás en qué paso va cada uno.</p><p><Link className="btn btn-primary" to="/">Ver las tiendas</Link></p></EmptyState>
      ) : (
        <ul className="stack mt-4" style={{ ['--gap' as string]: '12px' }}>
          {mine.map(o => {
            const shop = shops.find(s => s.uuid === o.shop)
            const cancelled = isCancelled(o)
            const state = cancelled ? 'Cancelado' : o.states[Math.max(0, currentStateIndex(o))].name
            const done = !cancelled && o.states[o.states.length - 1].status === 'done'
            return (
              <li key={o.uuid}>
                <Link to={`/check/${o.uuid}`} className={`card row order-card ${catClass(shop?.categories[0])}`} style={{ textDecoration: 'none', color: 'inherit', alignItems: 'flex-start' }}>
                  <Thumb name={shop?.name ?? '?'} src={shop?.image} category={shop?.categories[0]} size={56} />
                  <div className="grow">
                    <p className="strong">{shop?.name} <span className="muted small" style={{ fontWeight: 400 }}>· {shop?.neighborhood} · {o.code}</span></p>
                    <p className="small muted clamp-2">{o.lines.map(l => `${l.quantity}× ${l.name}`).join(', ')}</p>
                    <p className="xs muted mt-1">{timeAgo(o.creation_time)}</p>
                  </div>
                  <div className="right">
                    <p className="strong">{money(o.total)}</p>
                    <span className={`badge ${cancelled ? 'badge-danger' : done ? 'badge-ok' : 'badge-warn'}`}>{state}</span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Page>
  )
}
