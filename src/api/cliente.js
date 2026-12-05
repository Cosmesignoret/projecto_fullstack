const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '')
const TOKEN_KEY = 'stogAccessToken'
const REFRESH_KEY = 'stogRefreshToken'
export const MENSAJE_SIN_CONEXION = 'No se pudo conectar con el servidor. Revisa que el backend esté encendido.'

// fetch solo falla (sin status) cuando no hay red o el servidor está apagado
function errorSinConexion() {
  const error = new Error(MENSAJE_SIN_CONEXION)
  error.status = 0
  error.sinConexion = true
  return error
}

async function solicitar(ruta, opciones = {}) {
  const enviar = () => fetch(`${API_BASE}${ruta}`, {
    ...opciones,
    headers: {
      ...(opciones.body ? { 'Content-Type': 'application/json' } : {}),
      ...(sessionStorage.getItem(TOKEN_KEY) ? { Authorization: `Bearer ${sessionStorage.getItem(TOKEN_KEY)}` } : {}),
      ...opciones.headers
    }
  }).catch(() => { throw errorSinConexion() })
  let respuesta = await enviar()
  if (respuesta.status === 401 && !ruta.endsWith('/auth/login') && !ruta.endsWith('/auth/registro') && !ruta.endsWith('/auth/refresh')) {
    const refreshToken = sessionStorage.getItem(REFRESH_KEY)
    if (refreshToken) {
      const renovacion = await fetch(`${API_BASE}/api/v1/auth/refresh`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken })
      }).catch(() => { throw errorSinConexion() })
      if (renovacion.ok) {
        const sesionRenovada = await renovacion.json()
        sessionStorage.setItem(TOKEN_KEY, sesionRenovada.token)
        sessionStorage.setItem(REFRESH_KEY, sesionRenovada.refreshToken)
        respuesta = await enviar()
      } else {
        cerrarSesionApi()
        window.dispatchEvent(new Event('stog:session-expired'))
      }
    }
  }
  if (!respuesta.ok) {
    let mensaje = `Error ${respuesta.status} al comunicarse con Stog API.`
    try {
      const cuerpo = await respuesta.json()
      mensaje = cuerpo.detail || cuerpo.message || cuerpo.error || mensaje
    } catch { mensaje = 'La respuesta del servidor no tiene el formato esperado.' }
    const error = new Error(mensaje)
    error.status = respuesta.status
    throw error
  }
  return respuesta.status === 204 ? null : respuesta.json()
}

export async function iniciarSesionApi(correo, contrasena) {
  const sesion = await solicitar('/api/v1/auth/login', {
    method: 'POST', body: JSON.stringify({ correo, contrasena })
  })
  sessionStorage.setItem(TOKEN_KEY, sesion.token)
  sessionStorage.setItem(REFRESH_KEY, sesion.refreshToken)
  return sesion.user
}

export async function registrarClienteApi(datos) {
  return solicitar('/api/v1/auth/registro', {
    method: 'POST', body: JSON.stringify({
      correo: datos.correo, contrasena: datos.contrasena,
      nombre: datos.nombre, apellidos: datos.apellidos, edad: datos.edad
    })
  })
}

export async function actualizarPerfilApi(datos) {
  const sesion = await solicitar('/api/v1/auth/perfil', {
    method: 'PUT', body: JSON.stringify({
      correo: datos.correo, nombre: datos.nombre, apellidos: datos.apellidos,
      contrasena: datos.contrasena || undefined
    })
  })
  sessionStorage.setItem(TOKEN_KEY, sesion.token)
  sessionStorage.setItem(REFRESH_KEY, sesion.refreshToken)
  return sesion.user
}

export function cerrarSesionApi() {
  sessionStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(REFRESH_KEY)
}

export async function listarApi(recurso) {
  return solicitar(`/api/v1/${encodeURIComponent(recurso)}`)
}

export async function crearApi(recurso, datos) {
  return solicitar(`/api/v1/${encodeURIComponent(recurso)}`, { method: 'POST', body: JSON.stringify(datos) })
}

export async function actualizarApi(recurso, id, datos) {
  return solicitar(`/api/v1/${encodeURIComponent(recurso)}/${id}`, { method: 'PUT', body: JSON.stringify(datos) })
}

export async function eliminarApi(recurso, id) {
  return solicitar(`/api/v1/${encodeURIComponent(recurso)}/${id}`, { method: 'DELETE' })
}
