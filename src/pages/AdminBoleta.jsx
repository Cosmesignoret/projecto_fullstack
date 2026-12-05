import { Link, useParams } from 'react-router-dom'
import { useTienda } from '../context/TiendaContext.jsx'
import DetalleCompra from '../components/DetalleCompra.jsx'
import EncabezadoAdmin from '../components/admin/EncabezadoAdmin.jsx'
import Icono from '../components/admin/Icono.jsx'

// Boleta de una orden: /admin/ordenes/ST-ORD-1001
function AdminBoleta() {
  const { numero } = useParams()
  const { buscarOrdenPorNumero } = useTienda()
  const orden = buscarOrdenPorNumero(numero)

  if (orden === null) {
    return (
      <section className="admin-panel">
        <h1>Boleta no encontrada</h1>
        <Link to="/admin/ordenes" className="btn btn-dark">Volver a órdenes</Link>
      </section>
    )
  }

  return (
    <>
      <EncabezadoAdmin titulo={'Boleta ' + orden.numero} descripcion={'Emitida el ' + new Date(orden.fecha).toLocaleString('es-CL')}>
        <Link to="/admin/ordenes" className="btn btn-outline-secondary"><Icono nombre="volver" /> Volver</Link>
        <button type="button" className="btn btn-dark" onClick={() => window.print()}><Icono nombre="imprimir" /> Imprimir en PDF</button>
      </EncabezadoAdmin>
      <section className="admin-panel">
        <DetalleCompra cliente={orden.cliente} direccion={orden.direccion} items={orden.items} total={orden.total} />
      </section>
    </>
  )
}

export default AdminBoleta
