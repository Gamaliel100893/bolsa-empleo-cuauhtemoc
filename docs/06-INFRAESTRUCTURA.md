# 06 — Infraestructura y DevOps

## Propósito
Documenta la infraestructura del sistema: configuración Docker, servicios, redes, volúmenes, variables de entorno, guía de despliegue y checklist de producción.

---

## Secciones pendientes por completar

### 1. Topología de contenedores
- 4 servicios Docker en red `bolsa_network`
- `bolsa_postgres` — PostgreSQL 15
- `bolsa_redis` — Redis 7
- `bolsa_api` — Express API (puerto 4000)
- `bolsa_web` — Next.js Web (puerto 3000)

### 2. docker-compose.yml
- Ubicación: `infra/docker/docker-compose.yml`
- Análisis de cada servicio: imagen, puertos, volúmenes, depends_on
- Exposición de puertos: `127.0.0.1:4000` y `127.0.0.1:3000` (solo localhost)
- Volúmenes persistentes: `./volumes/postgres`, `./volumes/redis`

### 3. Dockerfile — API
- Ubicación: `apps/api/Dockerfile`
- Base: `node:22-alpine`
- Working directory: `/app`
- Puerto interno: 4000
- Comando: `npm run dev` (hot reload en desarrollo)

### 4. Dockerfile — Web
- Ubicación: `apps/web/Dockerfile`
- Base: `node:22-alpine`
- Working directory: `/app`
- Puerto interno: 3000
- Build: `npm run build` → `npm run start`

### 5. Variables de entorno (todas las variables)
- `NODE_ENV` — entorno de ejecución
- `APP_NAME` — nombre del sistema
- `API_PORT` / `API_URL` — configuración del backend
- `WEB_PORT` / `WEB_URL` / `NEXT_PUBLIC_API_URL` / `NEXT_PUBLIC_FILES_URL` — configuración del frontend
- `POSTGRES_DB` / `POSTGRES_USER` / `POSTGRES_PASSWORD` / `DATABASE_URL` — base de datos
- `REDIS_HOST` / `REDIS_PORT` / `REDIS_URL` — caché
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` / `JWT_ACCESS_EXPIRES_IN` / `JWT_REFRESH_EXPIRES_IN` — autenticación
- Archivos: `.env`, `.env.example`

### 6. Redis en el sistema
- Está configurado en `docker-compose.yml`
- Uso actual: pendiente de verificar si está siendo consumido
- Casos de uso previstos: caché de sesiones, rate limiting, jobs queue

### 7. Networking Docker
- Red interna `bolsa_network` tipo bridge
- Comunicación inter-contenedor por nombre de servicio
- Solo puertos 3000 y 4000 expuestos al host (localhost)

### 8. Guía de despliegue en servidor Linux
- Prerrequisitos: Docker, Docker Compose, Git
- Clonar repositorio
- Configurar `.env` desde `.env.example`
- Ejecutar `docker compose up -d`
- Ejecutar migraciones Prisma
- Verificar health check

### 9. Checklist de producción
- [ ] Cambiar JWT secrets (no usar valores por defecto)
- [ ] Configurar SSL/TLS (nginx reverse proxy)
- [ ] Firewall: solo exponer puertos 80 y 443
- [ ] Configurar backups automáticos de PostgreSQL
- [ ] Configurar monitoreo y alertas
- [ ] Revisar variables `NODE_ENV=production`
- [ ] Deshabilitar endpoint `/database/seed`
- [ ] Configurar log rotation

### 10. Estrategia de backups
- `pg_dump` del contenedor `bolsa_postgres`
- Frecuencia recomendada
- Almacenamiento externo
- Procedimiento de restore

### 11. Escalabilidad futura
- Load balancer para múltiples instancias del API
- Replicación read-only de PostgreSQL
- Redis Cluster
- CDN para archivos subidos en `/uploads`

### 12. Scripts de automatización
- Ubicación: `scripts/`
- Contenido pendiente de documentar

### 13. Documentos relacionados
- Ver [00-PROYECTO.md](./00-PROYECTO.md)
- Ver [02-BASE_DATOS.md](./02-BASE_DATOS.md)
- Ver [07-SEGURIDAD.md](./07-SEGURIDAD.md)
