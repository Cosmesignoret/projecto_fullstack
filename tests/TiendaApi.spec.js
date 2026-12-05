// Pruebas de TiendaContext en MODO API (<TiendaProvider usarApi />): el modo que usa la tienda
// cuando el backend de microservicios está encendido.
// Igual que en ClienteApi.spec.js, window.fetch se reemplaza por un espía de Jasmine, pero aquí
// actúa como un "servidor falso": según el método y la ruta responde lo que la prueba indique.
// Si una ruta no está definida, fetch falla como si no hubiera red: así se prueba que, sin servidor,
// no se guarda nada en el navegador y el contexto avisa con estadoApi = 'sin-conexion'.
import { render, act, cleanup, waitFor } from '@testing-library/react'
import { TiendaProvider, useTienda } from '../src/context/TiendaContext.jsx'

const BASE = 'http://localhost:8080'

// Datos que "devuelve" el servidor (ids distintos a los locales para notar de dónde vienen)
const PRODUCTOS_API = [
  { id: 101, codigo: 'API-001', nombre: 'Doom API', precio: 20000, stock: 10, stockCritico: 2, categoria: 'Acción', enOferta: false },
  { id: 102, codigo: 'API-002', nombre: 'Detroit API', precio: 30000, stock: 5, stockCritico: 2, categoria: 'Aventura', enOferta: false }
]
const CATEGORIAS_API = [
  { id: 201, nombre: 'Acción', descripcion: 'Disparos' },
  { id: 202, nombre: 'Aventura', descripcion: 'Historias' }
]
const USUARIOS_API = [
  { id: 1, nombre: 'Juan', apellidos: 'Perez', correo: 'jperez@duoc.cl', rol: 'administrador' },
  { id: 3, nombre: 'Carlos', apellidos: 'Torres', correo: 'carlos.edut@gmail.com', rol: 'cliente' }
]

const SESION_ADMIN = { id: 1, nombre: 'Juan', apellidos: 'Perez', correo: 'jperez@duoc.cl', rol: 'administrador' }
const SESION_VENDEDOR = { id: 2, nombre: 'Erwin', apellidos: 'Aguilera', correo: 'erwin@duoc.cl', rol: 'vendedor' }
const SESION_CLIENTE = { id: 3, nombre: 'Carlos', apellidos: 'Torres', correo: 'carlos.edut@gmail.com', rol: 'cliente' }

// Servidor falso. rutas: { 'GET /api/v1/productos': { status, cuerpo } | (cuerpoEnviado) => ({ status, cuerpo }) }
function servidorFalso(rutas) {
  return jasmine.createSpy('fetch').and.callFake((url, opciones = {}) => {
    const clave = `${opciones.method || 'GET'} ${url.replace(BASE, '')}`
    const manejador = rutas[clave]
    if (!manejador) return Promise.reject(new TypeError('Failed to fetch'))
    const { status = 200, cuerpo } = typeof manejador === 'function'
      ? manejador(opciones.body ? JSON.parse(opciones.body) : undefined)
      : manejador
    return Promise.resolve({
      ok: status >= 200 && status < 300,
      status,
      json: () => (cuerpo === undefined ? Promise.reject(new Error('sin cuerpo')) : Promise.resolve(cuerpo))
    })
  })
}

// Rutas de lectura que casi todas las pruebas necesitan
const LECTURAS = {
  'GET /api/v1/productos': { cuerpo: PRODUCTOS_API },
  'GET /api/v1/categorias': { cuerpo: CATEGORIAS_API }
}

// Espera hasta que la condición sea verdadera. OJO: dentro de waitFor NO se puede usar expect() de Jasmine,
// porque un expect fallido no lanza excepción (solo la registra) y waitFor creería que ya se cumplió.
// Por eso aquí se lanza un Error a mano mientras la condición no se cumple.
const esperarQue = (condicion) => waitFor(() => { if (!condicion()) throw new Error('La condición aún no se cumple') })

// Pide a fetch las rutas llamadas (para comprobar qué se pidió y qué no)
const rutasLlamadas = (espia) => espia.calls.allArgs().map(([url, op]) => `${(op && op.method) || 'GET'} ${url.replace(BASE, '')}`)

