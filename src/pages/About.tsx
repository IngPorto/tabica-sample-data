import { Link } from 'react-router-dom'
import { Page, ResetButton } from '../components/Layout'
import { EmptyState } from '../components/ui'

export function About() {
  return (
    <Page title="Acerca de la demo" wide={false}>
      <h1>Acerca de esta demo</h1>
      <p className="mt-3">
        Tabica fue un marketplace de alimentos locales a domicilio en Cali, con clientes, tiendas aliadas y repartidores.
        Esta demo reproduce su experiencia de uso con datos inventados, para recorrerla sin servidores, cuentas ni pagos.
      </p>
      <h2 className="mt-4">Qué se puede probar</h2>
      <ul className="stack mt-2" style={{ ['--gap' as string]: '6px', paddingLeft: 20, listStyle: 'disc' }}>
        <li>Explorar tiendas, filtrar por categoría, ordenar y buscar.</li>
        <li>Abrir un producto, elegir sus opciones, agregarlo al carrito y enviar el pedido.</li>
        <li>Seguir el pedido con «Simular avance», chatear con la tienda y dejar una reseña.</li>
        <li>Entrar como aliada: mover pedidos entre estados, editar el catálogo (secciones, productos, opciones, disponibilidad) y los datos de la tienda.</li>
      </ul>
      <h2 className="mt-4">Qué es simulado</h2>
      <ul className="stack mt-2" style={{ ['--gap' as string]: '6px', paddingLeft: 20, listStyle: 'disc' }}>
        <li>No hay servidor: todo se guarda en este navegador y se puede reiniciar.</li>
        <li>Los pagos no cobran nada. No hay SMS, mapas ni tiempo real.</li>
        <li>Tiendas, productos, reseñas y personas son ficticios. Los productos usan ilustraciones propias; la foto de portada es de Engin Akyurt en Pexels y las caras de los usuarios son fotos de ejemplo de pravatar.cc, no de las personas nombradas.</li>
      </ul>
      <p className="muted mt-4 small">Las decisiones técnicas están en <code>docs/adr</code> del repositorio.</p>
      <p className="row mt-4"><Link to="/" className="btn btn-primary">Ver las tiendas</Link><ResetButton className="btn btn-secondary" /></p>
    </Page>
  )
}

export function NotFound() {
  return (
    <Page title="No encontrada" wide={false}>
      <EmptyState as="h1" art="no-results" tone="pasta" title="Esa página no está en el mercado"><p>La dirección no existe o cambió de lugar.</p><p><Link to="/" className="btn btn-primary">Ir al inicio</Link></p></EmptyState>
    </Page>
  )
}
