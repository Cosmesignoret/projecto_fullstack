import { Link } from 'react-router-dom'
import { useTienda } from '../context/TiendaContext.jsx'
import { pesos } from '../js/formato.js'
import EncabezadoAdmin from '../components/admin/EncabezadoAdmin.jsx'
import Icono from '../components/admin/Icono.jsx'

// Tarjeta de indicador: las clases "etiqueta" y "numero" las usan también las pruebas
function Indicador({ icono, etiqueta, numero, detalle, tono }) {
  return (
    <div className="admin-kpi">
      <span className={'admin-kpi-icono ' + tono}><Icono nombre={icono} tamano={20} /></span>
      <div>
        <span className="etiqueta">{etiqueta}</span>
        <span className="numero">{numero}</span>
        {detalle && <small>{detalle}</small>}
      </div>
    </div>
  )
}

function AdminDashboard() {
  const { ordenes, productos, usuarios, productosCriticos, sesion } = useTienda()
  const esAdmin = sesion !== null && sesion.rol === 'administrador'
  const ingresos = ordenes.reduce((suma, o) => suma + o.total, 0)
  // Las 5 órdenes más recientes primero
  const ultimas = [...ordenes].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)).slice(0, 5)

  return (
    <>
      <EncabezadoAdmin titulo="Dashboard" descripcion={'Hola, ' + (sesion ? sesion.nombre : '') + '. Este es el resumen de la tienda.'} />

      <section className="admin-kpis">
        <Indicador icono="dinero" etiqueta="Ingresos" numero={pesos(ingresos)} detalle="Total de las órdenes registradas" tono="verde" />
        <Indicador icono="ordenes" etiqueta="Órdenes" numero={ordenes.length} detalle="Compras realizadas en la tienda" tono="azul" />
        <Indicador icono="productos" etiqueta="Productos" numero={productos.length} detalle={productos.filter((p) => p.enOferta).length + ' en oferta'} tono="violeta" />
        <Indicador icono="alerta" etiqueta="Stock crítico" numero={productosCriticos.length} detalle="Productos por reponer" tono="rojo" />
        {esAdmin && <Indicador icono="usuarios" etiqueta="Usuarios" numero={usuarios.length} detalle="Cuentas registradas" tono="gris" />}
      </section>

      <div className="admin-columnas">
        <section className="admin-panel">
          <div className="admin-panel-titulo">
            <h2>Últimas órdenes</h2>
            <Link to="/admin/ordenes" className="admin-enlace">Ver todas</Link>
          </div>
          {ultimas.length === 0 ? (
            <p className="admin-vacio">Todavía no hay órdenes de compra.</p>
          ) : (
            <div className="tabla-scroll">
              <table className="tabla-stog">
                <thead><tr><th>Orden</th><th>Cliente</th><th>Fecha</th><th className="text-end">Total</th></tr></thead>
                <tbody>
                  {ultimas.map((o) => (
                    <tr key={o.numero}>
                      <td><Link to={'/admin/ordenes/' + o.numero} className="admin-enlace">{o.numero}</Link></td>
                      <td>{o.cliente.nombre} {o.cliente.apellidos}</td>
                      <td>{new Date(o.fecha).toLocaleDateString('es-CL')}</td>
                      <td className="text-end">{pesos(o.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="admin-panel">
          <div className="admin-panel-titulo">
            <h2>Stock crítico</h2>
            <Link to="/admin/productos/criticos" className="admin-enlace">Ver detalle</Link>
          </div>
          {productosCriticos.length === 0 ? (
            <p className="admin-vacio">Todo el inventario está sobre su nivel crítico.</p>
          ) : (
            <ul className="admin-lista">
              {productosCriticos.map((p) => (
                <li key={p.id}>
                  <span>
                    <strong>{p.nombre}</strong>
                    <small>{p.codigo}</small>
                  </span>
                  <span className="estado critico">{p.stock} en stock</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}

export default AdminDashboard
