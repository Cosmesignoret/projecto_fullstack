// Encabezado común de cada pantalla del panel: título, una descripción corta y botones de acción
function EncabezadoAdmin({ titulo, descripcion, children }) {
  return (
    <div className="admin-topbar">
      <div>
        <h1>{titulo}</h1>
        {descripcion && <p className="admin-subtitulo">{descripcion}</p>}
      </div>
      {children && <div className="admin-acciones-pagina d-print-none">{children}</div>}
    </div>
  )
}

export default EncabezadoAdmin
