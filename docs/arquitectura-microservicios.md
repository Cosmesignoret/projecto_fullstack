# Arquitectura de microservicios — Stog

## Diagrama

```mermaid
flowchart LR
  U[Navegador] --> F[Frontend React<br/>Nginx :5173]
  F -->|REST + JWT| G[API Gateway<br/>Nginx :8080]
  G --> A[auth-service :8081]
  G --> C[catalog-service :8082]
  G --> O[orders-service :8083]
  O -->|REST interno<br/>X-Internal-Key| C
  A --> DA[(stog_auth)]
  C --> DC[(stog_catalog)]
  O --> DO[(stog_orders)]
```

Las tres bases viven en un mismo servidor MySQL pero son independientes: ningún servicio lee las tablas de otro.

## Por qué esta división

- **auth-service**: concentra identidades, contraseñas (BCrypt) y emisión de tokens. Es el único que toca datos sensibles de usuarios.
- **catalog-service**: es el dueño del inventario (productos, precios y stock). Es el que más lecturas recibe, por lo que puede escalarse aparte.
- **orders-service**: registra las compras. No guarda stock: lo pide a catalog.
- **API Gateway**: el frontend conoce una sola URL; las rutas internas quedan ocultas y `/api/v1/internal/**` no se expone.

## Flujo de una compra (POST /api/v1/ordenes)

1. El frontend envía las líneas `{id, cantidad}` al gateway, que las enruta a `orders-service`.
2. `orders-service` valida el formato y llama por REST a `catalog-service` (`/internal/stock/reserve`).
3. `catalog-service` bloquea los productos, verifica stock, descuenta y devuelve nombre, precio vigente (oferta si corresponde) y total. El total lo calcula siempre el servidor.
4. `orders-service` guarda en una transacción la boleta (tabla `boleta`) y una fila por producto (tabla `detalle_boleta`), y le asigna número y fecha.
5. Si guardar falla, la transacción se revierte y llama a `/internal/stock/release` para devolver el stock (compensación). Si catalog responde error (producto inexistente o stock insuficiente), el mensaje se propaga al cliente con el mismo código HTTP.

## Seguridad

JWT firmado por auth-service y verificado en cada servicio con la misma clave. El rol viaja en el token (`role`), por lo que catalog y orders no consultan la base de usuarios. Las rutas internas exigen `X-Internal-Key` y están bloqueadas en el gateway.

## Limitaciones conocidas (para mencionar en el informe)

- Consistencia entre servicios por compensación simple, no una saga completa ni mensajería.
- Un cambio de rol se aplica en catalog/orders cuando expira el token de acceso.
- Una sola instancia MySQL compartida (bases separadas); en producción real serían servidores distintos.
- Las claves por defecto del compose son de desarrollo.
