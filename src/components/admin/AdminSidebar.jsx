import { Link, NavLink, useNavigate } from 'react-router-dom'
import { secciones } from '../../data/seccionesAdmin.js'
import { useTienda } from '../../context/TiendaContext.jsx'
import Icono from './Icono.jsx'

// Menú lateral del panel de administración
function AdminSidebar() {
  const { sesion, cerrarSesion } = useTienda()
  const navigate = useNavigate()
  const esAdmin = sesion !== null && sesion.rol === 'administrador'
  const visibles = secciones.filter((seccion) => !seccion.soloAdmin || esAdmin)
  // Agrupa las secciones visibles por "grupo" manteniendo el orden de la lista
  const grupos = [...new Set(visibles.map((s) => s.grupo))]
  const iniciales = sesion ? (sesion.nombre.charAt(0) + (sesion.apellidos || '').charAt(0)).toUpperCase() : ''

  function handleSalir() {
    cerrarSesion()
    navigate('/login')
  }

  return (
    <aside className="admin-sidebar">
      <Link className="admin-marca" to="/admin">
        <span className="admin-marca-logo">S</span>
        <span>
          <strong>STOG</strong>
          <small>Panel de administración</small>
        </span>
      </Link>

      <nav className="admin-nav" aria-label="Secciones del panel">
        {grupos.map((grupo) => (
          <div key={grupo} className="admin-nav-grupo">
            <span className="admin-nav-titulo">{grupo}</span>
            {visibles.filter((s) => s.grupo === grupo).map((seccion) => (
              // "end": /admin queda activo solo en /admin exacto, no en /admin/ordenes
              <NavLink key={seccion.ruta} to={seccion.ruta} end={seccion.ruta === '/admin'}
                className={({ isActive }) => (isActive ? 'activo' : '')}>
                <Icono nombre={seccion.icono} />
                <span>{seccion.texto}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {sesion && (
        <div className="admin-usuario">
          <span className="admin-avatar">{iniciales}</span>
          <span className="admin-usuario-datos">
            <strong>{sesion.nombre}</strong>
            <small>{sesion.rol}</small>
          </span>
        </div>
      )}
      <div className="admin-acciones">
        <Link to="/" className="admin-boton-lateral"><Icono nombre="tienda" /> Ver tienda</Link>
        <button type="button" className="admin-boton-lateral salir" onClick={handleSalir}><Icono nombre="salir" /> Cerrar sesión</button>
      </div>
    </aside>
  )
}

export default AdminSidebar
