// Pruebas del cliente HTTP (src/api/cliente.js): la capa que conecta el frontend con el backend REST.
// No se llama al servidor de verdad: se reemplaza window.fetch por un ESPÍA de Jasmine
// (jasmine.createSpy) que devuelve respuestas falsas. Así se puede comprobar, sin red:
//   - qué URL, método, cabeceras y cuerpo se envían (GET, POST, PUT, DELETE)
//   - cómo se guardan los tokens JWT en sessionStorage
//   - la renovación automática del token cuando el servidor responde 401
//   - cómo se convierten los errores del servidor en mensajes para el usuario
import {
  iniciarSesionApi, registrarClienteApi, actualizarPerfilApi, cerrarSesionApi,
  listarApi, crearApi, actualizarApi, eliminarApi, MENSAJE_SIN_CONEXION
} from '../src/api/cliente.js'

const BASE = 'http://localhost:8080'
const TOKEN = 'stogAccessToken'
const REFRESH = 'stogRefreshToken'

// Respuesta falsa con la misma forma que usa cliente.js: ok, status y json()
function respuesta(status, cuerpo) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => (cuerpo === undefined ? Promise.reject(new Error('sin cuerpo')) : Promise.resolve(cuerpo))
  }
}

// Respuesta cuyo cuerpo NO es JSON (por ejemplo, una página HTML de error)
function respuestaSinJson(status) {
  return { ok: false, status, json: () => Promise.reject(new SyntaxError('no es JSON')) }
}

// Lee los datos de una llamada a fetch: devuelve { url, metodo, cabeceras, cuerpo }
function llamada(espia, numero) {
  const [url, opciones] = espia.calls.argsFor(numero)
  return {
    url,
    metodo: opciones.method || 'GET',
    cabeceras: opciones.headers,
    cuerpo: opciones.body ? JSON.parse(opciones.body) : undefined
  }
}

