import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CircleAlert, Star } from './Glyphs'
import { CloseGlyph } from './Glyphs'
import { FoodArt, artFor, catClass, type ArtKind } from './FoodArt'

// ───────── marcador de imagen ─────────
// No hay fotos en la demo. Productos y tiendas muestran la ilustración de su categoría (FoodArt) sobre el
// color de esa categoría; las personas, un avatar de color con iniciales. La imagen subida por el aliado manda.
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
export const initials = (name: string) =>
  name.replace(/\(.*?\)/g, '').split(/\s+/).filter(w => /^\p{L}/u.test(w) && w.length > 2).slice(0, 2).map(w => w[0].toUpperCase()).join('') || name[0]?.toUpperCase() || '?'

export function Thumb({ name, src, category, productId, size, round = false, label }: {
  name: string; src?: string; category?: string; productId?: string; size: number; round?: boolean; label?: string
}) {
  const [failed, setFailed] = useState(false)
  const isFood = !!(category || productId)
  const art = isFood ? artFor({ productId, category }) : null
  const tone = isFood ? catClass(category) : `av-${hash(name) % 6}`
  return (
    <span className={`thumb ${round ? 'thumb-round' : 'thumb-sq'} ${tone}${isFood ? ' thumb-food' : ''}`} style={{ width: size, height: size, fontSize: size * 0.38 }} role="img" aria-label={label ?? name}>
      {src && !failed ? <img src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} /> : art ? <FoodArt kind={art.kind} accent={art.accent} size={size * 0.78} /> : initials(name)}
    </span>
  )
}

/** Estado vacío ilustrado: una pieza de FoodArt, un título y una indicación de qué hacer. */
export function EmptyState({ art, title, children, tone = 'none', as: Tag = 'h2' }: { art: ArtKind; title: string; children?: ReactNode; tone?: string; as?: 'h1' | 'h2' }) {
  return (
    <div className="empty">
      <span className={`empty-art ${catClass(tone)}`}><FoodArt kind={art} size={112} /></span>
      <Tag>{title}</Tag>
      {children && <div className="empty-body">{children}</div>}
    </div>
  )
}

/** Estado de una página con la tienda: color de su categoría, ilustración, lugar y textura de marca. */
export function PageBand({ art, tone, eyebrow, title, children, action }: { art: ArtKind; tone?: string; eyebrow: string; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <section className={`band textured ${catClass(tone)}`}>
      <span className="band-art"><FoodArt kind={art} size={44} /></span>
      <div style={{ minWidth: 0 }}>
        <p className="place">{eyebrow}</p>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
      {action}
    </section>
  )
}

/** Mensaje de error con ícono: el color no es lo único que lo distingue. */
export function ErrorText({ children, id }: { children: ReactNode; id?: string }) {
  return <span className="error" role="alert" id={id}><CircleAlert className="icon" size={16} aria-hidden />{children}</span>
}

/** Tras enviar un formulario con errores, lleva el foco al primer campo inválido (o al primer control de un grupo marcado .is-invalid). */
export function focusFirstInvalid() {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const root: ParentNode = document.querySelector('[role="dialog"]') ?? document
    const el = root.querySelector<HTMLElement>('[aria-invalid="true"], .is-invalid input, .is-invalid button')
    if (!el) return
    el.focus({ preventScroll: true })
    el.scrollIntoView({ block: 'center' })
  }))
}

export function Rating({ value, count }: { value: number; count?: number }) {
  return (
    <span className="rating" aria-label={`Calificación ${value.toFixed(1)} de 5${count ? `, ${count} reseñas` : ''}`}>
      <Star className="icon" size={16} aria-hidden /> {value.toFixed(1)}
      {count !== undefined && <span className="muted strong" style={{ fontWeight: 400 }}>({count})</span>}
    </span>
  )
}

// ───────── toasts ─────────
type Listener = (msg: string) => void
const toastListeners = new Set<Listener>()
export const toast = (msg: string) => toastListeners.forEach(l => l(msg))

