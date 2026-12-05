import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTienda } from '../context/TiendaContext.jsx'
import { pesos } from '../js/formato.js'
import EncabezadoAdmin from '../components/admin/EncabezadoAdmin.jsx'
import Icono from '../components/admin/Icono.jsx'

function AdminOrdenes() {
  const { ordenes } = useTienda()
  const [busqueda, setBusqueda] = useState('')

  const texto = busqueda.trim().toLowerCase()
  // Más recientes primero; se puede buscar por número, nombre o correo del cliente
  const filtradas = [...ordenes]
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
    .filter((o) => texto === '' || o.numero.toLowerCase().includes(texto)
      || (o.cliente.nombre + ' ' + o.cliente.apellidos).toLowerCase().includes(texto)
      || o.cliente.correo.toLowerCase().includes(texto))

  return (
    <>
      <EncabezadoAdmin titulo="Órdenes y boletas" descripcion={ordenes.length + ' órdenes registradas'} />

      <section className="admin-panel">
        {ordenes.length === 0 ? (
          <p className="admin-vacio">Todavía no hay órdenes de compra.</p>
        ) : (
          <>
            <div className="admin-filtros">
              <input type="search" className="form-control" placeholder="Buscar por número, cliente o correo"
                aria-label="Buscar órdenes" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
            </div>
            <div className="tabla-scroll">
              <table className="tabla-stog">
                <thead>
                  <tr><th>Orden</th><th>Fecha</th><th>Cliente</th><th>Productos</th><th className="text-end">Total</th><th></th></tr>
                </thead>
                <tbody>
                  {filtradas.map((orden) => (
                    <tr key={orden.numero}>
                      <td className="fw-semibold">{orden.numero}</td>
                      <td>{new Date(orden.fecha).toLocaleString('es-CL')}</td>
                      <td>
                        {orden.cliente.nombre} {orden.cliente.apellidos}
                        <small className="d-block text-muted">{orden.cliente.correo}</small>
                      </td>
                      <td>{orden.items.reduce((suma, item) => suma + item.cantidad, 0)}</td>
                      <td className="text-end">{pesos(orden.total)}</td>
                      <td className="acciones-fila">
                        <Link to={'/admin/ordenes/' + orden.numero} className="btn btn-sm btn-outline-secondary">
                          <Icono nombre="ordenes" tamano={15} /> Ver boleta
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtradas.length === 0 && <p className="admin-vacio">No hay órdenes que coincidan con la búsqueda.</p>}
            </div>
          </>
        )}
      </section>
    </>
  )
}

export default AdminOrdenes
