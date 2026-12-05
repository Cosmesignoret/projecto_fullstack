import { Link, useParams } from 'react-router-dom'
import { useTienda } from '../context/TiendaContext.jsx'
import { esStockCritico, pesos, urlImagen } from '../js/formato.js'
import EncabezadoAdmin from '../components/admin/EncabezadoAdmin.jsx'
import Icono from '../components/admin/Icono.jsx'

// Detalle de un producto (solo lectura): lo usan el administrador y el vendedor
function AdminProductoDetalle() {
  const { id } = useParams()
  const { buscarProductoPorId, sesion } = useTienda()
  const producto = buscarProductoPorId(id)
  const esAdmin = sesion !== null && sesion.rol === 'administrador'

  if (producto === null) {
    return (
      <section className="admin-panel">
        <h1>Producto no encontrado</h1>
        <Link to="/admin/productos" className="btn btn-dark">Volver a productos</Link>
      </section>
    )
  }

  const critico = esStockCritico(producto)

  return (
    <>
      <EncabezadoAdmin titulo={producto.nombre} descripcion={'Código ' + producto.codigo + ' · ' + producto.categoria}>
        <Link to="/admin/productos" className="btn btn-outline-secondary"><Icono nombre="volver" /> Volver</Link>
        {esAdmin && <Link to={'/admin/productos/' + producto.id + '/editar'} className="btn btn-dark"><Icono nombre="editar" /> Editar</Link>}
      </EncabezadoAdmin>

      <section className="admin-panel admin-detalle">
        {producto.imagen && <img src={urlImagen(producto.imagen)} alt={'Portada de ' + producto.nombre} className="admin-detalle-imagen" />}
        <dl className="admin-datos">
          <div><dt>Precio</dt><dd>{pesos(producto.precio)}</dd></div>
          <div><dt>Precio de oferta</dt><dd>{producto.enOferta ? pesos(producto.precioOferta) : 'No está en oferta'}</dd></div>
          <div><dt>Stock</dt><dd>{producto.stock} {critico && <span className="estado critico ms-2">Crítico</span>}</dd></div>
          <div><dt>Stock crítico</dt><dd>{producto.stockCritico ?? 'Sin definir'}</dd></div>
          <div><dt>Categoría</dt><dd>{producto.categoria}</dd></div>
          <div className="ancho"><dt>Descripción</dt><dd>{producto.descripcion || 'Sin descripción'}</dd></div>
        </dl>
      </section>
    </>
  )
}

export default AdminProductoDetalle
