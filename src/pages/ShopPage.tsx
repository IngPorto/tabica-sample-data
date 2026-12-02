import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BadgeCheck, MapPin, Minus, Phone, Plus } from '../components/Glyphs'
import { CartSummary, Page } from '../components/Layout'
import { Dialog, EmptyState, ErrorText, Rating, Thumb, focusFirstInvalid, toast } from '../components/ui'
import { catClass } from '../components/FoodArt'
import { addToCart, getShopDetail, priceLine } from '../mock/store'
import type { Product, ProductCondition, SelectedOption } from '../mock/types'
import { categoryNames, money, points, priceTier, timeAgo } from '../lib/format'

type Detail = NonNullable<Awaited<ReturnType<typeof getShopDetail>>>

function ProductCard({ product, category, onOpen }: { product: Product; category?: string; onOpen: () => void }) {
  const soldOut = product.available_quantity < 1
  return (
    <button className="product" disabled={soldOut} onClick={onOpen} aria-label={soldOut ? `${product.name}, agotado` : undefined}>
      <div className="body" style={{ minWidth: 0 }}>
        <h3>{product.name}</h3>
        <p className="muted small clamp-2 mt-1">{product.description}</p>
        <p className="mt-2">
          <span className="price">{money(Math.round(product.price * (1 - product.discount)))}</span>
          {product.discount > 0 && <del className="price">{money(product.price)}</del>}
        </p>
        <p className="mt-1 row row-wrap" style={{ gap: 6 }}>
          {soldOut && <span className="badge badge-danger">Agotado</span>}
          {product.discount > 0 && <span className="badge badge-deal">-{Math.round(product.discount * 100)}%</span>}
          {product.points_cost > 0 && <span className="badge badge-warn">{points(product.points_cost)} pts</span>}
        </p>
      </div>
      <Thumb name={product.name} src={product.image} productId={product.uuid} category={product.categories[0] ?? category} size={104} />
    </button>
  )
}

