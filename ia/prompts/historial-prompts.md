# Prompts Relevantes Utilizados

1. **Autenticación con secreto dinámico y transporte por método HTTP:**

   > "Necesito un Guard propio con @nestjs/jwt donde el JWT_SECRET viaje desde el front en cada petición (header X-Jwt-Secret) firmado con HS256, y donde el token viaje en Authorization: Bearer en GET y en body.token en el resto de peticiones."

2. **Resolución de errores técnicos:**
   - Error de referencia circular en entidades TypeORM (`Cannot access 'SubCategory' before initialization`).
   - Error de inyección de dependencias (`UnknownDependenciesException` en `CategoriesService` / `EntityMetadataNotFoundError`).
   - Error de columnas inconsistentes en `csv-parse` en la línea 116 (`Cereal Maíz Azucarado 500g, Pack 2`).

3. **Frontend Next.js y separación de componentes:**
   > "Crea el frontend en Next.js cumpliendo login con localStorage, listado, detalle, creación/edición con auditoría UTC ISO 8601 y permisos por rol, separando componentes para evitar 'use client' en page.tsx."