describe('Cliente API (api/cliente.js)', () => {
  let fetchOriginal
  let espia

  beforeEach(() => {
    sessionStorage.clear()
    fetchOriginal = window.fetch
    espia = jasmine.createSpy('fetch')
    window.fetch = espia
  })

  afterEach(() => {
    window.fetch = fetchOriginal
    sessionStorage.clear()
  })

  describe('autenticación y tokens JWT', () => {
    it('iniciarSesionApi envía POST con correo y contraseña y devuelve el usuario', async () => {
      const sesion = { token: 'acceso-1', refreshToken: 'renov-1', user: { id: 1, correo: 'a@b.cl', rol: 'cliente' } }
      espia.and.returnValue(Promise.resolve(respuesta(200, sesion)))

      const usuario = await iniciarSesionApi('a@b.cl', 'clave123')

      const c = llamada(espia, 0)
      expect(c.url).toBe(`${BASE}/api/v1/auth/login`)
      expect(c.metodo).toBe('POST')
      expect(c.cuerpo).toEqual({ correo: 'a@b.cl', contrasena: 'clave123' })
      expect(c.cabeceras['Content-Type']).toBe('application/json')
      expect(usuario).toEqual(sesion.user)
    })

    it('iniciarSesionApi guarda el token de acceso y el de renovación en sessionStorage', async () => {
      espia.and.returnValue(Promise.resolve(respuesta(200, { token: 'acceso-1', refreshToken: 'renov-1', user: {} })))
      await iniciarSesionApi('a@b.cl', 'clave123')
      expect(sessionStorage.getItem(TOKEN)).toBe('acceso-1')
      expect(sessionStorage.getItem(REFRESH)).toBe('renov-1')
    })

    it('con credenciales incorrectas lanza el mensaje del servidor y no guarda tokens', async () => {
      espia.and.returnValue(Promise.resolve(respuesta(401, { message: 'Credenciales incorrectas' })))
      let error
      try { await iniciarSesionApi('a@b.cl', 'mala') } catch (e) { error = e }
      expect(error.message).toBe('Credenciales incorrectas')
      expect(error.status).toBe(401)
      expect(sessionStorage.getItem(TOKEN)).toBeNull()
      // en el login un 401 es "clave incorrecta": NO debe intentar renovar el token
      expect(espia).toHaveBeenCalledTimes(1)
    })

    it('registrarClienteApi envía solo los campos del registro público', async () => {
      espia.and.returnValue(Promise.resolve(respuesta(201, { token: 't' })))
      await registrarClienteApi({
        correo: 'n@b.cl', contrasena: 'abc123', nombre: 'Ana', apellidos: 'Pérez', edad: 20,
        rol: 'administrador', run: '1-9'
      })
      const c = llamada(espia, 0)
      expect(c.url).toBe(`${BASE}/api/v1/auth/registro`)
      expect(c.metodo).toBe('POST')
      // aunque se intente colar un rol, solo viajan los cinco campos permitidos
      expect(c.cuerpo).toEqual({ correo: 'n@b.cl', contrasena: 'abc123', nombre: 'Ana', apellidos: 'Pérez', edad: 20 })
    })

    it('actualizarPerfilApi usa PUT y reemplaza los tokens por los nuevos', async () => {
      sessionStorage.setItem(TOKEN, 'viejo')
      espia.and.returnValue(Promise.resolve(respuesta(200, { token: 'nuevo', refreshToken: 'renov-nuevo', user: { id: 3, nombre: 'Ana' } })))

      const usuario = await actualizarPerfilApi({ correo: 'a@b.cl', nombre: 'Ana', apellidos: 'Pérez', contrasena: '' })

      const c = llamada(espia, 0)
      expect(c.url).toBe(`${BASE}/api/v1/auth/perfil`)
      expect(c.metodo).toBe('PUT')
      expect(c.cabeceras.Authorization).toBe('Bearer viejo')
      // una contraseña vacía no se envía (el backend la dejaría sin cambiar)
      expect('contrasena' in c.cuerpo).toBeFalse()
      expect(sessionStorage.getItem(TOKEN)).toBe('nuevo')
      expect(sessionStorage.getItem(REFRESH)).toBe('renov-nuevo')
      expect(usuario.id).toBe(3)
    })

    it('cerrarSesionApi borra ambos tokens', () => {
      sessionStorage.setItem(TOKEN, 'a')
      sessionStorage.setItem(REFRESH, 'b')
      cerrarSesionApi()
      expect(sessionStorage.getItem(TOKEN)).toBeNull()
      expect(sessionStorage.getItem(REFRESH)).toBeNull()
    })
  })

  describe('operaciones CRUD (GET, POST, PUT, DELETE)', () => {
    it('listarApi hace GET sin cuerpo y sin Authorization cuando no hay sesión', async () => {
      espia.and.returnValue(Promise.resolve(respuesta(200, [{ id: 1 }, { id: 2 }])))
      const datos = await listarApi('productos')
      const c = llamada(espia, 0)
      expect(c.url).toBe(`${BASE}/api/v1/productos`)
      expect(c.metodo).toBe('GET')
      expect(c.cuerpo).toBeUndefined()
      expect(c.cabeceras.Authorization).toBeUndefined()
      expect(c.cabeceras['Content-Type']).toBeUndefined()
      expect(datos.length).toBe(2)
    })

    it('agrega la cabecera Authorization: Bearer cuando hay un token guardado', async () => {
      sessionStorage.setItem(TOKEN, 'mi-token')
      espia.and.returnValue(Promise.resolve(respuesta(200, [])))
      await listarApi('ordenes')
      expect(llamada(espia, 0).cabeceras.Authorization).toBe('Bearer mi-token')
    })

    it('codifica el nombre del recurso en la URL', async () => {
      espia.and.returnValue(Promise.resolve(respuesta(200, [])))
      await listarApi('a b/c')
      expect(llamada(espia, 0).url).toBe(`${BASE}/api/v1/a%20b%2Fc`)
    })

    it('crearApi hace POST con el cuerpo en JSON', async () => {
      espia.and.returnValue(Promise.resolve(respuesta(201, { id: 9, nombre: 'Doom' })))
      const creado = await crearApi('productos', { nombre: 'Doom', precio: 1000 })
      const c = llamada(espia, 0)
      expect(c.url).toBe(`${BASE}/api/v1/productos`)
      expect(c.metodo).toBe('POST')
      expect(c.cuerpo).toEqual({ nombre: 'Doom', precio: 1000 })
      expect(c.cabeceras['Content-Type']).toBe('application/json')
      expect(creado.id).toBe(9)
    })

    it('actualizarApi hace PUT sobre /recurso/id', async () => {
      espia.and.returnValue(Promise.resolve(respuesta(200, { id: 5, nombre: 'Nuevo' })))
      const editado = await actualizarApi('categorias', 5, { nombre: 'Nuevo' })
      const c = llamada(espia, 0)
      expect(c.url).toBe(`${BASE}/api/v1/categorias/5`)
      expect(c.metodo).toBe('PUT')
      expect(c.cuerpo).toEqual({ nombre: 'Nuevo' })
      expect(editado.nombre).toBe('Nuevo')
    })

    it('eliminarApi hace DELETE y devuelve null cuando el servidor responde 204', async () => {
      espia.and.returnValue(Promise.resolve(respuesta(204)))
      const resultado = await eliminarApi('productos', 7)
      const c = llamada(espia, 0)
      expect(c.url).toBe(`${BASE}/api/v1/productos/7`)
      expect(c.metodo).toBe('DELETE')
      expect(resultado).toBeNull()
    })
  })

  describe('manejo de errores del servidor', () => {
    async function capturar(promesa) {
      try { await promesa } catch (e) { return e }
      return null
    }

    it('usa el campo message de la respuesta y conserva el código HTTP en error.status', async () => {
      espia.and.returnValue(Promise.resolve(respuesta(409, { message: 'Ya existe un producto con ese código' })))
      const error = await capturar(crearApi('productos', {}))
      expect(error.message).toBe('Ya existe un producto con ese código')
      expect(error.status).toBe(409)
    })

    it('prefiere el campo detail sobre message', async () => {
      espia.and.returnValue(Promise.resolve(respuesta(400, { detail: 'Detalle', message: 'Mensaje' })))
      const error = await capturar(crearApi('productos', {}))
      expect(error.message).toBe('Detalle')
    })

    it('si el cuerpo no trae mensaje, muestra un texto genérico con el código', async () => {
      espia.and.returnValue(Promise.resolve(respuesta(500, {})))
      const error = await capturar(listarApi('productos'))
      expect(error.message).toBe('Error 500 al comunicarse con Stog API.')
      expect(error.status).toBe(500)
    })

    it('si la respuesta no es JSON, avisa que el formato no es el esperado', async () => {
      espia.and.returnValue(Promise.resolve(respuestaSinJson(502)))
      const error = await capturar(listarApi('productos'))
      expect(error.message).toBe('La respuesta del servidor no tiene el formato esperado.')
      expect(error.status).toBe(502)
    })

    it('si el servidor no responde (red caída) lanza un error claro marcado como sinConexion', async () => {
      espia.and.returnValue(Promise.reject(new TypeError('Failed to fetch')))
      const error = await capturar(listarApi('productos'))
      expect(error.message).toBe(MENSAJE_SIN_CONEXION)
      // status 0 + sinConexion: así TiendaContext muestra el aviso de servidor desconectado
      expect(error.status).toBe(0)
      expect(error.sinConexion).toBeTrue()
    })
  })

  describe('renovación automática del token (refresh)', () => {
    it('ante un 401 pide un token nuevo, lo guarda y repite la petición original', async () => {
      sessionStorage.setItem(TOKEN, 'vencido')
      sessionStorage.setItem(REFRESH, 'renov-ok')
      espia.and.returnValues(
        Promise.resolve(respuesta(401, { message: 'No autorizado' })),                                  // 1) petición con token vencido
        Promise.resolve(respuesta(200, { token: 'fresco', refreshToken: 'renov-2' })),                  // 2) POST /auth/refresh
        Promise.resolve(respuesta(200, [{ id: 1 }]))                                                    // 3) reintento
      )

      const datos = await listarApi('ordenes')

      expect(espia).toHaveBeenCalledTimes(3)
      const refresco = llamada(espia, 1)
      expect(refresco.url).toBe(`${BASE}/api/v1/auth/refresh`)
      expect(refresco.metodo).toBe('POST')
      expect(refresco.cuerpo).toEqual({ refreshToken: 'renov-ok' })
      // el reintento ya usa el token nuevo
      const reintento = llamada(espia, 2)
      expect(reintento.url).toBe(`${BASE}/api/v1/ordenes`)
      expect(reintento.cabeceras.Authorization).toBe('Bearer fresco')
      expect(sessionStorage.getItem(TOKEN)).toBe('fresco')
      expect(sessionStorage.getItem(REFRESH)).toBe('renov-2')
      expect(datos).toEqual([{ id: 1 }])
    })

    it('si la renovación falla, cierra la sesión y avisa con el evento stog:session-expired', async () => {
      sessionStorage.setItem(TOKEN, 'vencido')
      sessionStorage.setItem(REFRESH, 'renov-vencido')
      espia.and.returnValues(
        Promise.resolve(respuesta(401, { message: 'No autorizado' })),
        Promise.resolve(respuesta(401, { message: 'Token de renovación expirado o inválido' }))
      )
      const aviso = jasmine.createSpy('sesionExpirada')
      window.addEventListener('stog:session-expired', aviso)

      let error
      try { await listarApi('ordenes') } catch (e) { error = e }
      window.removeEventListener('stog:session-expired', aviso)

      expect(aviso).toHaveBeenCalledTimes(1)
      expect(sessionStorage.getItem(TOKEN)).toBeNull()
      expect(sessionStorage.getItem(REFRESH)).toBeNull()
      expect(error.status).toBe(401)
    })

    it('si no hay token de renovación guardado, no intenta renovar', async () => {
      sessionStorage.setItem(TOKEN, 'vencido')
      espia.and.returnValue(Promise.resolve(respuesta(401, { message: 'No autorizado' })))
      let error
      try { await listarApi('ordenes') } catch (e) { error = e }
      expect(espia).toHaveBeenCalledTimes(1)
      expect(error.status).toBe(401)
    })

    it('un 403 (sin permisos de rol) NO dispara la renovación', async () => {
      sessionStorage.setItem(TOKEN, 'cliente')
      sessionStorage.setItem(REFRESH, 'renov')
      espia.and.returnValue(Promise.resolve(respuesta(403, { message: 'No tienes permisos para esta operación' })))
      let error
      try { await eliminarApi('productos', 1) } catch (e) { error = e }
      expect(espia).toHaveBeenCalledTimes(1)
      expect(error.status).toBe(403)
      expect(error.message).toBe('No tienes permisos para esta operación')
    })
  })
})
