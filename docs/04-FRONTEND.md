# 04 — Frontend (Web)

## Propósito
Documenta la capa de presentación del sistema: Next.js 16 con App Router, estructura de páginas por rol, componentes reutilizables, cliente HTTP, tipos TypeScript y patrones de UI.

---

## Secciones pendientes por completar

### 1. Visión general del frontend
- Framework: Next.js 16.2.6 con App Router
- Librería UI: React 19.2.4
- Estilos: Tailwind CSS v4
- Iconos: Lucide React
- Notificaciones: Sonner (toast)
- Gráficas: Recharts
- Puerto: 3000

### 2. Estructura de páginas (App Router)
```
app/
├── page.tsx                          — Landing / Portal público
├── layout.tsx                        — Layout raíz
├── auth/
│   ├── login/
│   ├── register-candidate/
│   └── register-company/
├── portal/                           — Área del candidato autenticado
│   ├── jobs/
│   ├── my-applications/
│   └── profile/
├── company/                          — Dashboard de empresa
│   ├── dashboard/
│   ├── profile/
│   ├── jobs/
│   ├── applications/
│   └── candidates/
└── admin/                            — Panel de administración
    ├── jobs/
    ├── candidates/
    ├── companies/
    ├── applications/
    ├── users/
    ├── reports/
    ├── settings/
    └── change-password/
```

### 3. Protección de rutas por rol
- `AuthGuard.tsx` — cómo funciona, qué verifica, redirecciones
- Tabla: página → rol requerido → redirección si no autorizado

### 4. Componentes reutilizables (25+)
- `layout/`: AdminLayout, Header, Sidebar
- `jobs/`: JobForm, JobsTable, JobDetailModal, JobRejectDialog
- `companies/`: CompaniesTable, CompanyDetailModal, CompanyRejectDialog, CompanyDocumentUpload
- `candidates/`: CandidatesTable, CandidateDetailModal
- `applications/`: ApplicationsTable, ApplicationDetailModal
- `dashboard/`: KpiCard, JobsChart, MetricsFilters, ReportActions
- `users/`: ResetPasswordDialog
- `portal/`: PublicJobsList, PublicJobDetailModal
- `ui/`: ConfirmDialog
- `auth/`: AuthGuard

### 5. Cliente HTTP (`lib/api.ts`)
- 50+ métodos organizados por módulo
- Gestión del Bearer token
- Manejo de headers Content-Type
- Tratamiento de errores HTTP

### 6. Manejo de archivos (`lib/files.ts`)
- Upload de documentos al backend
- Preview de archivos
- Validación de tipos en cliente

### 7. Tipos TypeScript (`types/`)
- `candidate.ts` — tipos del perfil candidato
- `company.ts` — tipos del perfil empresa
- `job.ts` — tipos de vacante
- `application.ts` — tipos de postulación
- `metrics.ts` — tipos del dashboard
- `report.ts` — tipos de reportes

### 8. Layouts de navegación
- `AdminLayout.tsx` — estructura de panel admin con sidebar
- `Header.tsx` — barra superior con datos del usuario
- `Sidebar.tsx` — navegación lateral con ítems por rol

### 9. Dashboard y métricas
- `KpiCard.tsx` — tarjeta de KPI individual
- `JobsChart.tsx` — gráfica Recharts de vacantes
- `MetricsFilters.tsx` — filtros de fecha y categoría
- `ReportActions.tsx` — botones de descarga PDF/Excel

### 10. Portal público
- `PublicJobsList.tsx` — lista de vacantes sin autenticación
- `PublicJobDetailModal.tsx` — detalle de vacante pública
- CTA para registro de candidato

### 11. Estilos y convenciones
- Tailwind CSS v4: clases utilitarias, responsive design
- Convención de naming en componentes
- Sistema de colores del proyecto

### 12. Scripts disponibles
- `npm run dev` — servidor de desarrollo Next.js
- `npm run build` — build de producción
- `npm run start` — servidor de producción
- `npm run lint` — ESLint

### 13. Documentos relacionados
- Ver [05-API.md](./05-API.md)
- Ver [07-SEGURIDAD.md](./07-SEGURIDAD.md)
- Ver [08-MODULOS.md](./08-MODULOS.md)
