import { useState } from 'react'
import { ImageUp } from '../components/Glyphs'
import { AdminShell } from './Aliado'
import { ErrorText, Field, Thumb, focusFirstInvalid, readImage, toast } from '../components/ui'
import { FoodArt, artFor, catClass } from '../components/FoodArt'
import { shopOfUser, updateShop, useDemo } from '../mock/store'

export default function AliadoShop() {
  const shop = useDemo(s => shopOfUser(s))
  const categories = useDemo(s => s.categories)
  const [f, setF] = useState(() => shop && {
    name: shop.name, description: shop.description, contact_info: shop.contact_info, minimum: shop.minimum_delivery_cost,
    tier: shop.average_products_cost, cats: shop.categories, whatsapp: shop.whatsapp ?? '', instagram: shop.instagram ?? '',
    location: shop.location.label, image: shop.image,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [imgError, setImgError] = useState('')
  if (!shop || !f) return <AdminShell title="Datos de la tienda"><span /></AdminShell>
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF(prev => (prev ? { ...prev, [k]: v } : prev))

  const save = () => {
    const e: Record<string, string> = {}
    if (!f.name.trim()) e.name = 'La tienda necesita un nombre.'
    if (f.cats.length === 0) e.cats = 'Elige al menos una categoría.'
    if (f.minimum < 0) e.minimum = 'El pedido mínimo no puede ser negativo.'
    if (f.instagram && !/^https?:\/\//.test(f.instagram)) e.instagram = 'Pega el enlace completo, que empieza con https://'
    setErrors(e)
    if (Object.keys(e).length) { focusFirstInvalid(); return }
    updateShop(shop.uuid, {
      name: f.name.trim(), description: f.description.trim(), contact_info: f.contact_info.trim(), minimum_delivery_cost: f.minimum,
      average_products_cost: f.tier as 1 | 2 | 3, categories: f.cats, whatsapp: f.whatsapp.trim() || undefined, instagram: f.instagram.trim() || undefined,
      location_label: f.location.trim(), image: f.image,
    })
    toast('Datos de la tienda guardados')
  }

  return (
    <AdminShell title="Datos de la tienda">
      <div className="stack" style={{ ['--gap' as string]: '20px', maxWidth: 760 }}>
        <section className="card" aria-labelledby="h-id">
          <h3 id="h-id">Identidad</h3>
          <div id="sf-name"><Field label="Nombre de la tienda" htmlFor="sname" error={errors.name}>
            <input id="sname" className="input" value={f.name} onChange={e => set('name', e.target.value)} aria-invalid={!!errors.name} />
          </Field></div>
          <div className="field">
            <span className="label">Imagen o logo</span>
            <div className="row">
              <Thumb name={f.name || 'Tienda'} src={f.image} category={f.cats[0]} size={72} />
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}><ImageUp size={16} aria-hidden /> {f.image ? 'Cambiar imagen' : 'Subir imagen'}
                <input type="file" accept="image/*" className="sr-only" onChange={async e => { const file = e.target.files?.[0]; if (!file) return; setImgError(''); try { set('image', await readImage(file)) } catch (err) { setImgError((err as Error).message) } }} /></label>
              {f.image && <button className="btn btn-ghost btn-sm" onClick={() => set('image', '')}>Quitar</button>}
            </div>
            {imgError && <ErrorText>{imgError}</ErrorText>}
          </div>
          <Field label="Descripción" htmlFor="sdesc" hint="Aparece en la sección Información de tu página.">
            <textarea id="sdesc" className="textarea" rows={4} value={f.description} onChange={e => set('description', e.target.value)} />
          </Field>
          <div id="sf-cats" className={`field${errors.cats ? ' is-invalid' : ''}`} role="group" aria-labelledby="cats-l">
            <span id="cats-l" className="label">Categorías</span>
            <div className="row row-wrap" style={{ gap: 8 }}>
              {categories.map(c => {
                const on = f.cats.includes(c.uuid)
                return <button key={c.uuid} type="button" className={`chip ${catClass(c.uuid)}`} aria-pressed={on} onClick={() => set('cats', on ? f.cats.filter(x => x !== c.uuid) : [...f.cats, c.uuid])}><FoodArt kind={artFor({ category: c.uuid }).kind} /> {c.name}</button>
              })}
            </div>
            {errors.cats && <ErrorText>{errors.cats}</ErrorText>}
          </div>
        </section>

        <section className="card" aria-labelledby="h-ops">
          <h3 id="h-ops">Condiciones de venta</h3>
          <div className="cards" style={{ marginTop: 12 }}>
            <div id="sf-minimum"><Field label="Pedido mínimo" htmlFor="smin" error={errors.minimum} hint="Valor mínimo de la compra para enviar un pedido.">
              <div className="input-prefix"><span>$</span><input id="smin" className="input" type="number" min={0} step={1000} value={f.minimum} onChange={e => set('minimum', Number(e.target.value))} aria-invalid={!!errors.minimum} /></div>
            </Field></div>
            <Field label="Rango de precios" htmlFor="stier" hint="Cómo se describe tu tienda en la lista.">
              <select id="stier" className="select" value={f.tier} onChange={e => set('tier', Number(e.target.value) as 1 | 2 | 3)}>
                <option value={1}>Económico</option><option value={2}>Precio medio</option><option value={3}>Premium</option>
              </select>
            </Field>
          </div>
        </section>

        <section className="card" aria-labelledby="h-contact">
          <h3 id="h-contact">Contacto y ubicación</h3>
          <Field label="Dirección" htmlFor="sloc"><input id="sloc" className="input" value={f.location} onChange={e => set('location', e.target.value)} /></Field>
          <Field label="Teléfono de contacto" htmlFor="sphone"><input id="sphone" className="input" inputMode="tel" value={f.contact_info} onChange={e => set('contact_info', e.target.value)} /></Field>
          <Field label="WhatsApp" htmlFor="swa" hint="Con indicativo de país, sin signos. Por ejemplo, 573001234567."><input id="swa" className="input" inputMode="tel" value={f.whatsapp} onChange={e => set('whatsapp', e.target.value)} /></Field>
          <div id="sf-instagram"><Field label="Instagram" htmlFor="sig" error={errors.instagram}><input id="sig" className="input" type="url" placeholder="https://instagram.com/tu_tienda" value={f.instagram} onChange={e => set('instagram', e.target.value)} aria-invalid={!!errors.instagram} /></Field></div>
        </section>

        <div className="row" style={{ justifyContent: 'flex-end' }}><button className="btn btn-primary" onClick={save}>Guardar cambios</button></div>
      </div>
    </AdminShell>
  )
}
