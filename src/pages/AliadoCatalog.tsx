import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from '../components/Glyphs'
import { AdminShell } from './Aliado'
import { ConfirmDialog, Dialog, EmptyState, Field, Thumb, focusFirstInvalid, toast } from '../components/ui'
import { deleteGroup, moveGroup, saveGroup, setStock, shopOfUser, useDemo } from '../mock/store'
import type { Group, Product } from '../mock/types'
import { money } from '../lib/format'

function GroupDialog({ shopUuid, group, onClose }: { shopUuid: string; group: Group | null; onClose: () => void }) {
  const [name, setName] = useState(group?.name ?? '')
  const [error, setError] = useState('')
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) { setError('Escribe un nombre para la sección.'); focusFirstInvalid(); return }
    saveGroup(shopUuid, { uuid: group?.uuid, name: name.trim(), visible: group?.visible ?? true })
    toast(group ? 'Sección actualizada' : 'Sección creada')
    onClose()
  }
  return (
    <Dialog open onClose={onClose} title={group ? 'Editar sección' : 'Nueva sección'} size="sm"
      footer={<><button className="btn btn-secondary" onClick={onClose}>Cancelar</button><button className="btn btn-primary" form="group-form" type="submit">Guardar</button></>}>
      <form id="group-form" onSubmit={submit}>
        <Field label="Nombre" htmlFor="gname" error={error} hint="Así la verán los clientes en el menú, por ejemplo “Almuerzos”.">
          <input id="gname" data-autofocus className="input" value={name} onChange={e => { setName(e.target.value); setError('') }} aria-invalid={!!error} />
        </Field>
      </form>
    </Dialog>
  )
}

function StockCell({ p }: { p: Product }) {
  const out = p.available_quantity < 1
  return (
    <div className="row" style={{ gap: 8 }}>
      <label className="switch">
        <input type="checkbox" checked={!out} onChange={e => setStock(p.uuid, e.target.checked ? 10 : 0)} aria-label={`${p.name}: disponible`} />
        <span>{out ? 'Agotado' : 'Disponible'}</span>
      </label>
      {!out && (
        <>
          <label className="sr-only" htmlFor={`st-${p.uuid}`}>Unidades de {p.name}</label>
          <input id={`st-${p.uuid}`} className="input input-narrow" type="number" min={1} value={p.available_quantity} onChange={e => setStock(p.uuid, Number(e.target.value) || 1)} />
        </>
      )}
    </div>
  )
}

export default function AliadoCatalog() {
  const nav = useNavigate()
  const shop = useDemo(s => shopOfUser(s))
  const allGroups = useDemo(s => s.groups)
  const allProducts = useDemo(s => s.products)
  const [dialog, setDialog] = useState<{ group: Group | null } | null>(null)
  const [del, setDel] = useState<Group | null>(null)
  const [delError, setDelError] = useState('')
  if (!shop) return <AdminShell title="Catálogo"><span /></AdminShell>

  const groups = shop.groups.map(id => allGroups.find(g => g.uuid === id)).filter(Boolean) as Group[]
  const products = allProducts.filter(p => p.shop === shop.uuid)
  const ungrouped = products.filter(p => !groups.some(g => g.uuid === p.group))

  return (
    <AdminShell title="Catálogo" actions={
      <div className="row">
        <button className="btn btn-secondary" onClick={() => setDialog({ group: null })}><Plus size={16} aria-hidden /> Nueva sección</button>
        <Link className="btn btn-primary" to="/aliado/producto/nuevo"><Plus size={16} aria-hidden /> Nuevo producto</Link>
      </div>
    }>
      {delError && <p className="notice notice-danger" role="alert" style={{ marginBottom: 16 }}>{delError}</p>}
      {groups.length === 0 && <EmptyState art="pot" tone="platos" title="Aún no tienes secciones"><p>Crea una sección, como “Almuerzos”, y agrega tus productos.</p></EmptyState>}

      <div className="stack" style={{ ['--gap' as string]: '20px' }}>
        {groups.map((g, i) => {
          const list = products.filter(p => p.group === g.uuid)
          return (
            <section key={g.uuid} className="card card-flush" aria-labelledby={`gh-${g.uuid}`}>
              <div className="row between row-wrap" style={{ padding: '14px 16px', borderBottom: '1px solid var(--line)' }}>
                <div className="row">
                  <h3 id={`gh-${g.uuid}`}>{g.name}</h3>
                  <span className="xs muted">{list.length} {list.length === 1 ? 'producto' : 'productos'}</span>
                  {!g.visible && <span className="badge badge-warn">Oculta para clientes</span>}
                </div>
                <div className="row row-wrap" style={{ gap: 2 }}>
                  <button className="btn btn-ghost btn-sm btn-icon" disabled={i === 0} onClick={() => moveGroup(shop.uuid, g.uuid, -1)} aria-label={`Subir ${g.name}`}><ArrowUp size={16} aria-hidden /></button>
                  <button className="btn btn-ghost btn-sm btn-icon" disabled={i === groups.length - 1} onClick={() => moveGroup(shop.uuid, g.uuid, 1)} aria-label={`Bajar ${g.name}`}><ArrowDown size={16} aria-hidden /></button>
                  <button className="btn btn-ghost btn-sm" onClick={() => saveGroup(shop.uuid, { uuid: g.uuid, name: g.name, visible: !g.visible })}>
                    {g.visible ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}{g.visible ? 'Ocultar' : 'Mostrar'}
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setDialog({ group: g })}><Pencil size={16} aria-hidden /> Renombrar</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => { setDelError(''); setDel(g) }}><Trash2 size={16} aria-hidden /> Eliminar</button>
                </div>
              </div>
              {list.length === 0 ? <p className="muted small" style={{ padding: 16 }}>Esta sección no tiene productos.</p> : (
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th scope="col">Producto</th><th scope="col">Precio</th><th scope="col">Disponibilidad</th><th scope="col"><span className="sr-only">Acciones</span></th></tr></thead>
                    <tbody>
                      {list.map(p => (
                        <tr key={p.uuid}>
                          <td><div className="row"><Thumb name={p.name} src={p.image} productId={p.uuid} category={p.categories[0] ?? shop.categories[0]} size={44} /><div><p className="strong small">{p.name}</p>{p.conditions.length > 0 && <p className="xs muted">{p.conditions.length} {p.conditions.length === 1 ? 'opción configurable' : 'opciones configurables'}</p>}</div></div></td>
                          <td className="small">{money(p.price)}{p.discount > 0 && <span className="badge badge-deal" style={{ marginLeft: 6 }}>-{Math.round(p.discount * 100)}%</span>}</td>
                          <td><StockCell p={p} /></td>
                          <td className="right"><button className="btn btn-secondary btn-sm" onClick={() => nav(`/aliado/producto/${p.uuid}`)}><Pencil size={14} aria-hidden /> Editar</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )
        })}
        {ungrouped.length > 0 && <p className="notice">{ungrouped.length} producto(s) sin sección no se muestran a los clientes.</p>}
      </div>

      {dialog && <GroupDialog shopUuid={shop.uuid} group={dialog.group} onClose={() => setDialog(null)} />}
      <ConfirmDialog open={!!del} title="Eliminar sección" message={`Se eliminará “${del?.name}”. Solo se puede si no tiene productos.`} confirmLabel="Eliminar" danger
        onCancel={() => setDel(null)} onConfirm={() => { const r = deleteGroup(del!.uuid); setDelError(r.ok ? '' : r.error ?? ''); if (r.ok) toast('Sección eliminada'); setDel(null) }} />
    </AdminShell>
  )
}
