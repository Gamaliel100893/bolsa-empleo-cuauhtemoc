# 05 — Referencia de API

## Propósito
Referencia completa de todos los endpoints REST del sistema: métodos HTTP, paths, parámetros, cuerpos de request, respuestas, códigos de error y roles requeridos por cada operación.

---

## Secciones pendientes por completar

### 1. Configuración general de la API
- Base URL: `http://localhost:4000/api/v1`
- Autenticación: Bearer JWT en header `Authorization`
- Formato de request/response: JSON
- Formato de respuesta de error estándar

### 2. Módulo Auth (`/api/v1/auth`)
- `POST /auth/login` — credenciales → JWT token
- `POST /auth/register-candidate` — registro de candidato + perfil
- `POST /auth/register-company` — registro de empresa + perfil

### 3. Módulo Me (`/api/v1/me`)
- `GET /me` — perfil completo del usuario autenticado
- `PUT /me` — actualizar datos propios
- `PUT /me/password` — cambiar contraseña propia

### 4. Módulo Users (`/api/v1/users`) — ADMIN
- `GET /users` — listar todos los usuarios
- `POST /users` — crear usuario
- `GET /users/:id` — obtener usuario por ID
- `PUT /users/:id` — actualizar usuario
- `PUT /users/:id/status` — activar/desactivar usuario
- `POST /users/:id/reset-password` — resetear contraseña

### 5. Módulo Companies (`/api/v1/companies`)
- `GET /companies` — listar empresas (ADMIN/STAFF)
- `GET /companies/:id` — detalle de empresa
- `PUT /companies/:id` — actualizar perfil (COMPANY propia)
- `PUT /companies/:id/status` — cambiar estado (ADMIN/STAFF)
- `POST /companies/:id/documents` — subir documento
- `DELETE /companies/:id/documents/:docId` — eliminar documento
- `GET /companies/:id/applications` — postulaciones recibidas

### 6. Módulo Jobs (`/api/v1/jobs`)
- `GET /jobs` — listar vacantes con filtros
- `POST /jobs` — crear vacante (COMPANY/ADMIN)
- `GET /jobs/:id` — detalle de vacante
- `PUT /jobs/:id` — editar vacante
- `PUT /jobs/:id/submit` — enviar a revisión
- `PUT /jobs/:id/publish` — publicar (ADMIN/STAFF)
- `PUT /jobs/:id/reject` — rechazar (ADMIN/STAFF)
- `PUT /jobs/:id/close` — cerrar vacante
- `PUT /jobs/:id/reopen` — reabrir vacante

### 7. Módulo Candidates (`/api/v1/candidates`)
- `GET /candidates` — listar candidatos (ADMIN/STAFF)
- `GET /candidates/:id` — detalle de candidato
- `PUT /candidates/:id` — actualizar perfil (CANDIDATE propia)
- `POST /candidates/:id/documents` — subir documento/CV
- `DELETE /candidates/:id/documents/:docId` — eliminar documento

### 8. Módulo Applications (`/api/v1/applications`)
- `GET /applications` — listar postulaciones
- `POST /applications` — crear postulación (CANDIDATE)
- `GET /applications/:id` — detalle de postulación
- `PUT /applications/:id/status` — actualizar estado (COMPANY/ADMIN)
- `DELETE /applications/:id` — cancelar postulación (CANDIDATE)

### 9. Módulo Metrics (`/api/v1/metrics`)
- `GET /metrics` — KPIs del dashboard con filtros de fecha
- Respuesta: totales, distribuciones, series temporales

### 10. Módulo Reports (`/api/v1/reports`)
- `GET /reports/candidates` — reporte de candidatos (PDF/Excel)
- `GET /reports/companies` — reporte de empresas (PDF/Excel)
- `GET /reports/jobs` — reporte de vacantes (PDF/Excel)
- `GET /reports/applications` — reporte de postulaciones (PDF/Excel)
- Parámetros de filtro: fechas, estado, formato (pdf/excel)

### 11. Módulo Health (`/api/v1/health`)
- `GET /health` — estado del sistema
- Respuesta: status, uptime, versión, estado de DB

### 12. Módulo Database (`/api/v1/database`)
- `POST /database/seed` — inicializar datos semilla (ADMIN)

### 13. Colección Postman / Insomnia
- Pendiente: exportar colección completa con ejemplos de request/response

### 14. Documentos relacionados
- Ver [03-BACKEND.md](./03-BACKEND.md)
- Ver [07-SEGURIDAD.md](./07-SEGURIDAD.md)
- Ver [08-MODULOS.md](./08-MODULOS.md)