/** Detalle de producto con sus condiciones (grupos de opciones obligatorias, opcionales o múltiples). */
function ProductDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const [selection, setSelection] = useState<Record<string, SelectedOption[]>>({})
  const [qty, setQty] = useState(1)
  const [instructions, setInstructions] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const selected = useMemo(() => Object.values(selection).flat(), [selection])
  const { total } = priceLine(product, selected, qty)

  const toggle = (cond: ProductCondition, opt: ProductCondition['options'][number]) => {
    const item: SelectedOption = { condition: cond.uuid, conditionName: cond.name, option: opt.uuid, name: opt.name, price: opt.price }
    setErrors(e => ({ ...e, [cond.uuid]: '' }))
    setSelection(prev => {
      const current = prev[cond.uuid] ?? []
      if (cond.selectable_quantity === 1) return { ...prev, [cond.uuid]: [item] }
      if (current.some(o => o.option === opt.uuid)) return { ...prev, [cond.uuid]: current.filter(o => o.option !== opt.uuid) }
      if (current.length >= cond.selectable_quantity) return prev
      return { ...prev, [cond.uuid]: [...current, item] }
    })
  }

  const submit = () => {
    const errs: Record<string, string> = {}
    product.conditions.forEach(c => { if (c.required && !selection[c.uuid]?.length) errs[c.uuid] = `Elige una opción de “${c.name}”.` })
    setErrors(errs)
    if (Object.keys(errs).length) { focusFirstInvalid(); return }
    addToCart(product, selected, qty, instructions)
    toast(`${product.name} se agregó al carrito`)
    onClose()
  }

  return (
    <Dialog open onClose={onClose} title={product.name} size="lg"
      footer={<>
        <div className="qty" role="group" aria-label="Cantidad">
          <button onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="Disminuir cantidad"><Minus size={16} aria-hidden /></button>
          <output aria-live="polite">{qty}</output>
          <button onClick={() => setQty(q => q + 1)} aria-label="Aumentar cantidad"><Plus size={16} aria-hidden /></button>
        </div>
        <button className="btn btn-primary grow" onClick={submit}>
          Agregar {total > 0 && `· ${money(total)}`}{product.points_cost > 0 && ` · ${points(product.points_cost * qty)} pts`}
        </button>
      </>}>
      <div className="dialog-art">
        <Thumb name={product.name} src={product.image} productId={product.uuid} category={product.categories[0]} size={72} />
        <p className="muted">{product.description}</p>
      </div>
      {product.points_reward > 0 && <p className="small mt-2"><span className="badge">Gana {product.points_reward} puntos por unidad</span></p>}
      {product.conditions.map(c => (
        <fieldset key={c.uuid} id={`cond-${c.uuid}`} className={`mt-4${errors[c.uuid] ? ' is-invalid' : ''}`} style={errors[c.uuid] ? { border: 0, margin: 0, padding: '0 0 0 12px' } : { border: 0, padding: 0, margin: 0 }}>
          <legend className="strong" style={{ padding: 0 }}>{c.name}</legend>
          <p className="small muted mb-1" style={{ marginBottom: 8 }}>
            {c.selectable_quantity === 1 ? (c.required ? 'Obligatorio · elige una' : 'Opcional · elige una') : `Opcional · hasta ${c.selectable_quantity}`}
          </p>
          {errors[c.uuid] && <div style={{ marginBottom: 8 }}><ErrorText>{errors[c.uuid]}</ErrorText></div>}
          {c.options.filter(o => o.available_quantity > 0).map(o => {
            const checked = !!selection[c.uuid]?.some(s => s.option === o.uuid)
            const full = c.selectable_quantity > 1 && !checked && (selection[c.uuid]?.length ?? 0) >= c.selectable_quantity
            return (
              <label key={o.uuid} className={`choice${full ? ' is-full' : ''}`}>
                <input type={c.selectable_quantity === 1 ? 'radio' : 'checkbox'} name={c.uuid} checked={checked} disabled={full} onChange={() => toggle(c, o)} />
                <span className="row between grow"><span>{o.name}</span><span className="muted">{o.price > 0 ? `+${money(o.price)}` : ''}</span></span>
              </label>
            )
          })}
        </fieldset>
      ))}
      <div className="field mt-4">
        <label className="label" htmlFor="instr">Notas para la tienda <span className="muted" style={{ fontWeight: 400 }}>(opcional)</span></label>
        <textarea id="instr" className="textarea" rows={2} value={instructions} onChange={e => setInstructions(e.target.value)} />
      </div>
    </Dialog>
  )
}