export function ToastRegion() {
  const [items, setItems] = useState<{ id: number; msg: string }[]>([])
  useEffect(() => {
    const l: Listener = msg => {
      const id = Date.now() + Math.random()
      setItems(i => [...i, { id, msg }])
      setTimeout(() => setItems(i => i.filter(x => x.id !== id)), 3200)
    }
    toastListeners.add(l)
    return () => { toastListeners.delete(l) }
  }, [])
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {items.map(i => <div key={i.id} className="toast">{i.msg}</div>)}
    </div>
  )
}

// ───────── diálogo accesible ─────────
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

interface DialogProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  variant?: 'center' | 'end' | 'top'
  size?: 'sm' | 'md' | 'lg'
  hideTitle?: boolean
}

/** Cierra con Esc o al pulsar el fondo, atrapa el foco y lo devuelve al elemento que abrió el diálogo. */
export function Dialog({ open, onClose, title, children, footer, variant = 'center', size = 'md', hideTitle }: DialogProps) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  // onClose suele llegar como función en línea: se guarda en una ref para no recrear el efecto (y el foco) en cada render.
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const node = ref.current
    const first = node?.querySelector<HTMLElement>('[data-autofocus]') ?? node?.querySelector<HTMLElement>(FOCUSABLE)
    first?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeRef.current(); return }
      if (e.key !== 'Tab' || !node) return
      const items = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)]
      if (!items.length) return
      const a = items[0], z = items[items.length - 1]
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      previous?.focus?.()
    }
  }, [open])

  if (!open) return null
  const cls = variant === 'end' ? 'dialog drawer' : `dialog dialog-${size}`
  // Portal al <body>: el diálogo no debe heredar estilos del lugar donde se dispara (p. ej. la franja oscura de la cabecera).
  return createPortal(
    <div className={`scrim ${variant === 'center' ? 'mid' : variant}`} onMouseDown={e => { if (e.target === e.currentTarget) closeRef.current() }}>
      <div className={cls} role="dialog" aria-modal="true" aria-labelledby={titleId} ref={ref}>
        <div className="dialog-head">
          <h2 id={titleId} className={hideTitle ? 'sr-only' : ''}>{title}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Cerrar"><CloseGlyph size={22} /></button>
        </div>
        <div className="dialog-body">{children}</div>
        {footer && <div className="dialog-foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

export function ConfirmDialog({ open, title, message, confirmLabel, danger, onConfirm, onCancel }: {
  open: boolean; title: string; message: string; confirmLabel: string; danger?: boolean; onConfirm: () => void; onCancel: () => void
}) {
  return (
    <Dialog open={open} onClose={onCancel} title={title} size="sm"
      footer={<>
        <button className="btn btn-secondary" onClick={onCancel} data-autofocus>Cancelar</button>
        <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>{confirmLabel}</button>
      </>}>
      <p>{message}</p>
    </Dialog>
  )
}

export function Field({ label, hint, error, children, htmlFor }: { label: string; hint?: string; error?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label className="label" htmlFor={htmlFor}>{label}</label>
      {children}
      {hint && !error && <span className="hint">{hint}</span>}
      {error && <ErrorText>{error}</ErrorText>}
    </div>
  )
}

/** Lee una imagen del equipo y la reduce a un JPEG pequeño para guardarla en localStorage. */
const MAX_IMAGE_BYTES = 8 * 1024 * 1024
export function readImage(file: File, max = 480): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > MAX_IMAGE_BYTES) { reject(new Error(`La imagen pesa ${(file.size / 1048576).toFixed(1).replace('.', ',')} MB; el máximo es 8 MB.`)); return }
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('No se pudo leer el archivo.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('El archivo no es una imagen válida.'))
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')!
        ctx.fillStyle = '#ffffff'  // JPEG no tiene transparencia: sin fondo, un PNG transparente quedaría negro
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.78))
      }
      img.src = reader.result as string
    }
    reader.readAsDataURL(file)
  })
}
