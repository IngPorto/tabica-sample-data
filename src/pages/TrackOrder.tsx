import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check, Pause, Play, Send, Star } from '../components/Glyphs'
import { Page } from '../components/Layout'
import { ConfirmDialog, EmptyState, PageBand, Thumb } from '../components/ui'
import { artFor } from '../components/FoodArt'
import { advanceOrder, cancelOrder, currentStateIndex, getOrder, isCancelled, sendChat, submitReview, useDemo } from '../mock/store'
import type { Order } from '../mock/types'
import { clock, money, points } from '../lib/format'

export function Stepper({ order }: { order: Order }) {
  const cancelled = isCancelled(order)
  return (
    <ol className="stepper">
      {order.states.filter(s => (s.uuid as string) !== 'cancelled').map(s => {
        const cls = cancelled ? '' : s.status === 'done' ? 'done' : s.status === 'in_progress' ? 'current' : ''
        return (
          <li key={s.uuid} className={cls} aria-current={cls === 'current' ? 'step' : undefined}>
            <span className="dot">{cls === 'done' && <Check size={14} aria-hidden />}</span>
            <div>
              <p className="strong">{s.name}</p>
              <p className="small muted">{s.description}{s.closing_time && !cancelled ? ` · ${clock(s.closing_time)}` : ''}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export default function TrackOrder() {
  const { id = '' } = useParams()
  const order = useDemo(() => getOrder(id))
  const shop = useDemo(s => s.shops.find(x => x.uuid === order?.shop))
  const allChat = useDemo(s => s.chat)
  const chat = useMemo(() => allChat.filter(m => m.order === id), [allChat, id])
  const [text, setText] = useState('')
  const [simulating, setSimulating] = useState(false)
  const [rating, setRating] = useState(0)
  const [review, setReview] = useState('')
  const [askCancel, setAskCancel] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => { boxRef.current?.scrollTo({ top: boxRef.current.scrollHeight }) }, [chat.length])

  // Sin una tienda real del otro lado, la demo puede avanzar el pedido sola.
  useEffect(() => {
    if (!simulating) return
    const t = setInterval(() => {
      const o = getOrder(id)
      if (!o || isCancelled(o) || o.states[o.states.length - 1].status === 'done') { setSimulating(false); return }
      advanceOrder(id)
    }, 3500)
    return () => clearInterval(t)
  }, [simulating, id])

  if (!order || !shop) return <Page title="Pedido no encontrado"><EmptyState as="h1" art="pot" tone="platos" title="No encontramos ese pedido"><p><Link to="/deliveries">Ver mis pedidos</Link></p></EmptyState></Page>

  const cancelled = isCancelled(order)
  const delivered = order.states[order.states.length - 1].status === 'done' && !cancelled
  const idx = currentStateIndex(order)
  const canCancel = !cancelled && !delivered && idx <= 1

  return (
    <Page title={`Pedido ${order.code}`}>
      <PageBand art={artFor({ category: shop.categories[0] }).kind} tone={shop.categories[0]} eyebrow={`Pedido a ${shop.name} · ${shop.neighborhood}`} title={order.code}>
        {cancelled ? 'Este pedido ya no sigue en marcha.' : `${delivered ? 'Llegó a' : 'Va para'} ${order.delivery_location.name.toLowerCase()}, ${order.delivery_location.label.split(',').slice(-2).join(',').trim()}.`}
      </PageBand>
      {cancelled && <p className="notice notice-danger mt-3" role="status">{order.states[order.states.length - 1].description}</p>}
      {delivered && !order.finished && <p className="notice notice-ok mt-3" role="status">Entregado. Cuéntanos cómo estuvo más abajo.</p>}

      <div className="two-col mt-4">
        <div className="stack" style={{ ['--gap' as string]: '20px' }}>
          <section className="card" aria-labelledby="h-est">
            <h2 id="h-est" style={{ fontSize: '1.125rem', marginBottom: 16 }}>Estado del pedido</h2>
            <Stepper order={order} />
            <div className="row row-wrap mt-4">
              {!cancelled && !delivered && (
                <button className="btn btn-secondary btn-sm" onClick={() => setSimulating(s => !s)}>
                  {simulating ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}{simulating ? 'Pausar simulación' : 'Simular avance del pedido'}
                </button>
              )}
              {canCancel && <button className="btn btn-danger btn-sm" onClick={() => setAskCancel(true)}>Cancelar pedido</button>}
            </div>
            <p className="xs muted mt-3">En el sitio real la tienda y el repartidor actualizan estos estados y los ves en vivo.</p>
          </section>

          <section className="card" aria-labelledby="h-chat">
            <h2 id="h-chat" style={{ fontSize: '1.125rem', marginBottom: 12 }}>Chat con la tienda</h2>
            <div className="chat" ref={boxRef} role="log" aria-live="polite" aria-label="Mensajes">
              {chat.map(m => (
                <div key={m.uuid} className={`msg ${m.senderType === 'client' ? 'mine' : m.senderType === 'system' ? 'system' : ''}`}>
                  {m.senderType === 'shop' && <span className="xs strong" style={{ display: 'block' }}>{m.senderName}</span>}
                  {m.message}
                </div>
              ))}
            </div>
            <form className="row mt-3" onSubmit={e => { e.preventDefault(); sendChat(order.uuid, text, 'client'); setText('') }}>
              <label className="sr-only" htmlFor="chat-in">Mensaje</label>
              <input id="chat-in" className="input" placeholder="Escribe un mensaje" value={text} onChange={e => setText(e.target.value)} />
              <button className="btn btn-primary btn-icon" type="submit" aria-label="Enviar mensaje" disabled={!text.trim()}><Send size={18} aria-hidden /></button>
            </form>
          </section>

          {delivered && !order.finished && (
            <section className="card" aria-labelledby="h-rev">
              <h2 id="h-rev" style={{ fontSize: '1.125rem' }}>¿Cómo estuvo {shop.name}?</h2>
              <div className="stars mt-2" role="radiogroup" aria-label="Calificación">
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} type="button" role="radio" aria-checked={rating === n} className={n <= rating ? 'on' : ''} onClick={() => setRating(n)} aria-label={`${n} de 5`}><Star className="icon" aria-hidden /></button>
                ))}
              </div>
              <div className="field"><label className="label" htmlFor="rev">Comentario <span className="muted" style={{ fontWeight: 400 }}>(opcional)</span></label>
                <textarea id="rev" className="textarea" rows={2} value={review} onChange={e => setReview(e.target.value)} /></div>
              <button className="btn btn-primary mt-3" disabled={!rating} onClick={() => submitReview(order.uuid, rating, review)}>Publicar reseña</button>
            </section>
          )}
          {order.finished && <p className="notice notice-ok">Gracias por tu reseña.</p>}
        </div>

        <aside className="sticky-aside" aria-label="Detalle del pedido">
          <div className="card">
            <div className="row"><Thumb name={shop.name} src={shop.image} category={shop.categories[0]} size={44} /><Link to={`/tienda/${shop.uuid}`} className="strong link-block">{shop.name}</Link></div>
            <ul className="mt-3 scroll-list">
              {order.lines.map(l => <li key={l.lineId} className="row between small" style={{ padding: '4px 0' }}><span>{l.quantity}× {l.name}</span><span>{l.total > 0 ? money(l.total) : ''}</span></li>)}
            </ul>
            <div className="aside-foot">
            <hr className="rule" />
            <div className="row between"><span className="strong">Total</span><span className="strong">{money(order.total)}{order.total_points > 0 && ` + ${points(order.total_points)} pts`}</span></div>
            <p className="small muted mt-3">Entrega: {order.delivery_location.name}, {order.delivery_location.label}</p>
            <p className="small muted">Pago: {order.payment_method === 'cash' ? 'efectivo' : order.payment_method === 'nequi' ? 'Nequi' : 'en línea'}{order.paid ? ' · pagado' : ''}</p>
            </div>
          </div>
        </aside>
      </div>

      <ConfirmDialog open={askCancel} title="Cancelar el pedido" message="La tienda será avisada. Si pagaste con puntos, se te devuelven." confirmLabel="Cancelar pedido" danger
        onCancel={() => setAskCancel(false)} onConfirm={() => { cancelOrder(order.uuid, 'client'); setAskCancel(false) }} />
    </Page>
  )
}
