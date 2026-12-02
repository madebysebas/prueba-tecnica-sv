# Documentación de Uso de Inteligencia Artificial

## Herramientas utilizadas

- **Gemini:** Utilizado como asistente técnico para repasar conceptos de NestJS (App Router/Guards/TypeORM) y Next.js, diseñar la estructura base del monorepo, depurar errores de inicialización/parseo de CSV y estructurar la documentación.

## Cómo se utilizó la IA

1. **Planificación y arquitectura:** Se solicitó un esquema de entidades (`Category` → `SubCategory` → `Product`, `User`) y la separación de módulos en NestJS y componentes en Next.js.
2. **Implementación guiada:** Se generaron borradores iniciales de controladores, servicios, DTOs y componentes React que luego fueron adaptados manualmente a las reglas específicas del enunciado.
3. **Depuración puntual:** Se consultaron errores específicos surgidos durante el desarrollo (referencias circulares entre entidades en TypeORM, inyección de repositorios en módulos y parseo de filas con comas sin comillas en `data/productos.csv`).

## Criterio aplicado: Qué se aceptó, qué se modificó y qué se descartó

### Aceptado

- Estructura de carpetas separando `apps/api` (NestJS) y `apps/web` (Next.js) con Docker Compose para PostgreSQL.
- Guard personalizado (`JwtRoleGuard`) sin depender de `passport-jwt`, verificando tokens firmados con `HS256` usando el secreto dinámico recibido en `X-Jwt-Secret` y diferenciando el transporte del token (`Authorization: Bearer` en `GET` vs `body.token` en mutaciones).
- Parseo resiliente del archivo `data/productos.csv` para reconstruir descripciones con comas internas (como la línea 116) e idempotencia al ejecutar `GET /load`.

### Modificado

- **Relaciones en entidades TypeORM:** La IA sugirió inicialmente importaciones directas entre `Product` y `SubCategory` y arrays de strings en `relations: [...]`. Se modificó a `import type` con nombres de entidad en decoradores para evitar `ReferenceError` por dependencia circular en Node 24 y a sintaxis de objeto `relations: { subCategory: { category: true } }` por tipado estricto de TypeScript.
- **Módulo de usuarios:** Se propuso inicialmente un CRUD completo de usuarios (`UsersController`), pero se simplificó dejando únicamente la entidad `User` consultada desde `AuthService` para cumplir estricto con el alcance.
- **Separación de componentes en Next.js:** Se refactorizó `page.tsx` para mantenerlo como Server Component limpio y extraer la lógica de estado y `localStorage` a componentes cliente (`CatalogDashboard`, `ProductsTable`, `InitialLoadButton`).

### Descartado

- **Funcionalidades extra (HU-E1, HU-E2, HU-E3):** Se descartó implementar pruebas unitarias con Jest, el endpoint `/health` y la recarga dinámica extra fuera de lo básico para priorizar al 100% las historias obligatorias (HU-01 a HU-04) dentro del tiempo límite.
- **Almacenamiento de contraseñas con bcrypt:** Aunque la IA sugirió hashear contraseñas inicialmente, se descartó porque la regla de negocio exige expresamente que soporte pueda consultar la contraseña desde la base de datos.
