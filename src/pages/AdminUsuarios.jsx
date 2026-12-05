import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTienda } from '../context/TiendaContext.jsx'
import EncabezadoAdmin from '../components/admin/EncabezadoAdmin.jsx'
import Icono from '../components/admin/Icono.jsx'

function AdminUsuarios() {
  const { usuarios, sesion, borrarUsuario, usarApi } = useTienda()
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  function handleEliminar(usuario) {
    setMensaje('')
    setError('')
    // Evita que el administrador se borre a sí mismo y se quede sin acceso
    if (sesion !== null && sesion.id === usuario.id) {
      setError('No puedes eliminar tu propia cuenta mientras tienes la sesión abierta.')
      return
    }
    if (!window.confirm('¿Eliminar al usuario "' + usuario.nombre + ' ' + usuario.apellidos + '"?')) {
      return
    }
    function completarEliminacion() {
      setMensaje('Usuario "' + usuario.nombre + '" eliminado.')
    }
    const eliminado = borrarUsuario(usuario.id)
    if (!usarApi) { completarEliminacion(); return }
    Promise.resolve(eliminado).then(completarEliminacion)
      .catch((errorApi) => setError(errorApi.message || 'No se pudo eliminar el usuario.'))
  }

  return (
    <>
      <EncabezadoAdmin titulo="Usuarios" descripcion={usuarios.length + ' cuentas registradas'}>
        <Link to="/admin/usuarios/nuevo" className="btn btn-dark"><Icono nombre="mas" /> Nuevo usuario</Link>
      </EncabezadoAdmin>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {mensaje && <div className="alert alert-success" role="status">{mensaje}</div>}

      <section className="admin-panel">
        <div className="tabla-scroll">
          <table className="tabla-stog">
            <thead>
              <tr><th>RUN</th><th>Nombre completo</th><th>Correo</th><th>Perfil</th><th></th></tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td className="text-muted">{u.run || '—'}</td>
                  <td className="fw-semibold">{u.nombre} {u.apellidos}</td>
                  <td>{u.correo}</td>
                  <td><span className={'estado rol-' + u.rol}>{u.rol}</span></td>
                  <td className="acciones-fila">
                    <Link to={'/admin/usuarios/' + u.id + '/editar'} className="btn btn-sm btn-outline-secondary"><Icono nombre="editar" tamano={15} /> Editar</Link>
                    <Link to={'/admin/usuarios/' + u.id + '/historial'} className="btn btn-sm btn-outline-secondary"><Icono nombre="historial" tamano={15} /> Compras</Link>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => handleEliminar(u)}><Icono nombre="eliminar" tamano={15} /> Eliminar</button>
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

export default AdminUsuarios
