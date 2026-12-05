import { createContext, useContext, useEffect, useState } from 'react'
import * as db from '../data/db.js'
import { actualizarApi, actualizarPerfilApi, cerrarSesionApi, crearApi, eliminarApi, iniciarSesionApi, listarApi } from '../api/cliente.js'
import { esStockCritico } from '../js/formato.js'

// Estado global de la tienda.
// - Modo API (usarApi, el que usa la app): todo se lee y guarda en el backend. Si el servidor no
//   responde no se guarda nada en el navegador: estadoApi pasa a 'sin-conexion' y se muestra un aviso.
// - Modo local (sin usarApi): usa db.js sobre localStorage. Se usa en las pruebas.
// La prop "sesionInicial" permite arrancar con una sesión ya iniciada (se usa en las pruebas).
const TiendaContext = createContext()

const esPersonal = (rol) => rol === 'administrador' || rol === 'vendedor'

export function TiendaProvider({ children, sesionInicial, usarApi = false }) {
  const [productos, setProductos] = useState(() => (usarApi ? [] : db.listarProductos()))
  const [categorias, setCategorias] = useState(() => (usarApi ? [] : db.listarCategorias()))
  const [usuarios, setUsuarios] = useState(() => (usarApi ? [] : db.listarUsuarios()))
  const [ordenes, setOrdenes] = useState(() => (usarApi ? [] : db.listarOrdenes()))
  const [estadoApi, setEstadoApi] = useState(usarApi ? 'cargando' : 'local')
  const [intentos, setIntentos] = useState(0)
  const [sesion, setSesion] = useState(() => (sesionInicial !== undefined
    ? sesionInicial
    : usarApi ? (sessionStorage.getItem('stogAccessToken') ? db.obtenerSesion() : null) : db.obtenerSesion()))

  const rol = sesion?.rol

  // Carga inicial desde el backend. Órdenes: solo administrador y vendedor. Usuarios: solo administrador.
  useEffect(() => {
    if (!usarApi) return undefined
    let activo = true
    const expiroSesion = () => { db.cerrarSesion(); setSesion(null) }
    window.addEventListener('stog:session-expired', expiroSesion)

    const conToken = Boolean(sessionStorage.getItem('stogAccessToken'))
    const opcional = (promesa) => promesa.catch(() => null)
    Promise.all([
      listarApi('productos'),
      listarApi('categorias'),
      conToken && esPersonal(rol) ? opcional(listarApi('ordenes')) : null,
      conToken && rol === 'administrador' ? opcional(listarApi('usuarios')) : null
    ]).then(([listaProductos, listaCategorias, listaOrdenes, listaUsuarios]) => {
      if (!activo) return
      setProductos(listaProductos)
      setCategorias(listaCategorias)
      if (listaOrdenes) setOrdenes(listaOrdenes)
      if (listaUsuarios) setUsuarios(listaUsuarios)
      setEstadoApi('ok')
    }).catch((error) => { if (activo) setEstadoApi(error.sinConexion ? 'sin-conexion' : 'error') })

    return () => { activo = false; window.removeEventListener('stog:session-expired', expiroSesion) }
  }, [rol, usarApi, intentos])

  // Vuelve a pedir los datos al servidor (botón "Reintentar" del aviso de conexión)
  const reintentarConexion = () => { setEstadoApi('cargando'); setIntentos((n) => n + 1) }

  // Envuelve cada llamada al API: si no hay conexión, lo marca para mostrar el aviso. El error
  // se vuelve a lanzar para que la pantalla muestre el mensaje y no dé la acción por hecha.
  function llamarApi(promesa) {
    return promesa.then((resultado) => { setEstadoApi('ok'); return resultado }, (error) => {
      if (error.sinConexion) setEstadoApi('sin-conexion')
      throw error
    })
  }

  // Vuelve a leer cada lista desde db.js (modo local, después de un cambio)
  const refrescarProductos = () => setProductos(db.listarProductos())
  const refrescarCategorias = () => setCategorias(db.listarCategorias())
  const refrescarUsuarios = () => setUsuarios(db.listarUsuarios())
  const refrescarOrdenes = () => setOrdenes(db.listarOrdenes())

  // ---------- productos ----------

  const buscarProductoPorId = (id) => productos.find((p) => p.id === Number(id)) || null
  const buscarProductosPorCategoria = (categoria) => productos.filter((p) => p.categoria === categoria)
  const ofertas = productos.filter((p) => p.enOferta === true)
  const productosCriticos = productos.filter(esStockCritico)

  function crearProducto(datos) {
    if (!usarApi) { const nuevo = db.agregarProducto(datos); refrescarProductos(); return nuevo }
    return llamarApi(crearApi('productos', datos)).then((nuevo) => {
      setProductos((actuales) => [...actuales, nuevo]); return nuevo
    })
  }

  function actualizarProducto(id, datos) {
    if (!usarApi) { const editado = db.editarProducto(id, datos); refrescarProductos(); return editado }
    return llamarApi(actualizarApi('productos', id, datos)).then((editado) => {
      setProductos((actuales) => actuales.map((p) => (p.id === Number(id) ? editado : p))); return editado
    })
  }

  function borrarProducto(id) {
    if (!usarApi) { const eliminado = db.eliminarProducto(id); refrescarProductos(); return eliminado }
    return llamarApi(eliminarApi('productos', id)).then(() => {
      setProductos((actuales) => actuales.filter((p) => p.id !== Number(id))); return true
    })
  }

  // ---------- categorías ----------

  function crearCategoria(datos) {
    if (!usarApi) { const nueva = db.agregarCategoria(datos); refrescarCategorias(); return nueva }
    return llamarApi(crearApi('categorias', datos)).then((nueva) => {
      setCategorias((actuales) => [...actuales, nueva]); return nueva
    })
  }

  // En el backend cada producto apunta a su categoría por id: tras renombrarla basta con volver a
  // pedir los productos para ver el nombre nuevo.
  function actualizarCategoria(id, datos) {
    if (!usarApi) { const editada = db.editarCategoria(id, datos); refrescarCategorias(); refrescarProductos(); return editada }
    return llamarApi(actualizarApi('categorias', id, datos)).then(async (editada) => {
      setCategorias((actuales) => actuales.map((c) => (c.id === Number(id) ? editada : c)))
      setProductos(await listarApi('productos'))
      return editada
    })
  }

  function borrarCategoria(id) {
    if (!usarApi) { const eliminada = db.eliminarCategoria(id); refrescarCategorias(); return eliminada }
    return llamarApi(eliminarApi('categorias', id)).then(() => {
      setCategorias((actuales) => actuales.filter((c) => c.id !== Number(id))); return true
    })
  }

  // ---------- usuarios y sesión ----------

  const buscarUsuarioPorId = (id) => usuarios.find((u) => u.id === Number(id)) || null

  function buscarUsuarioPorCorreo(correo) {
    const buscado = (correo || '').trim().toLowerCase()
    return usuarios.find((u) => u.correo.toLowerCase() === buscado) || null
  }

  function crearUsuario(datos) {
    if (!usarApi) { const nuevo = db.agregarUsuario(datos); refrescarUsuarios(); return nuevo }
    return llamarApi(crearApi('usuarios', datos)).then((nuevo) => {
      setUsuarios((actuales) => [...actuales, nuevo]); return nuevo
    })
  }

  // El registro público siempre crea clientes (modo local; en modo API lo hace Registro.jsx con el backend)
  function registrarUsuario(datos) {
    const nuevo = db.agregarUsuario({ ...datos, rol: 'cliente' })
    refrescarUsuarios()
    return nuevo
  }

  function actualizarUsuario(id, datos) {
    if (!usarApi) {
      const editado = db.editarUsuario(id, datos); refrescarUsuarios()
      if (editado && sesion && sesion.id === editado.id) setSesion(db.guardarSesion(editado))
      return editado
    }
    const existente = usuarios.find((u) => u.id === Number(id))
    // Quien no es administrador solo puede editarse a sí mismo, y eso va por /auth/perfil
    const peticion = sesion?.id === Number(id) && sesion.rol !== 'administrador'
      ? actualizarPerfilApi({ ...existente, ...datos })
      : actualizarApi('usuarios', id, { ...existente, ...datos })
    return llamarApi(peticion).then((editado) => {
      setUsuarios((actuales) => actuales.map((u) => (u.id === Number(id) ? editado : u)))
      if (editado && sesion && sesion.id === editado.id) setSesion(db.guardarSesion(editado))
      return editado
    })
  }

  function actualizarMiPerfil(datos) {
    if (!usarApi) {
      const editado = db.editarUsuario(sesion.id, datos); refrescarUsuarios()
      if (editado) setSesion(db.guardarSesion(editado))
      return editado
    }
    return llamarApi(actualizarPerfilApi(datos)).then((editado) => {
      setUsuarios((actuales) => actuales.map((u) => (u.id === editado.id ? { ...u, ...datos, ...editado } : u)))
      setSesion(db.guardarSesion(editado)); return editado
    })
  }

  function borrarUsuario(id) {
    if (!usarApi) { const eliminado = db.eliminarUsuario(id); refrescarUsuarios(); return eliminado }
    return llamarApi(eliminarApi('usuarios', id)).then(() => {
      setUsuarios((actuales) => actuales.filter((u) => u.id !== Number(id))); return true
    })
  }

  // Devuelve el usuario si el correo y la contraseña coinciden, o null si no (modo local).
  function iniciarSesion(correo, contrasena) {
    const usuario = db.validarCredenciales(correo, contrasena)
    if (usuario === null) {
      return null
    }
    setSesion(db.guardarSesion(usuario))
    return usuario
  }

  function establecerSesionApi(usuario) {
    const sesionUsuario = db.guardarSesion(usuario)
    setSesion(sesionUsuario)
    setEstadoApi('ok')
    return usuario
  }

  function cerrarSesion() {
    cerrarSesionApi()
    db.cerrarSesion()
    setSesion(null)
    if (usarApi) { setOrdenes([]); setUsuarios([]) }
  }

  // ---------- compras ----------

  const buscarOrdenPorNumero = (numero) => ordenes.find((o) => o.numero === numero) || null

  function ordenesDeUsuario(correo) {
    const buscado = (correo || '').trim().toLowerCase()
    return ordenes.filter((o) => o.cliente.correo.toLowerCase() === buscado)
  }

  // Número que tendrá la próxima orden (se muestra también cuando un pago es rechazado)
  const proximoNumeroOrden = 'ST-ORD-' + (1001 + ordenes.reduce((mayor, o) => (o.id > mayor ? o.id : mayor), 0))

  // Registra una compra aprobada. En modo API el servidor descuenta el stock y calcula el total;
  // después se vuelve a pedir el inventario para mostrar el stock actualizado.
  function comprar(datosOrden) {
    if (!usarApi) {
      const orden = db.agregarOrden(datosOrden)
      datosOrden.items.forEach((item) => db.descontarStock(item.id, item.cantidad))
      refrescarOrdenes(); refrescarProductos(); return orden
    }
    return llamarApi(crearApi('ordenes', datosOrden)).then(async (orden) => {
      setOrdenes((actuales) => [...actuales, orden])
      setProductos(await listarApi('productos'))
      return orden
    })
  }

  const valor = {
    productos,
    ofertas,
    productosCriticos,
    buscarProductoPorId,
    buscarProductosPorCategoria,
    crearProducto,
    actualizarProducto,
    borrarProducto,
    categorias,
    crearCategoria,
    actualizarCategoria,
    borrarCategoria,
    usuarios,
    buscarUsuarioPorId,
    buscarUsuarioPorCorreo,
    crearUsuario,
    registrarUsuario,
    actualizarUsuario,
    actualizarMiPerfil,
    borrarUsuario,
    sesion,
    usarApi,
    estadoApi,
    reintentarConexion,
    iniciarSesion,
    iniciarSesionApi,
    establecerSesionApi,
    cerrarSesion,
    ordenes,
    buscarOrdenPorNumero,
    ordenesDeUsuario,
    proximoNumeroOrden,
    comprar
  }

  return (
    <TiendaContext.Provider value={valor}>
      {children}
    </TiendaContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTienda() {
  return useContext(TiendaContext)
}
