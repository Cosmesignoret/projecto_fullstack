import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTienda } from '../context/TiendaContext.jsx'
import EncabezadoAdmin from '../components/admin/EncabezadoAdmin.jsx'
import Icono from '../components/admin/Icono.jsx'

function AdminCategorias() {
  const { categorias, productos, borrarCategoria, usarApi } = useTienda()
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  function handleEliminar(categoria) {
    setMensaje('')
    setError('')
    if (!window.confirm('¿Eliminar la categoría "' + categoria.nombre + '"?')) {
      return
    }
    // borrarCategoria devuelve false si todavía hay productos en esa categoría
    function completarEliminacion(eliminada) {
      if (eliminada) setMensaje('Categoría "' + categoria.nombre + '" eliminada.')
      else setError('No se puede eliminar "' + categoria.nombre + '" porque todavía tiene productos.')
    }
    const eliminada = borrarCategoria(categoria.id)
    if (!usarApi) { completarEliminacion(eliminada); return }
    Promise.resolve(eliminada).then(completarEliminacion)
      .catch((errorApi) => setError(errorApi.message || 'No se pudo eliminar la categoría.'))
  }

  return (
    <>
      <EncabezadoAdmin titulo="Categorías" descripcion={categorias.length + ' categorías'}>
        <Link to="/admin/categorias/nueva" className="btn btn-dark"><Icono nombre="mas" /> Nueva categoría</Link>
      </EncabezadoAdmin>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {mensaje && <div className="alert alert-success" role="status">{mensaje}</div>}

      <section className="admin-panel">
        <div className="tabla-scroll">
          <table className="tabla-stog">
            <thead>
              <tr><th>Nombre</th><th>Descripción</th><th className="text-end">Productos</th><th></th></tr>
            </thead>
            <tbody>
              {categorias.map((c) => (
                <tr key={c.id}>
                  <td className="fw-semibold">{c.nombre}</td>
                  <td className="text-muted">{c.descripcion}</td>
                  <td className="text-end">{productos.filter((p) => p.categoria === c.nombre).length}</td>
                  <td className="acciones-fila">
                    <Link to={'/admin/categorias/' + c.id + '/editar'} className="btn btn-sm btn-outline-secondary"><Icono nombre="editar" tamano={15} /> Editar</Link>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => handleEliminar(c)}><Icono nombre="eliminar" tamano={15} /> Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}

export default AdminCategorias
