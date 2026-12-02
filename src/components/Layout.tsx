import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Trash2 } from './Glyphs'
import { BagGlyph, BellGlyph, ChevronGlyph, MenuGlyph, SearchGlyph } from './Glyphs'
import { cartTotals, clearCart, clearNotifications, currentUser, login, logout, removeFromCart, resetDemo, useDemo } from '../mock/store'
import { DEMO_CLIENT_ID, DEMO_SHOP_ADMIN_ID, avatar } from '../mock/seed'
import { money, points, timeAgo } from '../lib/format'
import { ConfirmDialog, Dialog, EmptyState, Thumb } from './ui'
import { FoodArt, catClass } from './FoodArt'

/** Resumen del carrito: se usa en el panel lateral y en la columna fija de la página de tienda. */
export function CartSummary({ onCheckout }: { onCheckout: () => void }) {
  const cart = useDemo(s => s.cart)
  const shop = useDemo(s => s.shops.find(x => x.uuid === s.cart?.shop))
  const t = useMemo(() => cartTotals(cart), [cart])
  const allShops = useDemo(s => s.shops)
  const places = useMemo(() => [...new Set(allShops.map(x => x.neighborhood).filter(Boolean))], [allShops])
  if (!cart || !shop) {
    return (
      <EmptyState art="empty-cart" tone="verdura" title="Tu carrito está vacío">
        <p>Abre una tienda, toca un producto y llegará aquí. El domicilio no tiene costo.</p>
        {places.length > 0 && <p className="small">Hoy hay tiendas en {places.slice(0, -1).join(', ')} y {places[places.length - 1]}, todas en Cali.</p>}
      </EmptyState>
    )
  }
  const missing = shop.minimum_delivery_cost - t.subtotal
  const canGo = missing <= 0 || t.total_points > 0
  return (
    <div className="cart-sum">
      <div className={`cart-shop ${catClass(shop.categories[0])}`}>
        <Thumb name={shop.name} src={shop.image} category={shop.categories[0]} size={44} />
        <div className="grow">
          <p className="strong truncate">{shop.name}</p>
          <p className="xs">{shop.neighborhood} · pedido mínimo {money(shop.minimum_delivery_cost)}</p>
        </div>
      </div>
      <ul className="mt-3 scroll-list" aria-label="Productos del carrito">
        {cart.lines.map(l => (
          <li key={l.lineId} className="line">
            <span className="qtyn">{l.quantity}×</span>
            <div>
              <p>{l.name}</p>
              {l.selected.length > 0 && <p className="xs muted">{l.selected.map(o => o.name).join(', ')}</p>}
              {l.instructions && <p className="xs muted">Nota: {l.instructions}</p>}
              <button className="btn btn-ghost btn-sm" style={{ marginLeft: -12 }} onClick={() => removeFromCart(l.lineId)} aria-label={`Quitar ${l.name}`}>
                <Trash2 size={15} aria-hidden /> Quitar
              </button>
            </div>
            <p className="right">{l.total > 0 ? money(l.total) : ''}{l.total_points > 0 && <span className="xs muted" style={{ display: 'block' }}>{points(l.total_points)} pts</span>}</p>
          </li>
        ))}
      </ul>
      <div className="aside-foot">
        <hr className="rule" />
        <div className="row between"><span className="muted">Domicilio</span><span>Sin costo</span></div>
        <div className="row between mt-2"><span className="strong">Total</span><span className="strong">{money(t.total)}{t.total_points > 0 && ` + ${points(t.total_points)} pts`}</span></div>
        {!canGo && (
          <p className="notice mt-3" role="status">
            Faltan {money(missing)} para el pedido mínimo de {shop.name}.
          </p>
        )}
        <button className="btn btn-primary btn-block mt-3" disabled={!canGo} onClick={onCheckout}>Continuar con el pedido</button>
        <button className="btn btn-ghost btn-block mt-2" onClick={clearCart}>Vaciar carrito</button>
      </div>
    </div>
  )
}

function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNavigate()
  return (
    <Dialog open={open} onClose={onClose} title="Tu carrito" variant="end">
      <CartSummary onCheckout={() => { onClose(); nav('/verifyDelivery') }} />
    </Dialog>
  )
}

function LoginDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNavigate()
  const pick = (id: string, to?: string) => { login(id); onClose(); if (to) nav(to) }
  return (
    <Dialog open={open} onClose={onClose} title="Entrar a la demo" size="sm">
      <p className="muted">No hay contraseñas. Elige con qué perfil de ejemplo quieres recorrer la demo.</p>
      <button className="choice mt-3" onClick={() => pick(DEMO_CLIENT_ID)} data-autofocus>
        <Thumb name="Camila Rojas" src={avatar('camila')} size={44} round />
        <span><span className="strong">Camila Rojas</span><br /><span className="small muted">Clienta en San Fernando. Compra, sigue pedidos y deja reseñas.</span></span>
      </button>
      <button className="choice" onClick={() => pick(DEMO_SHOP_ADMIN_ID, '/aliado/dashboard')}>
        <Thumb name="Marta Villegas" src={avatar('marta')} size={44} round />
        <span><span className="strong">Marta Villegas</span><br /><span className="small muted">Cocinera, dueña de Cocina de Doña Marta. Atiende pedidos, catálogo y tienda.</span></span>
      </button>
    </Dialog>
  )
}

