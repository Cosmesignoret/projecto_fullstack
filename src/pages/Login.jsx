import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTienda } from '../context/TiendaContext.jsx'
import { validarCorreoAdmitido, validarContrasena } from '../js/validaciones.js'
import { iniciarSesionApi } from '../api/cliente.js'

function Login() {
  const navigate = useNavigate()
  const { iniciarSesion, establecerSesionApi, usarApi } = useTienda()
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    setErrorGeneral('')

    const nuevos = {}
    const errorCorreo = validarCorreoAdmitido(correo)
    if (errorCorreo) nuevos.correo = errorCorreo
    const errorClave = validarContrasena(contrasena)
    if (errorClave) nuevos.contrasena = errorClave
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) {
      return
    }

    function completarLogin(usuario) {
      if (!usuario) {
        setErrorGeneral('Correo o contraseña incorrectos.')
        return
      }
      if (usarApi) establecerSesionApi(usuario)
      navigate(usuario.rol === 'cliente' ? '/' : '/admin')
    }

    if (!usarApi) {
      completarLogin(iniciarSesion(correo.trim().toLowerCase(), contrasena))
      return
    }

    iniciarSesionApi(correo.trim().toLowerCase(), contrasena).then((usuario) => {
      completarLogin(usuario)
    }).catch((error) => {
      setErrorGeneral(error.status === 401 ? 'Correo o contraseña incorrectos.' : error.message)
    })
  }

  return (
    <>
      <section className="hero">
        <h1>Inicio de sesión</h1>
        <p className="mb-0">Entra para comprar tus videojuegos favoritos.</p>
      </section>

      <section className="formulario">
        <form noValidate onSubmit={handleSubmit} className="registro-form">
          <h2 className="text-center fs-1 fw-bold mt-0">Stog<span style={{ color: 'var(--stog-accent)' }}>.</span></h2>

          <div className="mt-3">
            <label htmlFor="correo" className="form-label">Correo</label>
            <input
              type="email"
              id="correo"
              className={'form-control' + (errores.correo ? ' is-invalid' : '')}
              value={correo}
              maxLength="100"
              onChange={(e) => setCorreo(e.target.value)}
            />
            <div className="invalid-feedback">{errores.correo}</div>
          </div>

          <div className="mt-3">
            <label htmlFor="password" className="form-label">Contraseña</label>
            <input
              type="password"
              id="password"
              className={'form-control' + (errores.contrasena ? ' is-invalid' : '')}
              value={contrasena}
              maxLength="20"
              onChange={(e) => setContrasena(e.target.value)}
            />
            <div className="invalid-feedback">{errores.contrasena}</div>
          </div>

          {errorGeneral && <div className="alert alert-danger mt-3" role="alert">{errorGeneral}</div>}

          <p className="mt-3 mb-0">¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link></p>
          <button className="btn btn-success w-100 mt-3" type="submit">Iniciar sesión</button>
        </form>
      </section>

      <section className="formulario mt-3">
        <h2>Cuentas de prueba</h2>
        <p>Usa estas cuentas para revisar la tienda y el panel de administración.</p>
        <div className="tabla-scroll">
          <table className="tabla-stog">
            <thead>
              <tr><th>Perfil</th><th>Correo</th><th>Contraseña</th></tr>
            </thead>
            <tbody>
              <tr><td>Administrador</td><td>jperez@duoc.cl</td><td>admin123</td></tr>
              <tr><td>Vendedor</td><td>erwin.aguileras@profesor.duoc.cl</td><td>vendedor123</td></tr>
              <tr><td>Cliente</td><td>carlos.edut@gmail.com</td><td>cliente123</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}

export default Login
