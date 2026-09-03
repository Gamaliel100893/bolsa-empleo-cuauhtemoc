# 03 — Backend (API)

## Propósito
Documenta la capa de servidor del sistema: Express 5 con TypeScript, estructura de controladores, servicios, rutas, middleware, configuración y patrones de implementación.

---

## Secciones pendientes por completar

### 1. Visión general del backend
- Runtime: Node.js 22 + TypeScript 6
- Framework: Express 5.2.1
- Puerto: 4000
- Punto de entrada: `apps/api/src/server.ts`

### 2. Estructura de directorios
```
apps/api/src/
├── controllers/   (13 archivos)
├── services/      (11 archivos)
├── routes/        (12 archivos)
├── middlewares/
├── config/
└── assets/
```

### 3. Rutas (12 módulos de rutas)
- `auth.routes.ts` — login, registro candidato, registro empresa
- `user.routes.ts` — CRUD de usuarios (solo ADMIN)
- `company.routes.ts` — perfil, estado, documentos de empresa
- `job.routes.ts` — CRUD de vacantes, publicar, cerrar, rechazar
- `candidate.routes.ts` — perfil, documentos, CV
- `application.routes.ts` — postulaciones, actualización de status
- `me.routes.ts` — perfil del usuario autenticado
- `metrics.routes.ts` — datos para dashboard
- `report.routes.ts` — generación de reportes PDF y Excel
- `health.routes.ts` — health check
- `database.routes.ts` — seed de datos iniciales
- `index.ts` — agregador de rutas bajo `/api/v1`

### 4. Controladores (13 archivos)
- Responsabilidad de cada controller
- Qué valida, qué delega al servicio
- Convención de respuesta HTTP (status codes usados)

### 5. Servicios (11 archivos)
- `auth.service.ts` — login, hashing de contraseña, generación JWT
- `user.service.ts` — gestión de usuarios por admin
- `company.service.ts` — operaciones de empresa (6.9 KB)
- `job.service.ts` — gestión de vacantes (9.2 KB)
- `candidate.service.ts` — gestión de candidatos (4.4 KB)
- `application.service.ts` — postulaciones (6.2 KB)
- `report.service.ts` — motor de reportes (19.5 KB)
- `metrics.service.ts` — cómputo de KPIs (2.2 KB)
- `me.service.ts` — datos del usuario actual
- `health.service.ts` — verificación de salud del sistema
- `database.service.ts` — seed y utilidades de base de datos

### 6. Middleware
- `auth.middleware.ts`:
  - `authenticateToken()` — valida Bearer JWT del header Authorization
  - `authorizeRoles(...roles)` — verifica que el rol del usuario esté permitido

### 7. Configuración (`config/`)
- `env.ts` — carga y validación de variables de entorno
- `database.ts` — configuración de conexión a PostgreSQL
- `prisma.ts` — instancia singleton del PrismaClient
- `upload.ts` — configuración de Multer para subida de archivos

### 8. Upload de archivos
- Librería: Multer 2.1.1
- Tipos de documento aceptados: CV, Fiscal, Carta Presentación, Otro
- Path de almacenamiento: `/uploads`
- Servido estáticamente en `/uploads`

### 9. Generación de documentos
- PDF: PDFKit 0.18.0 — qué reportes genera, estructura del PDF
- Excel: ExcelJS 4.4.0 — qué reportes genera, estructura de hojas

### 10. Manejo de errores
- Patrón try/catch en controllers
- Códigos HTTP utilizados: 200, 201, 400, 401, 403, 404, 409, 500
- Estructura estándar de respuesta de error

### 11. Scripts disponibles
- `npm run dev` — desarrollo con ts-node-dev (hot reload)
- `npm run build` — compilación TypeScript a `dist/`
- `npm run start` — ejecución desde `dist/server.js`

### 12. Documentos relacionados
- Ver [02-BASE_DATOS.md](./02-BASE_DATOS.md)
- Ver [05-API.md](./05-API.md)
- Ver [07-SEGURIDAD.md](./07-SEGURIDAD.md)
- Ver [08-MODULOS.md](./08-MODULOS.md)