function useOutside(ref: React.RefObject<HTMLElement>, onOut: () => void, active: boolean) {
  useEffect(() => {
    if (!active) return
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onOut() }
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onOut() }
    document.addEventListener('mousedown', h)
    document.addEventListener('keydown', k)
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k) }
  }, [ref, onOut, active])
}

export function Header() {
  const nav = useNavigate()
  const loc = useLocation()
  const user = useDemo(s => currentUser(s))
  const cart = useDemo(s => s.cart)
  const [cartOpen, setCartOpen] = useState(false)
  const [loginOpen, setLoginOpen] = useState(false)
  const [mobileSearch, setMobileSearch] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const closeSearch = useCallback(() => setMobileSearch(false), [])
  const closeNav = useCallback(() => setNavOpen(false), [])
  const [bell, setBell] = useState(false)
  const [menu, setMenu] = useState(false)
  const [q, setQ] = useState('')
  const bellRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  useOutside(bellRef, () => setBell(false), bell)
  useOutside(menuRef, () => setMenu(false), menu)
  useEffect(() => { setBell(false); setMenu(false) }, [loc.pathname])

  const count = cart?.lines.length ?? 0
  const submit = (e: React.FormEvent) => { e.preventDefault(); setMobileSearch(false); setNavOpen(false); nav(q.trim() ? `/?q=${encodeURIComponent(q.trim())}` : '/') }

  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <div className="demo-strip">
        <div className="wrap row between row-wrap" style={{ gap: '4px 16px' }}>
          <span><span className="hide-sm">Demo con datos de ejemplo. Todo se guarda solo en este navegador.</span><span className="show-sm">Demo con datos de ejemplo</span></span>
          <span><Link to="/acerca-de-la-demo">Cómo funciona</Link> · <ResetButton /></span>
        </div>
      </div>
      <header className="site-header">
        <div className="wrap">
          <button className="btn btn-ghost btn-icon only-mobile" onClick={() => setNavOpen(true)} aria-label="Menú" aria-haspopup="dialog"><MenuGlyph size={24} /></button>
          <Link to="/" className="brand-link" aria-label="Tabica, inicio"><img src="/images/tabica-compuesto-mix@2x.svg" alt="" /></Link>
          <nav className="nav-links" aria-label="Principal">
            <NavLink to="/" end>Tiendas</NavLink>
            {user?.role === 'client' && <NavLink to="/deliveries">Mis pedidos</NavLink>}
            {user?.role === 'shop' && <NavLink to="/aliado/dashboard">Panel de la tienda</NavLink>}
            {!user && <NavLink to="/aliado">Soy aliado</NavLink>}
          </nav>
          <form className="header-search" role="search" onSubmit={submit}>
            <SearchGlyph className="icon" size={18} />
            <label className="sr-only" htmlFor="q-desktop">Buscar tiendas o productos</label>
            <input id="q-desktop" className="input" type="search" placeholder="Buscar tiendas o productos" value={q} onChange={e => setQ(e.target.value)} />
          </form>
          <div className="header-actions">
            <button className="btn btn-ghost btn-icon only-mobile hide-xs" onClick={() => setMobileSearch(true)} aria-label="Buscar"><SearchGlyph size={22} /></button>
            {user && (
              <div style={{ position: 'relative' }} ref={bellRef}>
                <button className="btn btn-ghost btn-icon cart-btn" onClick={() => setBell(b => !b)} aria-label={`Notificaciones, ${user.notifications.length} sin leer`} aria-expanded={bell}>
                  <BellGlyph size={22} />
                  {user.notifications.length > 0 && <span className="count-pill alert" aria-hidden>{user.notifications.length}</span>}
                </button>
                {bell && (
                  <div className="popover">
                    {user.notifications.length === 0 && <p className="muted small" style={{ padding: 12 }}>Sin notificaciones.</p>}
                    {user.notifications.slice(0, 6).map(n => (
                      <Link key={n.id} className="item" to={n.href}>
                        <p className="strong small">{n.title}</p>
                        <p className="small muted">{n.body}</p>
                        <p className="xs muted">{timeAgo(n.created)}</p>
                      </Link>
                    ))}
                    {user.notifications.length > 0 && <button className="btn btn-ghost btn-sm" onClick={() => { clearNotifications(user.uuid); setBell(false) }}>Marcar como leídas</button>}
                  </div>
                )}
              </div>
            )}
            <button className="btn btn-ghost btn-icon cart-btn" onClick={() => setCartOpen(true)} aria-label={`Carrito, ${count} productos`}>
              <BagGlyph size={22} />
              {count > 0 && <span className="count-pill" aria-hidden>{count}</span>}
            </button>
            {user ? (
              <div style={{ position: 'relative' }} ref={menuRef}>
                <button className="btn btn-ghost user-btn" onClick={() => setMenu(m => !m)} aria-expanded={menu} aria-haspopup="menu">
                  <Thumb name={user.name} src={user.image} size={28} round />
                  <span className="only-desktop">{user.name.split(' ')[0]}</span>
                  <ChevronGlyph size={16} className="only-desktop" />
                </button>
                {menu && (
                  <div className="popover" role="menu" style={{ width: 260 }}>
                    <p className="small muted" style={{ padding: '8px 12px' }}>{user.role === 'shop' ? 'Aliada' : 'Clienta'} · {points(user.points)} puntos</p>
                    {user.role === 'client' && <Link className="item" role="menuitem" to="/deliveries">Mis pedidos</Link>}
                    {user.role === 'shop' && <Link className="item" role="menuitem" to="/aliado/dashboard">Panel de la tienda</Link>}
                    <Link className="item" role="menuitem" to="/acerca-de-la-demo">Acerca de la demo</Link>
                    <button className="item" role="menuitem" onClick={() => { logout(); nav('/') }}>Cerrar sesión</button>
                  </div>
                )}
              </div>
            ) : (
              <button className="btn btn-secondary" onClick={() => setLoginOpen(true)}>Entrar</button>
            )}
          </div>
        </div>
      </header>

      <Dialog open={navOpen} onClose={closeNav} title="Menú" variant="end">
        <form className="only-xs" onSubmit={submit} role="search" style={{ marginBottom: 16 }}>
          <label className="label strong" htmlFor="q-menu" style={{ display: 'block', marginBottom: 6 }}>Buscar tiendas o productos</label>
          <div className="row" style={{ gap: 8 }}>
            <input id="q-menu" className="input" type="search" placeholder="Tomate, café, arepa…" value={q} onChange={e => setQ(e.target.value)} />
            <button className="btn btn-primary btn-icon" type="submit" aria-label="Buscar"><SearchGlyph size={20} /></button>
          </div>
        </form>
        <nav aria-label="Principal">
          <ul className="menu-list">
            <li><NavLink to="/" end onClick={closeNav}>Tiendas</NavLink></li>
            {user?.role === 'client' && <li><NavLink to="/deliveries" onClick={closeNav}>Mis pedidos</NavLink></li>}
            {user?.role === 'shop' && <li><NavLink to="/aliado/dashboard" onClick={closeNav}>Panel de la tienda</NavLink></li>}
            {!user && <li><NavLink to="/aliado" onClick={closeNav}>Soy aliado</NavLink></li>}
            <li><NavLink to="/acerca-de-la-demo" onClick={closeNav}>Cómo funciona la demo</NavLink></li>
          </ul>
        </nav>
        <p className="menu-place">Tiendas de barrio de Cali: Jamundí, Centro, Tequendama, Ciudad Jardín y Granada. El domicilio no tiene costo.</p>
      </Dialog>
      <Dialog open={mobileSearch} onClose={closeSearch} title="Buscar" variant="top" size="md">
        <form onSubmit={submit} role="search">
          <label className="sr-only" htmlFor="q-mobile">Buscar tiendas o productos</label>
          <input id="q-mobile" data-autofocus className="input" type="search" placeholder="Tiendas o productos" value={q} onChange={e => setQ(e.target.value)} />
          <button className="btn btn-primary btn-block mt-3" type="submit">Buscar</button>
        </form>
      </Dialog>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <LoginDialog open={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  )
}

