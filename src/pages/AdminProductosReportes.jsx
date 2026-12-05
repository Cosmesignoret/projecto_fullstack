import { Link } from 'react-router-dom'
import { useTienda } from '../context/TiendaContext.jsx'
import { pesos } from '../js/formato.js'
import EncabezadoAdmin from '../components/admin/EncabezadoAdmin.jsx'
import Icono from '../components/admin/Icono.jsx'

// Reporte de inventario: por cada categoría, cuántos productos hay, cuántas unidades
// y cuánto vale ese inventario (precio normal por unidades en stock).
function AdminProductosReportes() {
  const { productos, categorias } = useTienda()

  const filas = categorias.map((categoria) => {
    const delGrupo = productos.filter((p) => p.categoria === categoria.nombre)
    return {
      nombre: categoria.nombre,
      productos: delGrupo.length,
      unidades: delGrupo.reduce((suma, p) => suma + p.stock, 0),
      valor: delGrupo.reduce((suma, p) => suma + p.stock * p.precio, 0)
    }
  })
  const valorTotal = filas.reduce((suma, f) => suma + f.valor, 0)

  return (
    <>
      <EncabezadoAdmin titulo="Reporte de inventario" descripcion="Unidades y valor del stock agrupados por categoría">
        <Link to="/admin/productos" className="btn btn-outline-secondary"><Icono nombre="volver" /> Volver</Link>
      </EncabezadoAdmin>

      <section className="admin-kpis">
        <div className="admin-kpi"><span className="admin-kpi-icono violeta"><Icono nombre="productos" tamano={20} /></span><div><span className="etiqueta">Productos</span><span className="numero">{productos.length}</span></div></div>
        <div className="admin-kpi"><span className="admin-kpi-icono azul"><Icono nombre="categorias" tamano={20} /></span><div><span className="etiqueta">En oferta</span><span className="numero">{productos.filter((p) => p.enOferta).length}</span></div></div>
        <div className="admin-kpi"><span className="admin-kpi-icono verde"><Icono nombre="dinero" tamano={20} /></span><div><span className="etiqueta">Valor del inventario</span><span className="numero">{pesos(valorTotal)}</span></div></div>
      </section>

      <section className="admin-panel">
        <h2>Inventario por categoría</h2>
        <div className="tabla-scroll">
          <table className="tabla-stog">
            <thead>
              <tr><th>Categoría</th><th className="text-end">Productos</th><th className="text-end">Unidades en stock</th><th className="text-end">Valor del inventario</th></tr>
            </thead>
            <tbody>
              {filas.map((f) => (
                <tr key={f.nombre}>
                  <td>{f.nombre}</td><td className="text-end">{f.productos}</td><td className="text-end">{f.unidades}</td><td className="text-end">{pesos(f.valor)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}

export default AdminProductosReportes