describe('TiendaContext - modo API (backend REST)', () => {
  let fetchOriginal

  beforeEach(() => {
    sessionStorage.clear()
    fetchOriginal = window.fetch
  })

  afterEach(() => {
    cleanup()
    window.fetch = fetchOriginal
    sessionStorage.clear()
  })

  // Monta el Provider en modo API con un servidor falso. Devuelve la "sonda" y el espía de fetch.
  async function montar(rutas, { sesion, token } = {}) {
    const espia = servidorFalso({ ...LECTURAS, ...rutas })
    window.fetch = espia
    if (token) sessionStorage.setItem('stogAccessToken', token)
    const sonda = { actual: null }
    function Sonda() { sonda.actual = useTienda(); return null }
    render(<TiendaProvider usarApi sesionInicial={sesion}><Sonda /></TiendaProvider>)
    await esperarQue(() => sonda.actual.productos.length === PRODUCTOS_API.length)
    return { t: sonda, espia }
  }

  describe('carga inicial', () => {
    it('reemplaza los datos locales por los productos y categorías del servidor', async () => {
      const { t, espia } = await montar({})
      await esperarQue(() => t.actual.categorias.length === 2)
      expect(t.actual.productos.map((p) => p.id)).toEqual([101, 102])
      expect(t.actual.categorias.map((c) => c.id)).toEqual([201, 202])
      expect(rutasLlamadas(espia)).toContain('GET /api/v1/productos')
    })

    it('sin sesión (sin token) no pide las órdenes ni los usuarios', async () => {
      const { espia } = await montar({})
      const llamadas = rutasLlamadas(espia)
      expect(llamadas).not.toContain('GET /api/v1/ordenes')
      expect(llamadas).not.toContain('GET /api/v1/usuarios')
    })

    it('un administrador con token carga también las órdenes y los usuarios', async () => {
      const { t } = await montar({
        'GET /api/v1/ordenes': { cuerpo: [{ id: 1, numero: 'ST-ORD-1001', cliente: { correo: 'a@b.cl' } }] },
        'GET /api/v1/usuarios': { cuerpo: USUARIOS_API }
      }, { sesion: SESION_ADMIN, token: 'tok' })
      await esperarQue(() => t.actual.ordenes.length === 1)
      await esperarQue(() => t.actual.usuarios.length === 2)
      expect(t.actual.ordenes[0].numero).toBe('ST-ORD-1001')
    })

    it('un vendedor con token carga las órdenes pero NO la lista de usuarios', async () => {
      const { t, espia } = await montar({
        'GET /api/v1/ordenes': { cuerpo: [] }
      }, { sesion: SESION_VENDEDOR, token: 'tok' })
      await esperarQue(() => rutasLlamadas(espia).includes('GET /api/v1/ordenes'))
      expect(rutasLlamadas(espia)).not.toContain('GET /api/v1/usuarios')
      expect(t.actual.sesion.rol).toBe('vendedor')
    })

    it('un cliente con token no pide las órdenes (solo el personal las ve)', async () => {
      const { espia } = await montar({}, { sesion: SESION_CLIENTE, token: 'tok' })
      expect(rutasLlamadas(espia)).not.toContain('GET /api/v1/ordenes')
    })

    it('si el servidor no responde, NO usa datos locales y marca estadoApi = sin-conexion', async () => {
      window.fetch = jasmine.createSpy('fetch').and.returnValue(Promise.reject(new TypeError('Failed to fetch')))
      const sonda = { actual: null }
      function Sonda() { sonda.actual = useTienda(); return null }
      render(<TiendaProvider usarApi><Sonda /></TiendaProvider>)
      expect(sonda.actual.estadoApi).toBe('cargando')
      await esperarQue(() => sonda.actual.estadoApi === 'sin-conexion')
      expect(sonda.actual.productos.length).toBe(0)
    })

    it('reintentarConexion vuelve a pedir los datos y, si el servidor ya responde, queda en "ok"', async () => {
      window.fetch = jasmine.createSpy('fetch').and.returnValue(Promise.reject(new TypeError('Failed to fetch')))
      const sonda = { actual: null }
      function Sonda() { sonda.actual = useTienda(); return null }
      render(<TiendaProvider usarApi><Sonda /></TiendaProvider>)
      await esperarQue(() => sonda.actual.estadoApi === 'sin-conexion')
      window.fetch = servidorFalso(LECTURAS)
      act(() => { sonda.actual.reintentarConexion() })
      await esperarQue(() => sonda.actual.estadoApi === 'ok')
      expect(sonda.actual.productos.map((p) => p.id)).toEqual([101, 102])
    })
  })

  describe('productos (CRUD contra el API)', () => {
    it('crearProducto hace POST y agrega el producto que devuelve el servidor', async () => {
      const { t, espia } = await montar({
        'POST /api/v1/productos': (cuerpo) => ({ status: 201, cuerpo: { ...cuerpo, id: 103 } })
      })
      let creado
      await act(async () => { creado = await t.actual.crearProducto({ codigo: 'API-003', nombre: 'Nuevo', precio: 5000 }) })
      expect(creado.id).toBe(103)
      expect(t.actual.productos.map((p) => p.id)).toEqual([101, 102, 103])
      expect(rutasLlamadas(espia)).toContain('POST /api/v1/productos')
    })

    it('si el servidor rechaza (409) el error se propaga y la lista no cambia', async () => {
      const { t } = await montar({
        'POST /api/v1/productos': { status: 409, cuerpo: { message: 'Ya existe un producto con ese código' } }
      })
      let error
      await act(async () => { try { await t.actual.crearProducto({ codigo: 'API-001' }) } catch (e) { error = e } })
      expect(error.status).toBe(409)
      expect(error.message).toBe('Ya existe un producto con ese código')
      expect(t.actual.productos.length).toBe(2)
    })

    it('si el servidor no responde, crearProducto falla, no guarda nada y avisa sin conexión', async () => {
      const { t } = await montar({}) // no hay ruta POST: fetch falla como si no hubiera red
      let error
      await act(async () => {
        try { await t.actual.crearProducto({ codigo: 'LOC-001', nombre: 'Local', precio: 1000, stock: 1, categoria: 'Acción' }) } catch (e) { error = e }
      })
      expect(error.sinConexion).toBeTrue()
      expect(t.actual.productos.some((p) => p.nombre === 'Local')).toBeFalse()
      expect(t.actual.estadoApi).toBe('sin-conexion')
    })

    it('actualizarProducto hace PUT y reemplaza el producto en la lista', async () => {
      const { t, espia } = await montar({
        'PUT /api/v1/productos/101': (cuerpo) => ({ cuerpo: { ...cuerpo, id: 101 } })
      })
      await act(async () => { await t.actual.actualizarProducto(101, { ...PRODUCTOS_API[0], precio: 9990 }) })
      expect(t.actual.buscarProductoPorId(101).precio).toBe(9990)
      expect(t.actual.buscarProductoPorId(102).precio).toBe(30000)
      expect(rutasLlamadas(espia)).toContain('PUT /api/v1/productos/101')
    })

    it('borrarProducto hace DELETE y quita el producto de la lista', async () => {
      const { t, espia } = await montar({ 'DELETE /api/v1/productos/102': { status: 204 } })
      let resultado
      await act(async () => { resultado = await t.actual.borrarProducto(102) })
      expect(resultado).toBeTrue()
      expect(t.actual.productos.map((p) => p.id)).toEqual([101])
      expect(rutasLlamadas(espia)).toContain('DELETE /api/v1/productos/102')
    })

    it('si borrar es rechazado (403, sin permiso) el producto sigue en la lista', async () => {
      const { t } = await montar({
        'DELETE /api/v1/productos/102': { status: 403, cuerpo: { message: 'No tienes permisos para esta operación' } }
      })
      let error
      await act(async () => { try { await t.actual.borrarProducto(102) } catch (e) { error = e } })
      expect(error.status).toBe(403)
      expect(t.actual.productos.length).toBe(2)
    })
  })

  describe('categorías (CRUD contra el API)', () => {
    it('crearCategoria hace POST y la agrega', async () => {
      const { t } = await montar({
        'POST /api/v1/categorias': (cuerpo) => ({ status: 201, cuerpo: { ...cuerpo, id: 203 } })
      })
      await esperarQue(() => t.actual.categorias.length === 2)
      await act(async () => { await t.actual.crearCategoria({ nombre: 'Casino', descripcion: 'Apuestas' }) })
      expect(t.actual.categorias.map((c) => c.id)).toEqual([201, 202, 203])
    })

    it('borrarCategoria con productos asociados: el servidor responde 409 y se muestra el motivo', async () => {
      const { t } = await montar({
        'DELETE /api/v1/categorias/201': { status: 409, cuerpo: { message: 'No se puede eliminar una categoría que tiene productos asociados' } }
      })
      await esperarQue(() => t.actual.categorias.length === 2)
      let error
      await act(async () => { try { await t.actual.borrarCategoria(201) } catch (e) { error = e } })
      expect(error.status).toBe(409)
      expect(t.actual.categorias.length).toBe(2)
    })

    it('borrarCategoria sin productos hace DELETE y la quita', async () => {
      const { t } = await montar({ 'DELETE /api/v1/categorias/202': { status: 204 } })
      await esperarQue(() => t.actual.categorias.length === 2)
      await act(async () => { await t.actual.borrarCategoria(202) })
      expect(t.actual.categorias.map((c) => c.id)).toEqual([201])
    })

    it('renombrar una categoría vuelve a pedir los productos (en la base apuntan a ella por id)', async () => {
      let renombrada = false
      const { t, espia } = await montar({
        'GET /api/v1/productos': () => ({
          cuerpo: renombrada ? PRODUCTOS_API.map((p) => (p.id === 101 ? { ...p, categoria: 'Shooter' } : p)) : PRODUCTOS_API
        }),
        'PUT /api/v1/categorias/201': (cuerpo) => { renombrada = true; return { cuerpo: { ...cuerpo, id: 201 } } }
      })
      await esperarQue(() => t.actual.categorias.length === 2)
      await act(async () => { await t.actual.actualizarCategoria(201, { nombre: 'Shooter', descripcion: 'Disparos' }) })

      expect(t.actual.categorias.find((c) => c.id === 201).nombre).toBe('Shooter')
      expect(t.actual.buscarProductoPorId(101).categoria).toBe('Shooter')
      expect(t.actual.buscarProductoPorId(102).categoria).toBe('Aventura')
      // ya no hace falta editar producto por producto
      expect(rutasLlamadas(espia).some((r) => r.startsWith('PUT /api/v1/productos'))).toBeFalse()
    })
  })

  describe('usuarios y perfil', () => {
    it('crearUsuario (administrador) hace POST y lo agrega a la lista', async () => {
      const { t } = await montar({
        'GET /api/v1/ordenes': { cuerpo: [] },
        'GET /api/v1/usuarios': { cuerpo: USUARIOS_API },
        'POST /api/v1/usuarios': (cuerpo) => ({ status: 201, cuerpo: { ...cuerpo, id: 9 } })
      }, { sesion: SESION_ADMIN, token: 'tok' })
      await esperarQue(() => t.actual.usuarios.length === 2)
      await act(async () => { await t.actual.crearUsuario({ correo: 'nuevo@b.cl', nombre: 'Nuevo', rol: 'vendedor' }) })
      expect(t.actual.usuarios.map((u) => u.id)).toEqual([1, 3, 9])
    })

    it('borrarUsuario hace DELETE y lo quita de la lista', async () => {
      const { t } = await montar({
        'GET /api/v1/ordenes': { cuerpo: [] },
        'GET /api/v1/usuarios': { cuerpo: USUARIOS_API },
        'DELETE /api/v1/usuarios/3': { status: 204 }
      }, { sesion: SESION_ADMIN, token: 'tok' })
      await esperarQue(() => t.actual.usuarios.length === 2)
      await act(async () => { await t.actual.borrarUsuario(3) })
      expect(t.actual.usuarios.map((u) => u.id)).toEqual([1])
    })

    it('un administrador edita a otro usuario con PUT /usuarios/{id}', async () => {
      const { t, espia } = await montar({
        'GET /api/v1/ordenes': { cuerpo: [] },
        'GET /api/v1/usuarios': { cuerpo: USUARIOS_API },
        'PUT /api/v1/usuarios/3': (cuerpo) => ({ cuerpo: { ...cuerpo, id: 3 } })
      }, { sesion: SESION_ADMIN, token: 'tok' })
      await esperarQue(() => t.actual.usuarios.length === 2)
      await act(async () => { await t.actual.actualizarUsuario(3, { rol: 'vendedor' }) })
      expect(t.actual.buscarUsuarioPorId(3).rol).toBe('vendedor')
      expect(rutasLlamadas(espia)).toContain('PUT /api/v1/usuarios/3')
    })

    it('un cliente que edita su propio usuario usa PUT /auth/perfil y renueva sus tokens', async () => {
      const { t, espia } = await montar({
        'PUT /api/v1/auth/perfil': (cuerpo) => ({
          cuerpo: { token: 'nuevo-acceso', refreshToken: 'nuevo-renov', user: { ...SESION_CLIENTE, nombre: cuerpo.nombre } }
        })
      }, { sesion: SESION_CLIENTE, token: 'tok' })
      await act(async () => { await t.actual.actualizarUsuario(3, { nombre: 'Carlitos', correo: SESION_CLIENTE.correo, apellidos: 'Torres' }) })
      expect(rutasLlamadas(espia)).toContain('PUT /api/v1/auth/perfil')
      expect(rutasLlamadas(espia)).not.toContain('PUT /api/v1/usuarios/3')
      expect(sessionStorage.getItem('stogAccessToken')).toBe('nuevo-acceso')
      expect(t.actual.sesion.nombre).toBe('Carlitos')
    })

    it('actualizarMiPerfil llama a /auth/perfil y actualiza la sesión', async () => {
      const { t } = await montar({
        'PUT /api/v1/auth/perfil': () => ({
          cuerpo: { token: 'a2', refreshToken: 'r2', user: { ...SESION_CLIENTE, nombre: 'Otro' } }
        })
      }, { sesion: SESION_CLIENTE, token: 'tok' })
      await act(async () => { await t.actual.actualizarMiPerfil({ correo: SESION_CLIENTE.correo, nombre: 'Otro', apellidos: 'Torres' }) })
      expect(t.actual.sesion.nombre).toBe('Otro')
    })

    it('cerrarSesion borra los tokens y deja la sesión en null', async () => {
      const { t } = await montar({}, { sesion: SESION_CLIENTE, token: 'tok' })
      sessionStorage.setItem('stogRefreshToken', 'renov')
      act(() => { t.actual.cerrarSesion() })
      expect(t.actual.sesion).toBeNull()
      expect(sessionStorage.getItem('stogAccessToken')).toBeNull()
      expect(sessionStorage.getItem('stogRefreshToken')).toBeNull()
    })

    it('el evento stog:session-expired (token vencido sin renovación) cierra la sesión', async () => {
      const { t } = await montar({}, { sesion: SESION_CLIENTE, token: 'tok' })
      expect(t.actual.sesion).not.toBeNull()
      act(() => { window.dispatchEvent(new Event('stog:session-expired')) })
      expect(t.actual.sesion).toBeNull()
    })
  })

  describe('compras', () => {
    const datosOrden = (cantidad) => ({
      cliente: { nombre: 'Ana', apellidos: 'Prueba', correo: 'ana@gmail.com' },
      direccion: { calle: 'Calle 1', departamento: '', region: 'Región Metropolitana de Santiago', comuna: 'Santiago', indicaciones: '' },
      items: [{ id: 101, nombre: 'Doom API', precio: 20000, cantidad }],
      total: 20000 * cantidad
    })

    it('comprar hace POST /ordenes y vuelve a pedir el inventario para ver el stock descontado', async () => {
      let inventario = PRODUCTOS_API
      const { t, espia } = await montar({
        'GET /api/v1/productos': () => ({ cuerpo: inventario }),
        'POST /api/v1/ordenes': (cuerpo) => {
          // el servidor (orders-service → catalog-service) descuenta el stock
          inventario = PRODUCTOS_API.map((p) => (p.id === 101 ? { ...p, stock: p.stock - cuerpo.items[0].cantidad } : p))
          return { status: 201, cuerpo: { ...cuerpo, id: 1, numero: 'ST-ORD-1001', fecha: '2026-01-01T00:00:00Z' } }
        }
      })
      let orden
      await act(async () => { orden = await t.actual.comprar(datosOrden(3)) })

      expect(orden.numero).toBe('ST-ORD-1001')
      expect(t.actual.ordenes.map((o) => o.numero)).toEqual(['ST-ORD-1001'])
      expect(t.actual.buscarProductoPorId(101).stock).toBe(7)
      const llamadas = rutasLlamadas(espia)
      expect(llamadas.filter((r) => r === 'GET /api/v1/productos').length).toBe(2)
      expect(llamadas).toContain('POST /api/v1/ordenes')
    })

    it('si el servidor responde 409 (stock insuficiente) la compra falla, sin orden ni respaldo local', async () => {
      const { t } = await montar({
        'POST /api/v1/ordenes': { status: 409, cuerpo: { message: 'Stock insuficiente para Doom API' } }
      })
      let error
      await act(async () => { try { await t.actual.comprar(datosOrden(50)) } catch (e) { error = e } })
      expect(error.status).toBe(409)
      expect(error.message).toBe('Stock insuficiente para Doom API')
      expect(t.actual.ordenes.length).toBe(0)
      expect(t.actual.buscarProductoPorId(101).stock).toBe(10)
    })

    it('si el servidor no responde, la compra falla y no se registra ninguna orden', async () => {
      const { t } = await montar({}) // sin ruta POST: simula servidor caído
      let error
      await act(async () => { try { await t.actual.comprar(datosOrden(1)) } catch (e) { error = e } })
      expect(error.sinConexion).toBeTrue()
      expect(t.actual.ordenes.length).toBe(0)
    })
  })
})
