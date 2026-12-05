# Stog — backend (microservicios)

Tres microservicios Spring Boot 3.5 (Java 17) independientes, cada uno con su base de datos, más un API Gateway Nginx.

| Carpeta | Puerto | Base de datos | Función |
|---|---|---|---|
| `auth-service/` | 8081 | `stog_auth` | Autenticación, JWT (acceso y renovación), perfil, usuarios y roles |
| `catalog-service/` | 8082 | `stog_catalog` | Productos, categorías y reserva de stock |
| `orders-service/` | 8083 | `stog_orders` | Órdenes de compra (llama a `catalog-service` por REST) |
| `api-gateway/` | 8080 | — | Nginx: enruta `/api/v1/...` al servicio correspondiente |

## Ejecutar (Docker, recomendado)

Desde la raíz del proyecto: `docker compose up --build`. Ver el `README.md` principal.

## Endpoints

| Método | Ruta | Servicio | Acceso |
|---|---|---|---|
| POST | `/api/v1/auth/login` | auth | Público. Emite JWT de acceso y de renovación |
| POST | `/api/v1/auth/registro` | auth | Público. Registra clientes |
| POST | `/api/v1/auth/refresh` | auth | Público. Renueva el JWT con el token de renovación |
| PUT | `/api/v1/auth/perfil` | auth | JWT. Edita el perfil propio |
| GET, POST, PUT, DELETE | `/api/v1/usuarios` | auth | Solo administrador. Nunca devuelve contraseñas |
| GET | `/api/v1/productos`, `/api/v1/categorias` | catalog | Público |
| POST, PUT, DELETE | `/api/v1/productos`, `/api/v1/categorias` | catalog | Solo administrador |
| POST | `/api/v1/ordenes` | orders | Público. Reserva stock en catalog y guarda la boleta |
| GET | `/api/v1/ordenes` | orders | Administrador o vendedor |
| PUT, DELETE | `/api/v1/ordenes/{id}` | orders | Solo administrador |
| POST | `/api/v1/internal/stock/reserve`, `/release` | catalog | Solo servicio a servicio (`X-Internal-Key`); el gateway los bloquea |

## Modelo de datos

| Base | Tabla | Relación |
|---|---|---|
| `stog_auth` | `usuario` | — |
| `stog_catalog` | `categoria` | 1:N con `producto` |
| `stog_catalog` | `producto` | `categoria_id` → `categoria.id` (llave foránea) |
| `stog_orders` | `boleta` | 1:N con `detalle_boleta`; `usuario_id` referencia lógica a `usuario` |
| `stog_orders` | `detalle_boleta` | `boleta_id` → `boleta.id` (llave foránea); `producto_id` referencia lógica a `producto` |

Las referencias entre bases distintas (`usuario_id`, `producto_id`) son lógicas porque cada microservicio tiene su propia base. Cada servicio está organizado en `model` (entidades JPA), `repository`, `service` (lógica de negocio), `controller` (REST) y `dto` (datos de entrada y salida con validaciones).

## Seguridad

- `auth-service` firma los JWT (HS256) con `STOG_JWT_SECRET`; `catalog-service` y `orders-service` verifican la firma con la misma clave y toman el rol del token. Un token de renovación no sirve como token de acceso.
- Sin token o con token vencido la API responde **401**; sin el rol necesario, **403**. El frontend usa el 401 para renovar el token automáticamente.
- Un cambio de rol o la eliminación de un usuario se refleja en los otros servicios cuando vence el token de acceso (1 hora).
- Las llamadas internas llevan la cabecera `X-Internal-Key` (`STOG_INTERNAL_KEY`).

## Configuración (variables de entorno)

| Variable | Servicios | Uso |
|---|---|---|
| `DATABASE_URL`, `DATABASE_USER`, `DATABASE_PASSWORD` | todos | Conexión MySQL. Sin ellas usan H2 en archivo (`./data`) |
| `STOG_JWT_SECRET` | todos | Clave de firma JWT (mínimo 32 bytes). Debe ser la misma en los tres |
| `STOG_INTERNAL_KEY` | catalog, orders | Clave de las llamadas internas |
| `CATALOG_SERVICE_URL` | orders | URL de `catalog-service` (por defecto `http://localhost:8082`) |
| `STOG_CORS_ORIGINS` | todos | Orígenes permitidos, separados por coma |

## Compilar sin Docker

Requiere Java 17 y Maven 3.9+. `mvn package` en esta carpeta compila los tres servicios (o `mvn spring-boot:run` dentro de cada uno). Para que el frontend los use sin Docker necesitas además el gateway en `:8080`.
