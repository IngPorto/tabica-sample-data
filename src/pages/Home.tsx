import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BadgeCheck } from '../components/Glyphs'
import { Page } from '../components/Layout'
import { EmptyState, Rating, Thumb } from '../components/ui'
import { FoodArt, artFor, catClass } from '../components/FoodArt'

/** Foto del hero: Engin Akyurt en Pexels (licencia Pexels), descargada en public/images/hero. Ver docs/adr/0015. */
const heroPhoto = (w: 640 | 1260 | 1880) => `/images/hero/mercado-${w}.jpg`
import { searchShops, useDemo, type ShopSort } from '../mock/store'
import { categoryNames, money, priceTier } from '../lib/format'

type ShopRow = Awaited<ReturnType<typeof searchShops>>[number]

function ShopCard({ shop, feature }: { shop: ShopRow; feature?: boolean }) {
  return (
    <Link to={`/tienda/${shop.uuid}`} className={`shop-card${feature ? ' feature' : ''} ${catClass(shop.categories[0])}`}>
      <Thumb name={shop.name} src={shop.image} category={shop.categories[0]} size={96} />
      <div style={{ minWidth: 0 }}>
        <h3>{shop.name}{shop.verified && <BadgeCheck className="verified" size={16} aria-label="Tienda verificada" />}</h3>
        <p className="place">{shop.neighborhood} · desde {shop.since}</p>
        <p className="muted small">{categoryNames(shop.categoriesDetails)}</p>
        <p className="voice">“{shop.voice}”</p>
        <div className="meta-line mt-2">
          <Rating value={shop.global_rating} count={shop.quantity_users_rating} />
          <span>{priceTier(shop.average_products_cost)}</span>
        </div>
        <p className="small mt-1">Pedido mínimo <span className="strong">{money(shop.minimum_delivery_cost)}</span></p>
      </div>
    </Link>
  )
}


const SORTS: { id: ShopSort; label: string }[] = [
  { id: 'rating', label: 'Mejor calificadas' },
  { id: 'cost', label: 'Más económicas' },
  { id: 'min', label: 'Menor pedido mínimo' },
]

export default function Home() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const category = params.get('cat') ?? ''
  const categories = useDemo(s => s.categories)
  const [sort, setSort] = useState<ShopSort>('rating')
  const [shops, setShops] = useState<ShopRow[] | null>(null)
  const total = useDemo(s => s.shops.length)

  useEffect(() => {
    let alive = true
    setShops(null)
    searchShops({ q, category, sort }).then(r => { if (alive) setShops(r) })
    return () => { alive = false }
  }, [q, category, sort])

  const toggleCategory = (uuid: string) => {
    const next = new URLSearchParams(params)
    if (category === uuid) next.delete('cat'); else next.set('cat', uuid)
    setParams(next)
  }

  return (
    <Page>
      <section className="hero textured" aria-labelledby="hero-title">
        <div className="hero-copy">
          <span className="eyebrow">Cali · {total} tiendas de barrio</span>
          <h1 id="hero-title">Verduras de Jamundí, café de esta semana y almuerzos del día</h1>
          <p>Cada tienda tiene nombre, barrio y una persona que cocina o cultiva. El domicilio no tiene costo.</p>
          <p className="mt-3"><a className="btn btn-primary" href="#tiendas">Ver las tiendas</a></p>
        </div>
        <figure className="hero-photo">
          <img
            src={heroPhoto(1260)}
            srcSet={`${heroPhoto(640)} 640w, ${heroPhoto(1260)} 1260w, ${heroPhoto(1880)} 1880w`}
            sizes="(min-width: 992px) 520px, 100vw"
            width={1260} height={840} fetchPriority="high" decoding="async"
            alt="Frutas y verduras frescas sobre una mesa de madera: repollo morado, granada, bananos, aguacates, tomates y ají."
          />
          <figcaption>Foto: <a href="https://www.pexels.com/es-es/foto/comida-sano-vegetales-verduras-6465178/" target="_blank" rel="noopener noreferrer">Engin Akyurt · Pexels</a></figcaption>
        </figure>
      </section>

      <div className="chips mt-4" role="group" aria-label="Categorías">
        {categories.map(c => (
          <button key={c.uuid} className={`chip ${catClass(c.uuid)}`} aria-pressed={category === c.uuid} onClick={() => toggleCategory(c.uuid)}>
            <FoodArt kind={artFor({ category: c.uuid }).kind} /> {c.name}
          </button>
        ))}
      </div>

      <div className="toolbar" id="tiendas" style={{ scrollMarginTop: 120 }}>
        <h2 aria-live="polite">
          {shops === null ? 'Buscando tiendas…' : `${shops.length} ${shops.length === 1 ? 'tienda' : 'tiendas'}`}
          {q && <span className="muted" style={{ fontWeight: 400 }}> para “{q}”</span>}
        </h2>
        <div className="row">
          {(q || category) && <button className="btn btn-ghost btn-sm" onClick={() => setParams({})}>Quitar filtros</button>}
          <label className="row small" style={{ gap: 8 }}>
            <span className="muted">Ordenar por</span>
            <select className="select select-auto" value={sort} onChange={e => setSort(e.target.value as ShopSort)}>
              {SORTS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
        </div>
      </div>

      {shops === null ? (
        <div className="cards cols-3" aria-hidden>
          {[0, 1, 2].map(i => <div key={i} className="skeleton" style={{ height: 126 }} />)}
        </div>
      ) : shops.length === 0 ? (
        <EmptyState art="no-results" tone="verdura" title={q ? `Ninguna tienda tiene “${q}”` : 'No hay tiendas en esta categoría'}>
          <p>Prueba con el nombre de un producto, como tomate, café o arepa, o quita los filtros.</p>
          <p><button className="btn btn-secondary" onClick={() => setParams({})}>Ver todas las tiendas</button></p>
        </EmptyState>
      ) : (
        <div className="cards cols-3">{shops.map((s, i) => <ShopCard key={s.uuid} shop={s} feature={i === 0 && shops.length >= 3} />)}</div>
      )}
    </Page>
  )
}
