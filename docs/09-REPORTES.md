# 09 — Reportes y Analytics

## Propósito
Documenta el sistema de generación de reportes y métricas: tipos de reportes disponibles, formatos de exportación (PDF y Excel), KPIs del dashboard, filtros aplicables y estructura de los documentos generados.

---

## Secciones pendientes por completar

### 1. Visión general del sistema de reportes
- Motor principal: `apps/api/src/services/report.service.ts` (19.5 KB)
- Formatos de salida: PDF (PDFKit) y Excel (ExcelJS)
- Acceso: solo ADMIN y STAFF
- Endpoint base: `GET /api/v1/reports`

### 2. Tipos de reportes disponibles
- Reporte de candidatos registrados
- Reporte de empresas (por estado, sector, municipio)
- Reporte de vacantes (publicadas, cerradas, rechazadas)
- Reporte de postulaciones (por estado, empresa, candidato)
- Pendiente: verificar lista completa en `report.service.ts`

### 3. Filtros de reportes
- Rango de fechas (desde / hasta)
- Estado (CompanyStatus, JobStatus, ApplicationStatus)
- Sector empresarial
- Municipio / ubicación
- Formato de salida: `pdf` o `excel`

### 4. Reporte en PDF (PDFKit 0.18.0)
- Estructura del documento: encabezado institucional, filtros aplicados, tabla de datos, totales
- Logo / imagen institucional: `apps/api/src/assets/images/`
- Campos incluidos por tipo de reporte
- Fuente tipográfica y estilos del PDF

### 5. Reporte en Excel (ExcelJS 4.4.0)
- Hojas del archivo por tipo de reporte
- Columnas y encabezados
- Formato de celdas (fechas, moneda, texto)
- Filtros automáticos de Excel

### 6. Dashboard de Métricas
- Motor: `apps/api/src/services/metrics.service.ts` (2.2 KB)
- Endpoint: `GET /api/v1/metrics`
- KPIs calculados:
  - Total de candidatos registrados
  - Total de empresas aprobadas / pendientes
  - Total de vacantes publicadas / cerradas
  - Total de postulaciones por estado
  - Pendiente: verificar KPIs exactos en `metrics.service.ts`

### 7. Componentes de visualización en frontend
- `KpiCard.tsx` — tarjeta de un KPI: label, valor, variación
- `JobsChart.tsx` — gráfica Recharts (tipo pendiente de verificar: barra, línea, área)
- `MetricsFilters.tsx` — controles de filtro de fecha y categoría
- `ReportActions.tsx` — botones para descarga de reportes PDF/Excel

### 8. Flujo completo de generación de reporte
1. Usuario selecciona filtros en `app/admin/reports/`
2. Frontend llama a `GET /api/v1/reports/:tipo?formato=pdf&desde=...&hasta=...`
3. `report.controller.ts` delega a `report.service.ts`
4. Servicio consulta datos con Prisma con filtros aplicados
5. Servicio genera stream PDF o buffer Excel
6. Controller retorna el archivo con Content-Type adecuado
7. Frontend dispara descarga del archivo

### 9. Campos de candidato para reportes
- Campos agregados en migración `20260609194006`
- Pendiente: documentar qué campos específicos se incluyeron

### 10. Consideraciones de performance
- Reportes con grandes volúmenes de datos
- Timeout de requests para reportes pesados
- Posible implementación futura: generación asíncrona con Redis Queue

### 11. Documentos relacionados
- Ver [02-BASE_DATOS.md](./02-BASE_DATOS.md)
- Ver [03-BACKEND.md](./03-BACKEND.md)
- Ver [05-API.md](./05-API.md)
- Ver [08-MODULOS.md](./08-MODULOS.md)
