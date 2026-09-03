# 01 — Arquitectura del Sistema

## Propósito
Describe la arquitectura técnica completa del sistema: estructura de capas, patrón arquitectónico, comunicación entre componentes, diagrama de contenedores y decisiones de diseño relevantes.

---

## Secciones pendientes por completar

### 1. Vista de alto nivel
- Estructura del monorepo: `apps/api` + `apps/web` + `packages/shared`
- Separación de responsabilidades entre backend y frontend
- Comunicación HTTP REST entre web y api

### 2. Diagrama C4 — Nivel 1 (Contexto)
- Sistema ↔ Actores (Candidato, Empresa, Staff, Admin)
- Sistemas externos (correo, almacenamiento, futuras integraciones)

### 3. Diagrama C4 — Nivel 2 (Contenedores)
- Web (Next.js :3000) → API (Express :4000) → PostgreSQL :5432 + Redis :6379

### 4. Diagrama C4 — Nivel 3 (Componentes del API)
- Routes → Controllers → Services → Prisma Client → PostgreSQL
- Middleware de autenticación y autorización

### 5. Patrón de capas del backend
- Capa de rutas: definición de endpoints y aplicación de middleware
- Capa de controladores: validación de entrada, orquestación
- Capa de servicios: lógica de negocio
- Capa de datos: Prisma ORM

### 6. Flujo de datos (request lifecycle)
- HTTP Request → CORS → Auth Middleware → Controller → Service → Prisma → DB → Response

### 7. Estructura de carpetas del monorepo
- Árbol completo con descripción de cada directorio

### 8. Architecture Decision Records (ADRs)
- ADR-001: Express vs NestJS
- ADR-002: Prisma como ORM
- ADR-003: Next.js App Router vs Pages Router
- ADR-004: JWT stateless vs sesiones
- ADR-005: Monorepo sin Nx/Turborepo

### 9. Documentos relacionados
- Ver [03-BACKEND.md](./03-BACKEND.md)
- Ver [04-FRONTEND.md](./04-FRONTEND.md)
- Ver [06-INFRAESTRUCTURA.md](./06-INFRAESTRUCTURA.md)
