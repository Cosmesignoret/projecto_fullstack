import { useTienda } from '../../context/TiendaContext.jsx'

// Aviso visible cuando el backend no responde: así nadie cree que un cambio quedó guardado
function AvisoConexion() {
  const { estadoApi, reintentarConexion } = useTienda()
  if (estadoApi !== 'sin-conexion' && estadoApi !== 'error') {
    return null
  }
  return (
    <div className="aviso-conexion d-print-none" role="alert">
      <span>
        {estadoApi === 'sin-conexion'
          ? 'Sin conexión con el servidor. Los datos no se pueden cargar ni guardar hasta que el backend responda.'
          : 'El servidor respondió con un error al cargar los datos.'}
      </span>
      <button type="button" className="btn btn-sm btn-light" onClick={reintentarConexion}>Reintentar</button>
    </div>
  )
}

export default AvisoConexion
