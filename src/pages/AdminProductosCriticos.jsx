import { Link } from 'react-router-dom'
import { useTienda } from '../context/TiendaContext.jsx'
import EncabezadoAdmin from '../components/admin/EncabezadoAdmin.jsx'
import Icono from '../components/admin/Icono.jsx'

// Productos cuyo stock llegó a su nivel crítico (o está por debajo): hay que reponerlos
function AdminProductosCriticos() {
  const { productosCriticos, sesion } = useTienda()
  const esAdmin = sesion !== null && sesion.rol === 'administrador'

  return (
    <>
      <EncabezadoAdmin titulo="Productos críticos" descripcion="Productos con stock igual o menor a su nivel crítico">
        <Link to="/admin/productos" className="btn btn-outline-secondary"><Icono nombre="volver" /> Volver</Link>
      </EncabezadoAdmin>

      <section className="admin-panel">
        {productosCriticos.length === 0 ? (
          <p className="admin-vacio">No hay productos con stock crítico.</p>
        ) : (
          <div className="tabla-scroll">
            <table className="tabla-stog">
              <thead>
                <tr><th>Código</th><th>Nombre</th><th className="text-end">Stock</th><th className="text-end">Nivel crítico</th><th></th></tr>
              </thead>
              <tbody>
                {productosCriticos.map((p) => (
                  <tr key={p.id}>
                    <td className="text-muted">{p.codigo}</td>
                    <td>{p.nombre}</td>
                    <td className="text-end"><span className="estado critico">{p.stock}</span></td>
                    <td className="text-end">{p.stockCritico}</td>
                    <td className="acciones-fila">
                      {esAdmin
                        ? <Link to={'/admin/productos/' + p.id + '/editar'} className="btn btn-sm btn-outline-secondary"><Icono nombre="editar" tamano={15} /> Reponer stock</Link>
                        : <Link to={'/admin/productos/' + p.id} className="btn btn-sm btn-outline-secondary"><Icono nombre="ver" tamano={15} /> Ver</Link>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}

export default AdminProductosCriticos
