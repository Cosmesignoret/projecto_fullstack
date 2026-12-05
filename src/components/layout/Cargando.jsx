// Se muestra mientras llegan los datos del backend (evita pantallas vacías o "no encontrado" al recargar)
function Cargando() {
  return (
    <div className="cargando" role="status">
      <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
      <span>Cargando datos…</span>
    </div>
  )
}

export default Cargando
