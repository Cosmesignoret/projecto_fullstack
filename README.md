# Stog — tienda de videojuegos (React + Vite)

Stog es una tienda online de videojuegos hecha con **React 19**, **Vite**, **React Router**, **React Bootstrap** y un backend **Spring Boot** con API REST, JWT y base de datos relacional MySQL.

## Colores de Stog

| Uso | Color |
|---|---|
| Verde de acento (links, botones, precios) | `#22c55e` (hover `#16a34a`) |
| Azul oscuro (títulos y menú del panel) | `#111827` |
| Barra superior, navbar y footer | `#212529` |
| Texto secundario | `#6b7280` |

Están definidos como variables CSS al inicio de `src/css/estilos.css` (`--stog-accent`, `--stog-dark`, `--stog-navbar`…).

## Cómo ejecutarlo

```bash
npm install
npm run dev                         # http://localhost:5173
npm run build                       # genera la carpeta dist/
npm run lint
```

El backend son **tres microservicios** más un API Gateway; la forma soportada de levantarlos es Docker (ver la sección siguiente). La URL del API se puede cambiar con `VITE_API_URL` (por defecto `http://localhost:8080`, el gateway). Catálogo, categorías, usuarios, órdenes, autenticación y cambios CRUD usan la API. Si el servidor no responde, la tienda y el panel muestran un aviso de "Sin conexión" con un botón para reintentar; no se guarda nada en el navegador.

La app usa `HashRouter` (URLs como `/#/productos`) y rutas relativas (`base: './'`), así que la carpeta `dist/` funciona en cualquier hosting estático, incluido GitHub Pages.

## Arquitectura de microservicios

```
React (Nginx :5173) ──► API Gateway (Nginx :8080) ──┬─► auth-service    :8081 ─► MySQL stog_auth
                                                    ├─► catalog-service :8082 ─► MySQL stog_catalog
                                                    └─► orders-service  :8083 ─► MySQL stog_orders
                                                              └──(REST interno)──► catalog-service
```

| Microservicio | Responsabilidad | Rutas (vía gateway) |
|---|---|---|
| `auth-service` | Login, registro, JWT y renovación, perfil, CRUD de usuarios y roles | `/api/v1/auth/**`, `/api/v1/usuarios/**` |
| `catalog-service` | CRUD de productos y categorías, reserva de stock | `/api/v1/productos/**`, `/api/v1/categorias/**` |
| `orders-service` | Compras y CRUD de órdenes; reserva stock llamando por REST a `catalog-service` | `/api/v1/ordenes/**` |
| `api-gateway` | Punto de entrada único; enruta por ruta y bloquea `/api/v1/internal/**` | `:8080` |

Cada servicio tiene su propia base de datos (*database per service*) y su propio Swagger. `auth-service` emite los JWT; los otros dos los validan con la misma clave (`STOG_JWT_SECRET`) leyendo el rol del token, sin consultar la base de usuarios. Más detalle en `docs/arquitectura-microservicios.md`.

## Ejecución con Docker (recomendada)

Requiere Docker Desktop (o Docker Engine + Compose v2). No hace falta tener Java, Maven ni Node instalados.

```bash
docker compose up --build        # primera vez (compila los 3 servicios y el frontend; tarda varios minutos)
docker compose up -d             # siguientes veces, en segundo plano
docker compose down              # detiene los contenedores (conserva las bases de datos)
docker compose down -v           # detiene y BORRA las bases de datos
```

| Servicio | Contenedor | URL |
|---|---|---|
| Frontend (React + Nginx) | `stog-frontend` | http://localhost:5173 |
| API Gateway | `stog-api-gateway` | http://localhost:8080 |
| Swagger auth-service | `stog-auth-service` | http://localhost:8081/swagger-ui/index.html |
| Swagger catalog-service | `stog-catalog-service` | http://localhost:8082/swagger-ui/index.html |
| Swagger orders-service | `stog-orders-service` | http://localhost:8083/swagger-ui/index.html |
| MySQL 8.4 | `stog-db` | `localhost:3307` (usuario `stog`, clave `stogpass`; bases `stog_auth`, `stog_catalog`, `stog_orders`) |

Arranque: MySQL crea las tres bases (`docker/mysql/init.sql`) → arrancan los tres microservicios (crean tablas y datos iniciales y cuentas de prueba) → gateway → frontend. Los servicios tardan 20-40 segundos en estar listos.

Tablas: `usuario` (stog_auth), `categoria` y `producto` (stog_catalog), `boleta` y `detalle_boleta` (stog_orders). Detalle del modelo en `backend/README.md`. Si tenías levantada una versión anterior, ejecuta `docker compose down -v` antes de `docker compose up --build` para partir con las tablas nuevas.

Variables opcionales: copia `.env.example` a `.env`. `VITE_API_URL` se incrusta al construir el frontend (la usa el navegador); si la cambias, ejecuta `docker compose up --build`.

Comandos útiles: `docker compose logs -f orders-service` · `docker compose ps` · `docker compose exec db mysql -u stog -pstogpass stog_catalog`.

