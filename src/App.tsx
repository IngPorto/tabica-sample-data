import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import ShopPage from './pages/ShopPage'
import Checkout from './pages/Checkout'
import TrackOrder from './pages/TrackOrder'
import Deliveries from './pages/Deliveries'
import { AliadoDashboard, AliadoLanding, AliadoOrder } from './pages/Aliado'
import AliadoCatalog from './pages/AliadoCatalog'
import AliadoProduct from './pages/AliadoProduct'
import AliadoShop from './pages/AliadoShop'
import { ToastRegion } from './components/ui'
import { About, NotFound } from './pages/About'

/** Las rutas conservan los nombres del sitio original (/tienda/:id, /verifyDelivery, /check/:id, /aliado/...). */
export default function App() {
  return (
    <>
    <ToastRegion />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/tienda/:id" element={<ShopPage />} />
      <Route path="/verifyDelivery" element={<Checkout />} />
      <Route path="/check/:id" element={<TrackOrder />} />
      <Route path="/deliveries" element={<Deliveries />} />
      <Route path="/aliado" element={<AliadoLanding />} />
      <Route path="/aliado/dashboard" element={<AliadoDashboard />} />
      <Route path="/aliado/orden/:id" element={<AliadoOrder />} />
      <Route path="/aliado/catalogo" element={<AliadoCatalog />} />
      <Route path="/aliado/producto/:id" element={<AliadoProduct />} />
      <Route path="/aliado/tiendas/editar" element={<AliadoShop />} />
      <Route path="/acerca-de-la-demo" element={<About />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    </>
  )
}
