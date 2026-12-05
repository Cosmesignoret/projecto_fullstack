import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTienda } from '../context/TiendaContext.jsx'
import { esStockCritico, pesos } from '../js/formato.js'
import EncabezadoAdmin from '../components/admin/EncabezadoAdmin.jsx'
import Icono from '../components/admin/Icono.jsx'

function AdminProductos() {
  const { productos, borrarProducto, usarApi, sesion } = useTienda()
  // El vendedor solo puede ver: no se le muestran crear, editar, eliminar ni reportes
  const esAdmin = sesion !== null && sesion.rol === 'administrador'
  const [busqueda, setBusqueda] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  const texto = busqueda.trim().toLowerCase()
  const filtrados = productos.filter((p) =>
    texto === '' || p.nombre.toLowerCase().includes(texto) || p.codigo.toLowerCase().includes(texto) || p.categoria.toLowerCase().includes(texto))

  function handleEliminar(producto) {
    if (!window.confirm('¿Eliminar el producto "' + producto.nombre + '"?')) {
      return
    }
    const eliminado = borrarProducto(producto.id)
    function completarEliminacion() {
      setMensaje('Producto "' + producto.nombre + '" eliminado.')
      setError('')
    }
    if (!usarApi) { completarEliminacion(); return }
    Promise.resolve(eliminado).then(completarEliminacion)
      .catch((errorApi) => setError(errorApi.message || 'No se pudo eliminar el producto.'))
  }

  return (
    <>
      <EncabezadoAdmin titulo="Inventario de productos" descripcion={productos.length + ' productos en el catálogo'}>
        <Link to="/admin/productos/criticos" className="btn btn-outline-danger"><Icono nombre="alerta" /> Productos críticos</Link>
        {esAdmin && <Link to="/admin/productos/reportes" className="btn btn-outline-secondary"><Icono nombre="reportes" /> Reporte</Link>}
        {esAdmin && <Link to="/admin/productos/nuevo" className="btn btn-dark"><Icono nombre="mas" /> Nuevo producto</Link>}
      </EncabezadoAdmin>

      {mensaje && <div className="alert alert-success" role="status">{mensaje}</div>}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <section className="admin-panel">
        <div className="admin-filtros">
          <input type="search" className="form-control" placeholder="Buscar por nombre, código o categoría"
            aria-label="Buscar productos" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </div>
        <div className="tabla-scroll">
          <table className="tabla-stog">
            <thead>
              <tr><th>Código</th><th>Nombre</th><th>Categoría</th><th className="text-end">Precio</th><th className="text-end">Stock</th><th></th></tr>
            </thead>
            <tbody>
              {filtrados.map((p) => (
                <tr key={p.id}>
                  <td className="text-muted">{p.codigo}</td>
                  <td>
                    {p.nombre}
                    {p.enOferta && <span className="estado oferta ms-2">Oferta</span>}
                  </td>
                  <td>{p.categoria}</td>
                  <td className="text-end">
                    {pesos(p.enOferta ? p.precioOferta : p.precio)}
                    {p.enOferta && <small className="d-block text-muted text-decoration-line-through">{pesos(p.precio)}</small>}
                  </td>
                  <td className="text-end">
                    {p.stock}
                    {esStockCritico(p) && <span className="estado critico ms-2">Crítico</span>}
                  </td>
                  <td className="acciones-fila">
                    <Link to={'/admin/productos/' + p.id} className="btn btn-sm btn-outline-secondary"><Icono nombre="ver" tamano={15} /> Ver</Link>
                    {esAdmin && <Link to={'/admin/productos/' + p.id + '/editar'} className="btn btn-sm btn-outline-secondary"><Icono nombre="editar" tamano={15} /> Editar</Link>}
                    {esAdmin && (
                      <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => handleEliminar(p)}>
                        <Icono nombre="eliminar" tamano={15} /> Eliminar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtrados.length === 0 && <p className="admin-vacio">No hay productos que coincidan con la búsqueda.</p>}
        </div>
      </section>
    </>
  )
}

export default AdminProductos
