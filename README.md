# Catálogo de Productos UPC — Prueba Técnica Full-Stack

Aplicación full-stack para administrar un catálogo de productos identificados por código UPC de 12 dígitos, construida con **NestJS**, **Next.js (App Router + TypeScript)** y **PostgreSQL** en Docker.

---

## Estructura del repositorio

```text
.
├── apps/
│   ├── api/            # Backend REST con NestJS + TypeORM (puerto 3000)
│   └── web/            # Frontend con Next.js + TypeScript (puerto 3001)
├── data/
│   └── productos.csv   # Fuente oficial de carga inicial (UTF-8, separado por comas)
├── ia/                 # Documentación del uso de IA (prompts, planes y decisiones)
│   ├── README.md
│   ├── prompts/
│   │   └── historial-prompts.md
│   └── planes/
│       └── arquitectura-y-diseno.md
├── docker-compose.yml  # Servicio PostgreSQL
├── .env                # Variables de entorno incluidas para ejecución directa
└── README.md
```

---

## Requisitos previos

- **Git** y cuenta en un servicio de repositorios públicos (GitHub, GitLab o Bitbucket)
- **Node.js 20 LTS o 22 LTS** con `pnpm` o `npm` y Nest CLI (`npm i -g @nestjs/cli`)
- **Docker Desktop** o Docker Engine + Compose v2
- Puertos libres: `5432` (PostgreSQL), `3000` (API) y `3001` (Front)

---

## 1. Levantar la base de datos (PostgreSQL)

Desde la raíz del proyecto:

```bash
docker compose up -d
docker compose ps
```

Cadena de conexión configurada: `postgresql://prueba:prueba123@localhost:5432/productos_upc`.

---

## 2. Levantar el Backend (NestJS — Puerto 3000)

```bash
cd apps/api
pnpm install
pnpm start:dev
```

La API quedará disponible en `http://localhost:3000`.

---

## 3. Ejecutar la carga inicial (`POST /load`)

Con la API corriendo, ejecuta el endpoint de carga inicial (no requiere token y es idempotente; puede ejecutarse más de una vez sin duplicar datos):

```bash
curl -X POST http://localhost:3000/load
```

También puedes dispararla desde el botón **"Ejecutar carga inicial (GET /load)"** en la interfaz web.

Este proceso:

- Crea los usuarios semilla (`admin@prueba.local` y `manager@prueba.local`).
- Lee `data/productos.csv` e inserta **Categorías**, **SubCategorías** y **Productos** sin duplicar información.
- Reconstruye descripciones con comas sin comillas en el CSV (como la fila 116) para no perder filas de la fuente oficial.
- Devuelve un resumen con los registros cargados.

---

## 4. Levantar el Frontend (Next.js — Puerto 3001)

En otra terminal, desde la raíz del proyecto:

```bash
cd apps/web
pnpm install
pnpm dev
```

Abre `http://localhost:3001` en el navegador.

---

## Variables de entorno

Se incluye el archivo `.env` en el repositorio para levantar el proyecto sin configuración adicional:

```env
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=prueba
POSTGRES_PASSWORD=prueba123
POSTGRES_DB=productos_upc

NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_JWT_SECRET=mi-secreto-compartido-hs256
```

---

## Credenciales de prueba y ejemplo de Login

| Usuario                | Contraseña    | Rol       | Permisos                                      |
| :--------------------- | :------------ | :-------- | :-------------------------------------------- |
| `admin@prueba.local`   | `Admin123!`   | `admin`   | Consultar, crear, editar y eliminar productos |
| `manager@prueba.local` | `Manager123!` | `manager` | Solo consultar (`GET`)                        |

### Ejemplo de login (`GET /auth/login`)

```bash
curl -G "http://localhost:3000/auth/login" \
  --data-urlencode "username=admin@prueba.local" \
  --data-urlencode "password=Admin123!" \
  -H "X-Jwt-Secret: mi-secreto-compartido-hs256"
```

Respuesta:

```json
{
  "accessToken": "<jwt-firmado-con-hs256-sin-expiracion>"
}
```

---

## Endpoints esperados

| Método          | Ruta                                                | Descripción                                                            | Token                        | Rol                |
| :-------------- | :-------------------------------------------------- | :--------------------------------------------------------------------- | :--------------------------- | :----------------- |
| `GET`           | `/auth/login?username=@username&password=@password` | Inicia sesión y devuelve `{ accessToken }` (con header `X-Jwt-Secret`) | No                           | Público            |
| `GET`           | `/products`                                         | Lista todos los productos                                              | Sí (`Authorization: Bearer`) | `admin`, `manager` |
| `GET`           | `/products/:id`                                     | Obtiene el detalle de un producto                                      | Sí (`Authorization: Bearer`) | `admin`, `manager` |
| `POST`          | `/products`                                         | Crea un producto                                                       | Sí (`token` en body)         | `admin`            |
| `PUT` / `PATCH` | `/products/:id`                                     | Actualiza un producto                                                  | Sí (`token` en body)         | `admin`            |
| `POST`          | `/products/:id/delete`                              | Elimina un producto                                                    | Sí (`token` en body)         | `admin`            |
| `GET`           | `/categories`                                       | Lista las categorías (solo lectura)                                    | Sí (`Authorization: Bearer`) | `admin`, `manager` |
| `GET`           | `/categories/:categoryCode/subcategories`           | Lista las subcategorías de una categoría (solo lectura)                | Sí (`Authorization: Bearer`) | `admin`, `manager` |
| `GET`           | `/load`                                             | Ejecuta la carga inicial desde `data/productos.csv`                    | No                           | Público            |

---

## Reglas de negocio y decisiones técnicas

- **Autenticación y transporte del token:** El JWT se firma con `HS256` (`HMAC-SHA256`) sin expiración e incluye el rol del usuario. En todas las peticiones autenticadas viaja el header `X-Jwt-Secret` con el secreto configurado en el Front. En consultas `GET`, el token viaja en `Authorization: Bearer <token>`; en crear, editar y eliminar viaja en el `body` (`token`). En el Front se guarda en `localStorage` para persistir entre recargas.
- **Roles y errores:** `admin` puede consultar, crear, editar y eliminar; `manager` solo puede consultar (`GET`) y recibe `403` si intenta mutar en la API (y en el Front no ve las opciones de crear, editar o eliminar). Sin token o con token/secreto inválido responde `401`; id inexistente responde `404`; faltantes o inválidos responden `400`; UPC duplicado se valida en Front y API. Los errores incluyen su detalle técnico para soporte.
- **Modelo y fechas:** `Category` (1:N) → `SubCategory` (1:N) → `Product`. `upcCode` se almacena como numérico de 12 dígitos único. Las fechas de auditoría (`dateAdded`, `updatedDate`) se manejan en formato UTC ISO 8601 (`YYYY-MM-DDTHH:mm:ssZ`). Las contraseñas de usuarios se mantienen legibles en la base de datos según el requerimiento de soporte.
- **Alcance y carpeta `ia/`:** Se priorizaron las historias obligatorias (HU-01 a HU-04) dejando fuera los extras (HU-E1 a HU-E3). La carpeta `ia/` documenta las herramientas, prompts, planes y decisiones (qué se aceptó, modificó o descartó) junto con un historial de commits incrementales.
