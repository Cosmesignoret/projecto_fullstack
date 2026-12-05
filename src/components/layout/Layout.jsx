import Header from './Header.jsx'
import Footer from './Footer.jsx'
import AvisoConexion from './AvisoConexion.jsx'
import Cargando from './Cargando.jsx'
import { useTienda } from '../../context/TiendaContext.jsx'

// Envuelve todas las páginas públicas: así el header y el footer no se repiten en cada vista
function Layout({ children }) {
  const { estadoApi } = useTienda()
  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <AvisoConexion />
      <main className="container py-4">
        {estadoApi === 'cargando' ? <Cargando /> : children}
      </main>
      <Footer />
    </div>
  )
}

export default Layout
