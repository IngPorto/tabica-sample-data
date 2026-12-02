import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ImageUp, Plus, Trash2 } from '../components/Glyphs'
import { AdminShell } from './Aliado'
import { ConfirmDialog, EmptyState, ErrorText, Field, Thumb, focusFirstInvalid, readImage, toast } from '../components/ui'
import { deleteProduct, newId, saveProduct, shopOfUser, useDemo } from '../mock/store'
import type { Product, ProductCondition } from '../mock/types'

const blank = (shop: string, group: string): Product => ({
  uuid: newId('p'), shop, group, name: '', description: '', price: 0, discount: 0, points_cost: 0, points_reward: 0,
  points_budget: 0, image: '', available_quantity: 10, categories: [], tags: [], conditions: [],
})

type Errors = Record<string, string>

export default function AliadoProduct() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const shop = useDemo(s => shopOfUser(s))
  const allGroups = useDemo(s => s.groups)
  const allProducts = useDemo(s => s.products)
  const existing = allProducts.find(p => p.uuid === id)
  const isNew = id === 'nuevo'
  const groups = shop ? shop.groups.map(g => allGroups.find(x => x.uuid === g)).filter(Boolean) as { uuid: string; name: string }[] : []

  const [p, setP] = useState<Product | null>(() => (existing ? structuredClone(existing) : null))
  const [draftReady, setDraftReady] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [askDelete, setAskDelete] = useState(false)
  const [imgError, setImgError] = useState('')

  if (!shop) return <AdminShell title="Producto"><span /></AdminShell>
  if (isNew && !p && !draftReady) { setP(blank(shop.uuid, groups[0]?.uuid ?? '')); setDraftReady(true) }
  if (!p || (existing && existing.shop !== shop.uuid)) {
    return <AdminShell title="Producto"><EmptyState art="basket" tone="verdura" title="Producto no encontrado"><p><Link to="/aliado/catalogo">Volver al catálogo</Link></p></EmptyState></AdminShell>
  }
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP(prev => (prev ? { ...prev, [k]: v } : prev))
  const setCond = (i: number, patch: Partial<ProductCondition>) => set('conditions', p.conditions.map((c, j) => (j === i ? { ...c, ...patch } : c)))

  const validate = () => {
    const e: Errors = {}
    if (!p.name.trim()) e.name = 'Escribe el nombre del producto.'
    if (!p.group) e.group = 'Elige una sección. Si no tienes, créala en el catálogo.'
    if (!(p.price >= 0) || (p.price === 0 && p.points_cost === 0)) e.price = 'Indica un precio, o un costo en puntos.'
    if (p.discount < 0 || p.discount > 0.9) e.discount = 'El descuento va de 0 a 90 %.'
    p.conditions.forEach((c, i) => {
      if (!c.name.trim()) e[`c${i}`] = 'Escribe el nombre de la opción configurable.'
      else if (c.options.length === 0) e[`c${i}`] = 'Agrega al menos una alternativa.'
      else if (c.options.some(o => !o.name.trim())) e[`c${i}`] = 'Todas las alternativas necesitan nombre.'
    })
    return e
  }

  const save = () => {
    const e = validate()
    setErrors(e)
    const first = Object.keys(e)[0]
    if (first) { focusFirstInvalid(); return }
    saveProduct({ ...p, name: p.name.trim(), description: p.description.trim(), categories: p.categories.length ? p.categories : shop.categories.slice(0, 1) })
    toast(isNew ? 'Producto creado' : 'Cambios guardados')
    nav('/aliado/catalogo')
  }

  const onImage = async (file?: File) => {
    if (!file) return
    setImgError('')
    try { set('image', await readImage(file)) } catch (err) { setImgError((err as Error).message) }
  }

  return (
    <AdminShell title={isNew ? 'Nuevo producto' : 'Editar producto'} actions={<Link to="/aliado/catalogo" className="btn btn-ghost btn-sm">← Catálogo</Link>}>
      <div className="two-col" style={{ ['--aside-offset' as string]: '16px' }}>
      <div className="stack" style={{ ['--gap' as string]: '20px' }}>
        <section className="card" aria-labelledby="h-basic">
          <h3 id="h-basic">Datos básicos</h3>
          <div id="pf-name"><Field label="Nombre" htmlFor="pname" error={errors.name}>
            <input id="pname" className="input" value={p.name} onChange={e => set('name', e.target.value)} aria-invalid={!!errors.name} />
          </Field></div>
          <Field label="Descripción" htmlFor="pdesc" hint="Se muestra bajo el nombre en el menú. Dos líneas como máximo se ven completas.">
            <textarea id="pdesc" className="textarea" rows={3} value={p.description} onChange={e => set('description', e.target.value)} />
          </Field>
          <div id="pf-group"><Field label="Sección del menú" htmlFor="pgroup" error={errors.group}>
            <select id="pgroup" className="select" value={p.group} onChange={e => set('group', e.target.value)} aria-invalid={!!errors.group}>
              <option value="">Elige una sección</option>
              {groups.map(g => <option key={g.uuid} value={g.uuid}>{g.name}</option>)}
            </select>
          </Field></div>
          <div className="field">
            <span className="label">Imagen</span>
            <div className="row">
              <Thumb name={p.name || 'Producto'} src={p.image} productId={p.uuid} category={p.categories[0] ?? shop.categories[0]} size={72} />
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <ImageUp size={16} aria-hidden /> {p.image ? 'Cambiar imagen' : 'Subir imagen'}
                <input type="file" accept="image/*" className="sr-only" onChange={e => onImage(e.target.files?.[0])} />
              </label>
              {p.image && <button className="btn btn-ghost btn-sm" onClick={() => set('image', '')}>Quitar</button>}
            </div>
            <span className="hint">La imagen se reduce y se guarda solo en este navegador.</span>
            {imgError && <ErrorText>{imgError}</ErrorText>}
          </div>
        </section>

        <section className="card" aria-labelledby="h-price">
          <h3 id="h-price">Precio e inventario</h3>
          <div className="cards" style={{ marginTop: 12 }}>
            <div id="pf-price"><Field label="Precio" htmlFor="pprice" error={errors.price}>
              <div className="input-prefix"><span>$</span><input id="pprice" className="input" type="number" min={0} step={100} value={p.price} onChange={e => set('price', Number(e.target.value))} aria-invalid={!!errors.price} /></div>
            </Field></div>
            <div id="pf-discount"><Field label="Descuento" htmlFor="pdisc" error={errors.discount} hint="Porcentaje sobre el precio.">
              <div className="input-prefix"><input id="pdisc" className="input" style={{ borderRadius: 'var(--radius) 0 0 var(--radius)' }} type="number" min={0} max={90} value={Math.round(p.discount * 100)} onChange={e => set('discount', Number(e.target.value) / 100)} aria-invalid={!!errors.discount} /><span style={{ borderRadius: '0 var(--radius) var(--radius) 0', borderLeft: 0, borderRight: '1px solid var(--line-strong)' }}>%</span></div>
            </Field></div>
            <Field label="Unidades disponibles" htmlFor="pstock" hint="Con 0 el producto aparece como agotado.">
              <input id="pstock" className="input" type="number" min={0} value={p.available_quantity} onChange={e => set('available_quantity', Math.max(0, Number(e.target.value)))} />
            </Field>
            <Field label="Puntos que gana el cliente" htmlFor="prew" hint="Por unidad, al recibir el pedido.">
              <input id="prew" className="input" type="number" min={0} value={p.points_reward} onChange={e => set('points_reward', Math.max(0, Number(e.target.value)))} />
            </Field>
          </div>
        </section>

        <section className="card" aria-labelledby="h-opts">
          <div className="row between row-wrap">
            <div><h3 id="h-opts">Opciones que elige el cliente</h3><p className="small muted">Por ejemplo, tamaño, tipo de molienda o adiciones.</p></div>
            <button className="btn btn-secondary btn-sm" onClick={() => set('conditions', [...p.conditions, { uuid: newId('c'), name: '', required: true, selectable_quantity: 1, options: [{ uuid: newId('o'), name: '', price: 0, available_quantity: 1 }] }])}>
              <Plus size={16} aria-hidden /> Agregar opción
            </button>
          </div>
          {p.conditions.length === 0 && <p className="muted small mt-3">Este producto se agrega al carrito sin preguntar nada más.</p>}
          {p.conditions.map((c, i) => (
            <div key={c.uuid} id={`pf-c${i}`} className="editor-block mt-3">
              <div className="row row-wrap" style={{ alignItems: 'flex-end' }}>
                <div className="grow" style={{ minWidth: 180 }}>
                  <Field label="Pregunta" htmlFor={`cn-${i}`} error={errors[`c${i}`]}>
                    <input id={`cn-${i}`} className="input" placeholder="Por ejemplo, Tamaño" value={c.name} onChange={e => setCond(i, { name: e.target.value })} aria-invalid={!!errors[`c${i}`]} />
                  </Field>
                </div>
                <Field label="Tipo" htmlFor={`ct-${i}`}>
                  <select id={`ct-${i}`} className="select" value={c.selectable_quantity === 1 ? (c.required ? 'one-req' : 'one-opt') : 'multi'}
                    onChange={e => setCond(i, e.target.value === 'one-req' ? { required: true, selectable_quantity: 1 } : e.target.value === 'one-opt' ? { required: false, selectable_quantity: 1 } : { required: false, selectable_quantity: 2 })}>
                    <option value="one-req">Elige una (obligatorio)</option>
                    <option value="one-opt">Elige una (opcional)</option>
                    <option value="multi">Elige varias (opcional)</option>
                  </select>
                </Field>
                {c.selectable_quantity > 1 && (
                  <Field label="Máximo" htmlFor={`cm-${i}`}>
                    <input id={`cm-${i}`} className="input input-narrow" type="number" min={2} value={c.selectable_quantity} onChange={e => setCond(i, { selectable_quantity: Math.max(2, Number(e.target.value)) })} />
                  </Field>
                )}
              </div>
              <div className="mt-3">
                <p className="small strong" style={{ marginBottom: 8 }}>Alternativas</p>
                {c.options.map((o, j) => (
                  <div key={o.uuid} className="option-row">
                    <div><label className="sr-only" htmlFor={`on-${i}-${j}`}>Nombre de la alternativa {j + 1}</label>
                      <input id={`on-${i}-${j}`} className="input" placeholder="Nombre" value={o.name} onChange={e => setCond(i, { options: c.options.map((x, k) => (k === j ? { ...x, name: e.target.value } : x)) })} /></div>
                    <div><label className="sr-only" htmlFor={`op-${i}-${j}`}>Costo adicional de {o.name || `la alternativa ${j + 1}`}</label>
                      <div className="input-prefix"><span>+$</span><input id={`op-${i}-${j}`} className="input" type="number" min={0} step={500} value={o.price} onChange={e => setCond(i, { options: c.options.map((x, k) => (k === j ? { ...x, price: Math.max(0, Number(e.target.value)) } : x)) })} /></div></div>
                    <label className="switch avail"><input type="checkbox" checked={o.available_quantity > 0} onChange={e => setCond(i, { options: c.options.map((x, k) => (k === j ? { ...x, available_quantity: e.target.checked ? 1 : 0 } : x)) })} />Disponible</label>
                    <button className="btn btn-ghost btn-sm btn-icon" onClick={() => setCond(i, { options: c.options.filter((_, k) => k !== j) })} aria-label={`Quitar alternativa ${o.name || j + 1}`}><Trash2 size={16} aria-hidden /></button>
                  </div>
                ))}
                <div className="row mt-3">
                  <button className="btn btn-ghost btn-sm" onClick={() => setCond(i, { options: [...c.options, { uuid: newId('o'), name: '', price: 0, available_quantity: 1 }] })}><Plus size={14} aria-hidden /> Agregar alternativa</button>
                  <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => set('conditions', p.conditions.filter((_, k) => k !== i))}><Trash2 size={14} aria-hidden /> Quitar esta pregunta</button>
                </div>
              </div>
            </div>
          ))}
        </section>

      </div>
      <aside className="sticky-aside card" aria-label="Acciones">
        <p className="strong">{p.name || 'Producto nuevo'}</p>
        <p className="small muted mt-1">{isNew ? 'Aún no se ha guardado.' : 'Los cambios se ven en el menú al guardar.'}</p>
        <button className="btn btn-primary btn-block mt-3" onClick={save}>{isNew ? 'Crear producto' : 'Guardar cambios'}</button>
        <Link to="/aliado/catalogo" className="btn btn-secondary btn-block mt-2">Cancelar</Link>
        {!isNew && <button className="btn btn-danger btn-block mt-2" onClick={() => setAskDelete(true)}>Eliminar producto</button>}
      </aside>
      </div>
      <ConfirmDialog open={askDelete} title="Eliminar producto" message={`“${p.name}” dejará de mostrarse. Los pedidos anteriores conservan su copia.`} confirmLabel="Eliminar" danger
        onCancel={() => setAskDelete(false)} onConfirm={() => { deleteProduct(p.uuid); toast('Producto eliminado'); nav('/aliado/catalogo') }} />
    </AdminShell>
  )
}
