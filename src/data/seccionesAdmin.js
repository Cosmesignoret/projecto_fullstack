// Secciones del menú lateral del panel. Se definen en un solo lugar: si se agrega una sección, basta con sumarla aquí.
// soloAdmin: true = el vendedor no la ve. Según la pauta, el vendedor solo ve productos y órdenes.
export const secciones = [
  { ruta: '/admin', texto: 'Dashboard', icono: 'dashboard', grupo: 'General' },
  { ruta: '/admin/ordenes', texto: 'Órdenes', icono: 'ordenes', grupo: 'Gestión' },
  { ruta: '/admin/productos', texto: 'Productos', icono: 'productos', grupo: 'Gestión' },
  { ruta: '/admin/categorias', texto: 'Categorías', icono: 'categorias', grupo: 'Gestión', soloAdmin: true },
  { ruta: '/admin/usuarios', texto: 'Usuarios', icono: 'usuarios', grupo: 'Gestión', soloAdmin: true },
  { ruta: '/admin/reportes', texto: 'Reportes', icono: 'reportes', grupo: 'Análisis', soloAdmin: true },
  { ruta: '/admin/perfil', texto: 'Mi perfil', icono: 'perfil', grupo: 'Cuenta' }
]
