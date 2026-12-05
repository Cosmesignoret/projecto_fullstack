import { useTienda } from '../context/TiendaContext.jsx'
import { pesos } from '../js/formato.js'
import EncabezadoAdmin from '../components/admin/EncabezadoAdmin.jsx'
import Icono from '../components/admin/Icono.jsx'

// Reporte de ventas calculado a partir de las órdenes guardadas
function AdminReportes() {
  const { ordenes } = useTienda()

  let totalVendido = 0
  let unidadesVendidas = 0
  // Objeto donde cada clave es el id de un juego y el valor es su resumen de ventas
  const ventasPorJuego = {}

  // Se recorren todas las órdenes y, dentro de cada una, todos sus juegos
  ordenes.forEach((orden) => {
    totalVendido += orden.total
    orden.items.forEach((item) => {
      unidadesVendidas += item.cantidad
      if (!ventasPorJuego[item.id]) {
        ventasPorJuego[item.id] = { nombre: item.nombre, unidades: 0, total: 0 }
      }
      ventasPorJuego[item.id].unidades += item.cantidad
      ventasPorJuego[item.id].total += item.precio * item.cantidad
    })
  })

  // Se ordena de mayor a menor venta
  const filas = Object.values(ventasPorJuego).sort((a, b) => b.total - a.total)

  return (
    <>
      <EncabezadoAdmin titulo="Reportes de ventas" descripcion="Calculado a partir de todas las órdenes registradas" />

      <section className="admin-kpis">
        <div className="admin-kpi"><span className="admin-kpi-icono azul"><Icono nombre="ordenes" tamano={20} /></span><div><span className="etiqueta">Órdenes</span><span className="numero">{ordenes.length}</span></div></div>
        <div className="admin-kpi"><span className="admin-kpi-icono violeta"><Icono nombre="productos" tamano={20} /></span><div><span className="etiqueta">Unidades vendidas</span><span className="numero">{unidadesVendidas}</span></div></div>
        <div className="admin-kpi"><span className="admin-kpi-icono verde"><Icono nombre="dinero" tamano={20} /></span><div><span className="etiqueta">Total vendido</span><span className="numero">{pesos(totalVendido)}</span></div></div>
      </section>

      <section className="admin-panel">
        <h2>Ventas por videojuego</h2>
        {filas.length === 0 ? (
          <p className="admin-vacio">Aún no hay ventas para reportar.</p>
        ) : (
          <div className="tabla-scroll">
            <table className="tabla-stog">
              <thead><tr><th>Juego</th><th className="text-end">Unidades</th><th className="text-end">Total vendido</th></tr></thead>
              <tbody>
                {filas.map((f) => (
                  <tr key={f.nombre}><td>{f.nombre}</td><td className="text-end">{f.unidades}</td><td className="text-end">{pesos(f.total)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}

export default AdminReportes
