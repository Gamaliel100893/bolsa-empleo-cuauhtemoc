# 02 — Base de Datos

## Propósito
Documenta el modelo de datos completo del sistema: esquema Prisma, entidades, relaciones, enums, flujos de estado, tablas de auditoría e historial de migraciones.

---

## Secciones pendientes por completar

### 1. Motor de base de datos
- PostgreSQL 15 en Docker
- Prisma ORM v7.8.0 con adaptador `@prisma/adapter-pg`
- Ubicación del schema: `apps/api/prisma/schema.prisma`

### 2. Diagrama Entidad-Relación (ERD)
- 11 tablas y todas sus relaciones
- Cardinalidades (1:1, 1:N, N:M)
- Claves primarias, foráneas e índices únicos

### 3. Modelos Prisma (11 tablas)
- `User` — usuarios del sistema con roles
- `CandidateProfile` — perfil del candidato (datos personales, CURP, RFC, etc.)
- `CandidateDocument` — documentos del candidato (CV, otros)
- `CompanyProfile` — perfil de empresa (datos fiscales, contacto, dirección)
- `CompanyDocument` — documentos de empresa (fiscal, carta presentación)
- `CompanyDocumentAudit` — auditoría de cambios en documentos de empresa
- `CompanyStatusAudit` — auditoría de cambios de estado de empresa
- `JobVacancy` — vacantes publicadas por empresas
- `JobApplication` — postulaciones de candidatos a vacantes
- `JobStatusAudit` — auditoría de cambios de estado de vacantes
- `PublicContent` — contenido editable del portal público

### 4. Enums del sistema
- `UserRole`: ADMIN, STAFF, COMPANY, CANDIDATE
- `CompanyStatus`: PENDING, APPROVED, REJECTED, SUSPENDED
- `JobStatus`: DRAFT, PENDING_REVIEW, PUBLISHED, CLOSED, REJECTED
- `ApplicationStatus`: SENT, REVIEWED, CONTACTED, HIRED, REJECTED, CANCELLED
- `DocumentType`: CV, FISCAL_CERTIFICATE, COMPANY_PRESENTATION_LETTER, OTHER

### 5. Flujos de estado (State Machines)
- Ciclo de vida de `CompanyStatus`: transiciones válidas e inválidas
- Ciclo de vida de `JobStatus`: quién puede cambiar cada estado
- Ciclo de vida de `ApplicationStatus`: acciones del candidato vs empresa

### 6. Tablas de auditoría
- `CompanyDocumentAudit`: qué acción, qué documento, qué usuario, cuándo
- `CompanyStatusAudit`: estado anterior, estado nuevo, quién lo cambió
- `JobStatusAudit`: estado anterior, estado nuevo, quién lo cambió

### 7. Historial de migraciones (10 migraciones)
- `20260517013419` — Schema inicial
- `20260520065023` — Auditoría de documentos de empresa
- `20260520224217` — Auditoría de status de empresa
- `20260520235521` — Auditoría de status de vacante
- `20260522072022` — Campos extra en vacantes
- `20260528050059` — Notas de revisión en empresa
- `20260529071627` — Teléfono de contacto en vacante
- `20260529074652` — Notas de revisión en vacante
- `20260531001802` — Campo mustChangePassword
- `20260609194006` — Campos de reporte para candidato

### 8. Reglas de integridad
- Restricción única: un candidato solo puede postularse una vez a la misma vacante
- Relación 1:1 entre User y CandidateProfile / CompanyProfile
- Cascade deletes y comportamiento en nulos

### 9. Consideraciones de performance
- Índices existentes
- Consultas frecuentes identificadas
- Recomendaciones de índices adicionales

### 10. Documentos relacionados
- Ver [03-BACKEND.md](./03-BACKEND.md)
- Ver [06-INFRAESTRUCTURA.md](./06-INFRAESTRUCTURA.md)
