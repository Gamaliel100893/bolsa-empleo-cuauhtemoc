# 08 — Módulos del Sistema

## Propósito
Documenta cada módulo funcional del sistema de forma independiente: qué hace, qué entidades involucra, qué flujos de negocio implementa, qué endpoints expone y qué componentes de frontend lo conforman.

---

## Secciones pendientes por completar

### 1. Módulo Auth
- Funciones: login, registro de candidato, registro de empresa
- Entidades: `User`, `CandidateProfile`, `CompanyProfile`
- Flujo: formulario → validación → hash password → crear User + Perfil → retornar JWT
- Backend: `auth.routes.ts`, `auth.controller.ts`, `auth.service.ts`
- Frontend: `app/auth/login/`, `app/auth/register-candidate/`, `app/auth/register-company/`

### 2. Módulo Candidatos
- Funciones: gestión de perfil, subida de documentos (CV), visualización por admin/staff
- Entidades: `CandidateProfile`, `CandidateDocument`
- Campos clave: nombre completo, RFC, CURP, nivel educativo, experiencia, discapacidad
- Backend: `candidate.routes.ts`, `candidate.controller.ts`, `candidate.service.ts`
- Frontend: `app/portal/profile/`, `components/candidates/`

### 3. Módulo Empresas
- Funciones: registro de empresa, gestión de perfil, subida de documentos, revisión por staff/admin
- Entidades: `CompanyProfile`, `CompanyDocument`, `CompanyDocumentAudit`, `CompanyStatusAudit`
- Flujo de aprobación: PENDING → (APPROVED | REJECTED) → SUSPENDED
- Campos clave: razón social, RFC, sector, reclutador, horarios de entrevista
- Backend: `company.routes.ts`, `company.controller.ts`, `company.service.ts`
- Frontend: `app/company/`, `components/companies/`

### 4. Módulo Vacantes
- Funciones: crear, editar, enviar a revisión, publicar, cerrar, rechazar vacantes
- Entidades: `JobVacancy`, `JobStatusAudit`
- Flujo de publicación: DRAFT → PENDING_REVIEW → PUBLISHED → CLOSED
- Flujo de rechazo: PENDING_REVIEW → REJECTED
- Campos clave: título, descripción, salario, horario, ubicación, requisitos, contacto RRHH
- Vacantes con criterios de inclusión: `acceptsOlderAdults`, `acceptsDisability`
- Backend: `job.routes.ts`, `job.controller.ts`, `job.service.ts`
- Frontend: `app/company/jobs/`, `app/admin/jobs/`, `app/portal/jobs/`, `components/jobs/`

### 5. Módulo Postulaciones
- Funciones: candidato se postula a vacante, empresa actualiza estado de postulación
- Entidades: `JobApplication`
- Restricción: un candidato solo puede postularse una vez a la misma vacante
- Flujo de estado: SENT → REVIEWED → CONTACTED → (HIRED | REJECTED | CANCELLED)
- Backend: `application.routes.ts`, `application.controller.ts`, `application.service.ts`
- Frontend: `app/portal/my-applications/`, `app/company/applications/`, `components/applications/`

### 6. Módulo Usuarios (Administración)
- Funciones: CRUD de usuarios del sistema, activar/desactivar, reset de contraseña
- Solo accesible para ADMIN
- Entidades: `User`
- Backend: `user.routes.ts`, `user.controller.ts`, `user.service.ts`
- Frontend: `app/admin/users/`, `components/users/`

### 7. Módulo Me (Perfil Propio)
- Funciones: ver y editar datos propios del usuario autenticado
- Responde diferente según rol (incluye perfil de candidato o empresa)
- Backend: `me.routes.ts`, `me.controller.ts`, `me.service.ts`
- Frontend: `app/portal/profile/`, `app/company/profile/`

### 8. Módulo Métricas
- Funciones: KPIs del dashboard administrativo
- Datos: totales de candidatos, empresas, vacantes, postulaciones; distribuciones; series temporales
- Filtros: rango de fechas, sector, municipio
- Backend: `metrics.routes.ts`, `metrics.controller.ts`, `metrics.service.ts`
- Frontend: `app/admin/` (dashboard implícito), `components/dashboard/`

### 9. Módulo Reportes
- Funciones: generación de reportes descargables en PDF y Excel
- Tipos de reporte: candidatos, empresas, vacantes, postulaciones
- Backend: `report.routes.ts`, `report.controller.ts`, `report.service.ts` (19.5 KB)
- Librerías: PDFKit (PDF), ExcelJS (Excel)
- Frontend: `app/admin/reports/`, `components/dashboard/ReportActions.tsx`

### 10. Módulo Portal Público
- Funciones: visualización de vacantes publicadas sin autenticación
- Acceso: cualquier visitante sin login
- Entidades: `JobVacancy` (solo PUBLISHED)
- Frontend: `app/page.tsx`, `components/portal/PublicJobsList.tsx`, `components/portal/PublicJobDetailModal.tsx`
- CTA: botón de registro para candidato

### 11. Módulo Health & Database
- `GET /api/v1/health` — verificación de estado del sistema
- `POST /api/v1/database/seed` — carga de datos iniciales (solo desarrollo/admin)
- Backend: `health.routes.ts`, `health.controller.ts`, `health.service.ts`
- Backend: `database.routes.ts`, `database.controller.ts`, `database.service.ts`

### 12. Documentos relacionados
- Ver [02-BASE_DATOS.md](./02-BASE_DATOS.md)
- Ver [03-BACKEND.md](./03-BACKEND.md)
- Ver [04-FRONTEND.md](./04-FRONTEND.md)
- Ver [05-API.md](./05-API.md)