export function ResetButton({ className }: { className?: string }) {
  const [ask, setAsk] = useState(false)
  return (
    <>
      <button className={className} onClick={() => setAsk(true)}>Reiniciar demo</button>
      <ConfirmDialog open={ask} title="Reiniciar la demo" message="Se borrarán los pedidos, el carrito y los cambios que hayas hecho, y la demo vuelve a sus datos iniciales." confirmLabel="Reiniciar" danger
        onCancel={() => setAsk(false)} onConfirm={() => { resetDemo(); setAsk(false); location.assign('/') }} />
    </>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <span className="row"><img src="/images/tabica-min-white.svg" alt="" style={{ width: 22, filter: 'invert(0.5)' }} /> Tabica · demo con datos de ejemplo</span>
        <span className="footer-art" aria-hidden>
          {(['tomato', 'cup', 'pot', 'pasta', 'bottle', 'jar'] as const).map(k => <FoodArt key={k} kind={k} size={28} />)}
        </span>
        <span>Tiendas, productos y personas son ficticios.</span>
      </div>
    </footer>
  )
}

export function Page({ children, title, wide = true }: { children: ReactNode; title?: string; wide?: boolean }) {
  useEffect(() => { document.title = title ? `${title} • Tabica` : 'Tabica • Demo con datos de ejemplo' }, [title])
  return (
    <>
      <Header />
      <main id="contenido" tabIndex={-1} className="page">
        <div className={wide ? 'wrap' : 'wrap page-narrow'}>{children}</div>
      </main>
      <Footer />
    </>
  )
}
