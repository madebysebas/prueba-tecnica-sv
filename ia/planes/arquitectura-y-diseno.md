# Plan Técnico y Diseño de Arquitectura

## 1. Modelo de Datos (PostgreSQL + TypeORM)

- **`categories`**: `id` (PK), `code` (VARCHAR, UNIQUE).
- **`subcategories`**: `id` (PK), `code` (VARCHAR), `categoryId` (FK → `categories.id`), restricción única `(code, categoryId)`.
- **`products`**: `id` (PK), `upcCode` (BIGINT, UNIQUE, 12 dígitos), `upcDescription` (VARCHAR), `subCategoryId` (FK → `subcategories.id`), `dateAdded` (VARCHAR UTC ISO 8601), `updatedDate` (VARCHAR UTC ISO 8601), `addedBy` (VARCHAR), `modifiedBy` (VARCHAR).
- **`users`**: `id` (PK), `username` (VARCHAR, UNIQUE), `password` (VARCHAR en texto legible según requerimiento), `role` (`'admin' | 'manager'`).

## 2. Flujo de Autenticación y Autorización

- `GET /auth/login?username=...&password=...` + header `X-Jwt-Secret` → valida credenciales, firma JWT `HS256` sin expiración con `{ sub, username, role }` y responde `{ accessToken }`.
- El frontend guarda `accessToken` en `localStorage` y envía `X-Jwt-Secret` en todas las peticiones.
- En peticiones `GET` se envía `Authorization: Bearer <token>`; en `POST` / `PUT` / `POST /products/:id/delete` se envía `token` dentro del body JSON.
- `JwtRoleGuard` verifica firma y rol (`admin` para lectura/escritura; `manager` solo `GET`, devolviendo `403` en intentos de escritura).
