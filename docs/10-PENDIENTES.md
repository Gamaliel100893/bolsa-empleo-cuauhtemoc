# 10 — Pendientes y Mejoras

## Propósito
Registro centralizado de funcionalidades pendientes de implementar, mejoras técnicas identificadas, deuda técnica y decisiones aplazadas. Sirve como backlog técnico del proyecto.

---

## Secciones pendientes por completar

### 1. Funcionalidades pendientes de implementar
- Pendiente: listar features identificados como no implementados aún
- Ejemplo: ¿notificaciones por email? ¿búsqueda avanzada de vacantes? ¿paginación?
- Fuente: revisar TODOs en el código y conversaciones con el equipo

### 2. Mejoras de seguridad
- [ ] Implementar rate limiting en endpoints de auth (`express-rate-limit`)
- [ ] Agregar Helmet.js para headers de seguridad HTTP
- [ ] Validación de tipo de archivo en subida (verificar magic bytes, no solo extensión)
- [ ] Auditoría completa de permisos RBAC endpoint por endpoint
- [ ] Refresh token flow (actualmente solo access token)
- [ ] HTTPS obligatorio en producción (nginx + certbot)

### 3. Mejoras de backend
- [ ] Implementar validación de body con Zod o Joi en todos los endpoints
- [ ] Estandarizar formato de respuesta de error en todos los controllers
- [ ] Agregar logging estructurado (Winston o Pino)
- [ ] Implementar paginación en todos los endpoints de listado
- [ ] Verificar uso real de Redis (actualmente configurado pero ¿en uso?)
- [ ] Implementar refresh token endpoint

### 4. Mejoras de base de datos
- [ ] Revisar y documentar índices en tablas con más carga (JobVacancy, JobApplication)
- [ ] Considerar soft-delete en lugar de eliminación física
- [ ] Estrategia de backup automatizado

### 5. Mejoras de frontend
- [ ] Implementar paginación en tablas (CandidatesTable, CompaniesTable, JobsTable)
- [ ] Manejo de token expirado: refresh automático o logout forzado
- [ ] Loading states consistentes en todas las páginas
- [ ] Manejo de errores de red (sin conexión, timeout)
- [ ] Validación de formularios en cliente antes de enviar

### 6. Testing (estado: sin tests)
- [ ] Unit tests para servicios críticos: `auth.service`, `report.service`, `job.service`
- [ ] Integration tests contra DB de test
- [ ] E2E tests con Playwright para journeys críticos
- [ ] Colección de Postman/Insomnia para pruebas manuales de API

### 7. DevOps y operaciones
- [ ] CI/CD: configurar GitHub Actions (build, test, deploy)
- [ ] Monitoreo: implementar health checks automatizados
- [ ] Alertas: configurar notificación ante caída de servicios
- [ ] Log aggregation: centralizar logs de los 4 contenedores
- [ ] Automatizar backups de PostgreSQL

### 8. Deuda técnica identificada
- Sin framework de validación de request body
- Sin tests automatizados
- Sin logging estructurado
- Sin rate limiting
- Redis configurado pero posiblemente no utilizado
- `report.service.ts` (19.5 KB) probablemente candidato a refactor

### 9. Decisiones técnicas aplazadas
- ¿Migrar a NestJS en el futuro? (estructura ya es similar)
- ¿Implementar WebSockets para notificaciones en tiempo real?
- ¿CDN para archivos subidos en `/uploads`?
- ¿Separar el servicio de archivos del API principal?

### 10. Documentos relacionados
- Ver [07-SEGURIDAD.md](./07-SEGURIDAD.md)
- Ver [06-INFRAESTRUCTURA.md](./06-INFRAESTRUCTURA.md)
- Ver [11-BITACORA.md](./11-BITACORA.md)