export default function ShopPage() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const [data, setData] = useState<Detail | null | undefined>(undefined)
  const [open, setOpen] = useState<Product | null>(null)
  const [active, setActive] = useState('menu')

  useEffect(() => { setData(undefined); getShopDetail(id).then(setData); window.scrollTo(0, 0) }, [id])

  useEffect(() => {
    if (!data) return
    const ids = ['menu', 'info', 'resenas']
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id) })
    }, { rootMargin: '-30% 0px -60% 0px' })
    ids.forEach(i => { const el = document.getElementById(i); if (el) obs.observe(el) })
    return () => obs.disconnect()
  }, [data])

  if (data === undefined) return <Page title="Cargando"><div className="skeleton" style={{ height: 160 }} aria-label="Cargando tienda" /></Page>
  if (data === null) return <Page title="Tienda no encontrada"><EmptyState as="h1" art="no-results" tone="verdura" title="No encontramos esa tienda"><p><Link to="/">Volver a las tiendas</Link></p></EmptyState></Page>

  const { shop, groups, products, comments, categoriesDetails } = data
  const pct = (v: number) => Math.round((v / 5) * 100)

  return (
    <Page title={shop.name}>
      <div className={`shop-hero textured ${catClass(shop.categories[0])}`}>
        <Thumb name={shop.name} src={shop.image} category={shop.categories[0]} size={128} />
        <div style={{ minWidth: 0 }}>
          <p className="place">{shop.neighborhood} · desde {shop.since}</p>
          <h1 className="row row-wrap" style={{ gap: 8 }}>{shop.name}{shop.verified && <BadgeCheck size={22} aria-label="Tienda verificada" style={{ color: 'var(--brand)' }} />}</h1>
          <p className="small" style={{ color: 'var(--ink-2)' }}>{categoryNames(categoriesDetails)} · {priceTier(shop.average_products_cost)}</p>
          <div className="meta-line mt-2" style={{ color: 'var(--ink-2)' }}>
            <Rating value={shop.global_rating} count={shop.quantity_users_rating} />
            <span>Pedido mínimo {money(shop.minimum_delivery_cost)}</span>
          </div>
        </div>
        <blockquote className="voice">
          <p>“{shop.voice}”</p>
          <footer>{shop.maker}</footer>
        </blockquote>
      </div>

      <nav className={`subnav ${catClass(shop.categories[0])}`} aria-label="Secciones de la tienda">
        <div className="wrap">
          {[['menu', 'Menú'], ['info', 'Información'], ['resenas', 'Reseñas']].map(([i, l]) => (
            <a key={i} href={`#${i}`} aria-current={active === i}>{l}</a>
          ))}
        </div>
      </nav>

      <div className={`two-col mt-3 ${catClass(shop.categories[0])}`} style={{ ['--aside-offset' as string]: '64px' }}>
        <div>
          <div id="menu" style={{ scrollMarginTop: 120 }}>
            {groups.filter(g => g.visible).map(g => {
              const items = products.filter(p => p.group === g.uuid)
              if (!items.length) return null
              return (
                <section key={g.uuid} aria-labelledby={`g-${g.uuid}`}>
                  <h2 id={`g-${g.uuid}`} className="section-title">{g.name}</h2>
                  <div className="product-grid">
                    {items.map(p => <ProductCard key={p.uuid} product={p} category={shop.categories[0]} onOpen={() => setOpen(p)} />)}
                  </div>
                </section>
              )
            })}
          </div>

          <section id="info" aria-labelledby="h-info">
            <h2 id="h-info" className="section-title">Información</h2>
            <div className="card stack" style={{ ['--gap' as string]: '12px' }}>
              <p style={{ whiteSpace: 'pre-line' }}>{shop.description}</p>
              <p className="row small"><MapPin size={16} aria-hidden /> {shop.location.label}</p>
              <p className="row small"><Phone size={16} aria-hidden /> {shop.contact_info}</p>
              <div className="map-box textured">En el sitio real aquí hay un mapa de {shop.neighborhood}. La demo no carga mapas externos.</div>
            </div>
          </section>

          <section id="resenas" aria-labelledby="h-res">
            <h2 id="h-res" className="section-title">Reseñas</h2>
            <div className="bars">
              {([['Producto', shop.quality_rating], ['Entrega a tiempo', shop.speed_rating], ['Cumplió lo esperado', shop.expectation_rating]] as const).map(([l, v]) => (
                <div className="bar" key={l}><span>{l}</span><span className="strong">{pct(v)}%</span><i><b style={{ width: `${pct(v)}%` }} /></i></div>
              ))}
            </div>
            <div className="card mt-3">
              {comments.length === 0 && <p className="muted">Aún no hay reseñas.</p>}
              {comments.map(c => (
                <article key={c.uuid} className="review">
                  <div className="row">
                    <Thumb name={c.user?.name ?? 'Cliente'} src={c.user?.image} size={36} round />
                    <div className="grow"><p className="strong small">{c.user?.name ?? 'Cliente'}{c.user?.neighborhood && <span className="muted" style={{ fontWeight: 400 }}> · {c.user.neighborhood}</span>}</p><p className="xs muted">{c.product ? `Pidió ${c.product} · ` : ''}{timeAgo(c.creation_time)}</p></div>
                    <Rating value={c.quality_rating} />
                  </div>
                  {c.description && <p className="mt-2">{c.description}</p>}
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="sticky-aside card only-desktop" aria-label="Tu pedido">
          <h2 style={{ fontSize: '1.125rem', marginBottom: 12 }}>Tu pedido</h2>
          <CartSummary onCheckout={() => nav('/verifyDelivery')} />
        </aside>
      </div>

      {open && <ProductDialog product={open} onClose={() => setOpen(null)} />}
    </Page>
  )
}
