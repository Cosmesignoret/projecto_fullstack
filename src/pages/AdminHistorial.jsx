import { Link, useParams } from 'react-router-dom'
import { useTienda } from '../context/TiendaContext.jsx'
import { pesos } from '../js/formato.js'
import EncabezadoAdmin from '../components/admin/EncabezadoAdmin.jsx'
import Icono from '../components/admin/Icono.jsx'

// Historial de compras de un usuario: /admin/usuarios/:id/historial
function AdminHistorial() {
  const { id } = useParams()
  const { buscarUsuarioPorId, ordenesDeUsuario } = useTienda()
  const usuario = buscarUsuarioPorId(id)

  if (usuario === null) {
    return (
      <section className="admin-panel">
        <h1>Usuario no encontrado</h1>
        <Link to="/admin/usuarios" className="btn btn-dark">Volver a usuarios</Link>
      </section>
    )
  }

  const compras = ordenesDeUsuario(usuario.correo)
  const totalGastado = compras.reduce((suma, o) => suma + o.total, 0)

  return (
    <>
      <EncabezadoAdmin titulo="Historial de compras" descripcion={usuario.nombre + ' ' + usuario.apellidos + ' · ' + usuario.correo}>
        <Link to="/admin/usuarios" className="btn btn-outline-secondary"><Icono nombre="volver" /> Volver</Link>
      </EncabezadoAdmin>

      <section className="admin-panel">
        {compras.length === 0 ? (
          <p className="admin-vacio">Este usuario todavía no ha comprado.</p>
        ) : (
          <>
            <div className="tabla-scroll">
              <table className="tabla-stog">
                <thead><tr><th>Orden</th><th>Fecha</th><th>Juegos</th><th className="text-end">Total</th><th></th></tr></thead>
                <tbody>
                  {compras.map((o) => (
                    <tr key={o.numero}>
                      <td>{o.numero}</td>
                      <td>{new Date(o.fecha).toLocaleString('es-CL')}</td>
                      <td>{o.items.map((item) => item.nombre + ' x' + item.cantidad).join(', ')}</td>
                      <td className="text-end">{pesos(o.total)}</td>
                      <td className="acciones-fila"><Link to={'/admin/ordenes/' + o.numero} className="btn btn-sm btn-outline-secondary"><Icono nombre="ordenes" tamano={15} /> Boleta</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="admin-total"><strong>Total gastado: {pesos(totalGastado)}</strong></p>
          </>
        )}
      </section>
    </>
  )
}

export default AdminHistorial
