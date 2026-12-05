import { Outlet } from 'react-router-dom'
import AdminSidebar from './AdminSidebar.jsx'
import RutaAdmin from './RutaAdmin.jsx'
import AvisoConexion from '../layout/AvisoConexion.jsx'
import Cargando from '../layout/Cargando.jsx'
import { useTienda } from '../../context/TiendaContext.jsx'

// Estructura de todas las páginas del panel: menú lateral a la izquierda y el contenido a la derecha.
// <Outlet /> es donde React Router dibuja la página de la URL. RutaAdmin revisa que haya una sesión autorizada.
function AdminLayout() {
  const { estadoApi } = useTienda()
  return (
    <RutaAdmin>
      <div className="admin-layout">
        <AdminSidebar />
        <div className="admin-contenido">
          <AvisoConexion />
          <main className="admin-main">
            {estadoApi === 'cargando' ? <Cargando /> : <Outlet />}
          </main>
        </div>
      </div>
    </RutaAdmin>
  )
}

export default AdminLayout
