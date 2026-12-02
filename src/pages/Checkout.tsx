import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Banknote, CreditCard, Smartphone, type GlyphIcon as LucideIcon } from '../components/Glyphs'
import { Page } from '../components/Layout'
import { EmptyState, ErrorText, Field, PageBand, Thumb, focusFirstInvalid } from '../components/ui'
import { artFor } from '../components/FoodArt'
import { cartTotals, createOrder, currentUser, login, useDemo } from '../mock/store'
import { DEMO_CLIENT_ID } from '../mock/seed'
import type { PaymentMethod } from '../mock/types'
import { money, points } from '../lib/format'

const METHODS: { id: PaymentMethod; label: string; hint: string; Icon: LucideIcon }[] = [
  { id: 'cash', label: 'Efectivo', hint: 'Pagas al recibir el pedido.', Icon: Banknote },
  { id: 'nequi', label: 'Nequi', hint: 'Transferencia a la tienda. En la demo no se mueve dinero.', Icon: Smartphone },
  { id: 'online', label: 'Pago en línea', hint: 'Botón de pagos. En la demo no se cobra nada.', Icon: CreditCard },
]

export default function Checkout() {
  const nav = useNavigate()
  const user = useDemo(s => currentUser(s))
  const cart = useDemo(s => s.cart)
  const shop = useDemo(s => s.shops.find(x => x.uuid === s.cart?.shop))
  const [locId, setLocId] = useState('')
  const [when, setWhen] = useState<'asap' | 'later'>('asap')
  const [date, setDate] = useState('')
  const [method, setMethod] = useState<PaymentMethod | ''>('')
  const [nequi, setNequi] = useState('')
  const [instructions, setInstructions] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [sending, setSending] = useState(false)

  if (!cart || !shop) {
    return <Page title="Carrito vacío" wide={false}><EmptyState as="h1" art="empty-cart" tone="verdura" title="Tu carrito está vacío"><p>Elige una tienda, agrega lo que se te antoje y vuelve aquí para enviar el pedido.</p><p className="small">Hay verduras de Jamundí, café del Centro y almuerzos de Tequendama esperando.</p><p><Link className="btn btn-primary" to="/">Ver las tiendas</Link></p></EmptyState></Page>
  }
  if (!user) {
    return (
      <Page title="Entrar" wide={false}>
        <EmptyState as="h1" art="pot" tone="platos" title="Entra para enviar tu pedido"><p>En la demo no hay contraseñas.</p><p><button className="btn btn-primary" onClick={() => login(DEMO_CLIENT_ID)}>Entrar como Camila Rojas</button></p></EmptyState>
      </Page>
    )
  }

  const t = cartTotals(cart)
  const noPoints = t.total_points > user.points
  const chosenLoc = user.locations.find(l => l.uuid === (locId || user.locations[0]?.uuid))

  const send = () => {
    const errs: Record<string, string> = {}
    if (!chosenLoc) errs.loc = 'Elige dónde entregamos el pedido.'
    if (!method && t.total > 0) errs.method = 'Elige cómo vas a pagar.'
    if (when === 'later' && !date) errs.date = 'Indica la fecha y hora de entrega.'
    if (method === 'nequi' && !nequi.trim()) errs.nequi = 'Escribe el número de Nequi desde el que pagas.'
    setErrors(errs)
    const first = Object.keys(errs)[0]
    if (first) { focusFirstInvalid(); return }
    setSending(true)
    setTimeout(() => {
      const res = createOrder({ delivery_location: chosenLoc!, delivery_date: when === 'asap' ? 'asap' : date, instructions, payment_method: (method || 'cash') as PaymentMethod, nequi_account: nequi || undefined })
      setSending(false)
      if (res.ok) nav(`/check/${res.order.uuid}`)
      else setErrors({ general: res.error })
    }, 700)
  }

  return (
    <Page title="Verifica el pedido">
      <PageBand art={artFor({ category: shop.categories[0] }).kind} tone={shop.categories[0]} eyebrow={`${shop.name} · ${shop.neighborhood}`} title="Verifica el pedido">
        {chosenLoc ? `Llega a tu ${chosenLoc.name.toLowerCase()}, ${chosenLoc.label.split(',').slice(-2).join(',').trim()}. El domicilio no tiene costo.` : 'Elige dónde lo entregamos en Cali. El domicilio no tiene costo.'}
      </PageBand>
      {errors.general && <p className="notice notice-danger mt-3" role="alert">{errors.general}</p>}
      {noPoints && <p className="notice mt-3">Tienes {points(user.points)} puntos y el pedido cuesta {points(t.total_points)}.</p>}

      <div className="two-col mt-4">
        <div className="stack" style={{ ['--gap' as string]: '20px' }}>
          <section className={`card${errors.loc ? ' is-invalid' : ''}`} id="f-loc" aria-labelledby="h-loc">
            <h2 id="h-loc" style={{ fontSize: '1.125rem' }}>Dónde entregamos</h2>
            {errors.loc && <div className="mt-2"><ErrorText>{errors.loc}</ErrorText></div>}
            <div className="mt-3">
              {user.locations.map(l => (
                <label key={l.uuid} className="choice">
                  <input type="radio" name="loc" checked={chosenLoc?.uuid === l.uuid} onChange={() => setLocId(l.uuid)} />
                  <span><span className="strong">{l.name}</span> · {l.label}<br /><span className="small muted">{l.description}</span></span>
                </label>
              ))}
            </div>
            <p className="xs muted mt-2">En el sitio real aquí se busca la dirección en un mapa. La demo usa direcciones guardadas.</p>
          </section>

          <section className="card" id="f-date" aria-labelledby="h-when">
            <h2 id="h-when" style={{ fontSize: '1.125rem' }}>Cuándo</h2>
            <div className="mt-3">
              <label className="choice"><input type="radio" name="when" checked={when === 'asap'} onChange={() => setWhen('asap')} /><span>Lo antes posible</span></label>
              <label className="choice"><input type="radio" name="when" checked={when === 'later'} onChange={() => setWhen('later')} /><span>Programar fecha y hora</span></label>
            </div>
            {when === 'later' && <Field label="Fecha y hora" htmlFor="date" error={errors.date}><input id="date" type="datetime-local" className="input" value={date} onChange={e => setDate(e.target.value)} aria-invalid={!!errors.date} /></Field>}
          </section>

          <section className={`card${errors.method ? ' is-invalid' : ''}`} id="f-method" aria-labelledby="h-pay">
            <h2 id="h-pay" style={{ fontSize: '1.125rem' }}>Cómo pagas</h2>
            {errors.method && <div className="mt-2"><ErrorText>{errors.method}</ErrorText></div>}
            <div className="mt-3">
              {METHODS.map(({ id, label, hint, Icon }) => (
                <label key={id} className="choice">
                  <input type="radio" name="pay" checked={method === id} onChange={() => setMethod(id)} />
                  <span><span className="strong row" style={{ gap: 8 }}><Icon size={16} aria-hidden />{label}</span><span className="small muted">{hint}</span></span>
                </label>
              ))}
            </div>
            {method === 'nequi' && (
              <div id="f-nequi"><Field label="Número de Nequi" htmlFor="nequi" error={errors.nequi}>
                <input id="nequi" className="input" inputMode="tel" value={nequi} onChange={e => setNequi(e.target.value)} aria-invalid={!!errors.nequi} />
              </Field></div>
            )}
          </section>

          <section className="card">
            <Field label="Notas para la tienda" htmlFor="notes" hint="Opcional. Por ejemplo, portería o alergias.">
              <textarea id="notes" className="textarea" rows={2} value={instructions} onChange={e => setInstructions(e.target.value)} />
            </Field>
          </section>
        </div>

        <aside className="sticky-aside" aria-label="Resumen del pedido">
          <div className="card">
            <div className="row">
              <Thumb name={shop.name} src={shop.image} category={shop.categories[0]} size={44} />
              <h2 style={{ fontSize: '1.125rem' }}>{shop.name}</h2>
            </div>
            <ul className="mt-3 scroll-list">
              {cart.lines.map(l => (
                <li key={l.lineId} className="row between" style={{ alignItems: 'flex-start', padding: '6px 0' }}>
                  <span>{l.quantity}× {l.name}{l.selected.length > 0 && <span className="small muted"><br />{l.selected.map(o => o.name).join(', ')}</span>}</span>
                  <span>{l.total > 0 ? money(l.total) : ''}</span>
                </li>
              ))}
            </ul>
            <div className="aside-foot">
            <hr className="rule" />
            <div className="row between"><span className="muted">Domicilio</span><span>Sin costo</span></div>
            <div className="row between mt-2"><span className="strong">Total</span><span className="strong">{money(t.total)}{t.total_points > 0 && ` + ${points(t.total_points)} pts`}</span></div>
            {t.total_points_reward > 0 && <p className="xs muted mt-2">Recibirás {t.total_points_reward} puntos al recibir el pedido.</p>}
            <button className="btn btn-primary btn-block mt-3" disabled={sending || noPoints} onClick={send}>{sending ? 'Enviando…' : 'Enviar pedido'}</button>
            </div>
          </div>
        </aside>
      </div>
    </Page>
  )
}