### Probar la API desde Swagger

1. En Swagger de `auth-service` ejecuta `POST /api/v1/auth/login` con `jperez@duoc.cl` / `admin123` y copia el `token`.
2. En cualquier Swagger pulsa **Authorize** y pega el token. Ya puedes probar los endpoints protegidos.

## Cuentas de prueba

| Perfil | Correo | Contraseña |
|---|---|---|
| Administrador | `jperez@duoc.cl` | `admin123` |
| Vendedor | `erwin.aguileras@profesor.duoc.cl` | `vendedor123` |
| Cliente | `carlos.edut@gmail.com` | `cliente123` |

El administrador y el vendedor entran al panel en `/#/admin`. El vendedor solo ve productos (lista y detalle) y órdenes (lista y boleta), sin opciones para crear, editar ni eliminar. Cualquier persona puede crear una cuenta de cliente desde **Registrar usuario**.

## Vistas

**Tienda:** Inicio (carrusel y destacados) · Productos (con buscador) · Detalle de juego · Categorías · Ofertas · Nosotros · Blogs y detalle de blog · Contacto · Iniciar sesión · Registro · Carrito · Checkout con dirección de entrega · Compra exitosa (con boleta) · Pago rechazado · 404.

**Panel de administración:** Dashboard · Órdenes y boleta · Productos (detalle, crear, editar, eliminar, críticos y reporte de inventario) · Categorías (CRUD) · Usuarios (CRUD e historial de compras) · Reportes de ventas · Perfil.

## Estructura de `src/`

| Carpeta | Contenido |
|---|---|
| `api/` | Cliente HTTP para el backend, autenticación, renovación de token y CRUD |
| `data/` | `db.js` (datos locales que usan las pruebas), `productos.js` (datos de arranque), `regiones.js`, `blogs.js` y `seccionesAdmin.js` |
| `context/` | `TiendaContext` carga y modifica recursos mediante la API y avisa si no hay conexión; `CarritoContext` persiste el carrito localmente |
| `components/` | `layout/` (Header, Footer, Layout, Boton), `TarjetaProducto`, `ListaJuegos`, `DetalleCompra` y `admin/` (layout, menú lateral y `RutaAdmin`) |
| `pages/` | Una vista por archivo (tienda y `Admin*`) |
| `js/` | `validaciones.js` (reglas de los formularios) y `formato.js` (pesos, descuentos, rutas de imágenes) |
| `css/` | `estilos.css` (identidad visual de Stog y panel admin) |

## Pruebas (carpeta `tests/`)

205 pruebas con Jasmine + Karma + Testing Library (cobertura: 93 % de sentencias, 93 % de líneas):

| Archivo | Qué prueba |
|---|---|
| `Boton.spec.js` | Props y evento de clic |
| `Validaciones.spec.js` | Reglas de formularios (correo, contraseña, edad, RUN, dirección, producto), formato de precios y descuentos |
| `Db.spec.js` | CRUD de productos, categorías y usuarios; órdenes; carrito y sesión; persistencia |
| `Tienda.spec.js` | `TiendaContext` y `CarritoContext` |
| `Renderizado.spec.js` | Tarjetas y lista de productos en el DOM, y renderizado condicional |
| `EstadoEventos.spec.js` | Estado y eventos: escribir, agregar, quitar, cambiar cantidad y buscar |
| `Componentes.spec.js` | Header, Footer, Home con carrusel, Categorías, Ofertas, Contacto, Blogs y Detalle |
| `Flujos.spec.js` | Login, registro, checkout y compra con pago aprobado y rechazado |
| `Mocks.spec.js` | Mocks de azar, fecha, `localStorage`, `window.print` y funciones espía |
| `Admin.spec.js` | Acceso por perfil (incluido lo que el vendedor no puede ver) y todas las pantallas del panel |
| `ClienteApi.spec.js` | Cliente HTTP (`api/cliente.js`): GET/POST/PUT/DELETE, cabecera Bearer, tokens en `sessionStorage`, renovación automática ante 401, mensajes de error. Usa un espía de Jasmine en lugar de `fetch` |
| `TiendaApi.spec.js` | `TiendaContext` en modo API con un servidor falso: carga inicial por rol, CRUD de productos, categorías y usuarios, perfil, compras con stock, errores 403/409 y aviso de "sin conexión" si el servidor no responde |
| `ayudas.js` | No es una prueba: arma router + contextos y limpia `localStorage` antes de cada prueba |

`npm test` genera además el reporte de cobertura en `coverage/html/index.html`.

## Notas

- Cada microservicio valida permisos por rol en el servidor; las contraseñas se guardan con BCrypt. Los tokens JWT de acceso y renovación se guardan en `sessionStorage` del navegador.
- La pasarela de pago es simulada: el checkout trae un selector para forzar «aprobado», «rechazado» o «aleatorio». El envío de la boleta por email también es simulado.
- Para reiniciar los datos de la base, ejecuta `docker compose down -v` y vuelve a levantar los contenedores. El carrito se guarda en el `localStorage` del navegador.
