# 13 — Reglas para Claude Code

## Propósito
Instrucciones específicas para Claude Code (CLI de Anthropic) cuando trabaja en este proyecto. Complementa las reglas generales de `12-AI_RULES.md` con comportamientos particulares para la forma de trabajar de Claude.

---

## Secciones pendientes por completar

### 1. Contexto de uso de Claude en este proyecto
- Herramienta: Claude Code (CLI) con modelo claude-sonnet-4-6 o superior
- Casos de uso principales: documentación, refactor puntual, nuevos módulos, debugging
- Flujo de trabajo: el desarrollador aprueba cada cambio antes de que se aplique

### 2. Reglas heredadas
- Leer y seguir todas las reglas de [12-AI_RULES.md](./12-AI_RULES.md) primero

### 3. Comportamiento esperado de Claude en este proyecto

#### Al iniciar una sesión
- Verificar qué archivos de `docs/` existen para entender el contexto actual
- No asumir contexto de sesiones anteriores sin leer la documentación
- Si hay ambigüedad, preguntar antes de actuar

#### Al modificar código
- Mostrar un resumen del cambio propuesto antes de ejecutarlo
- Reportar exactamente: archivos creados, modificados, eliminados
- No modificar archivos fuera del scope del task
- Si detecta un bug colateral al trabajar, reportarlo pero no corregirlo sin solicitud

#### Al crear archivos nuevos
- Solo crear archivos dentro del directorio solicitado
- No crear archivos de documentación adicionales salvo que se pida
- No crear archivos `.test.ts` ni `.spec.ts` a menos que se solicite explícitamente

### 4. Restricciones específicas para Claude en este proyecto
- NO usar `git commit` ni `git push` sin aprobación explícita
- NO ejecutar `npx prisma migrate` bajo ninguna circunstancia
- NO ejecutar `docker compose down` ni `docker compose up` sin solicitud
- NO modificar `apps/web/AGENTS.md` (documento de advertencia del equipo)
- NO instalar paquetes con `npm install` sin aprobación

### 5. Cómo debe responder Claude
- Respuestas concisas en español (el proyecto y el equipo son hispanohablantes)
- Código en inglés (nombres de variables, funciones, comentarios técnicos)
- Al terminar un task: reportar qué archivos se tocaron y qué NO se tocó
- Si detecta deuda técnica: registrarla en `10-PENDIENTES.md` si el desarrollador lo solicita

### 6. Módulos de mayor riesgo (máxima precaución)
- `apps/api/prisma/schema.prisma` — cualquier cambio requiere migración
- `apps/api/src/middlewares/auth.middleware.ts` — afecta toda la seguridad
- `apps/api/src/config/` — configuración crítica
- `infra/docker/docker-compose.yml` — infraestructura
- `.env` — secretos

### 7. Tareas frecuentes y cómo abordarlas

#### Agregar un nuevo campo al modelo
1. Preguntar si el desarrollador quiere hacer la migración
2. Modificar `schema.prisma` si se aprueba
3. Indicar el comando `npx prisma migrate dev --name descripcion`
4. NO ejecutar la migración automáticamente

#### Agregar un nuevo endpoint
1. Crear/modificar en este orden: service → controller → route
2. Verificar que el middleware de auth se aplique correctamente
3. Actualizar `docs/05-API.md` si el desarrollador lo solicita

#### Agregar una nueva página en frontend
1. Crear en `apps/web/app/` siguiendo el patrón App Router
2. Envolver en `AuthGuard` si requiere autenticación
3. Agregar los tipos necesarios en `apps/web/types/`

### 8. Documentos relacionados
- Ver [12-AI_RULES.md](./12-AI_RULES.md) — reglas generales para todos los AIs
- Ver [14-CHATGPT.md](./14-CHATGPT.md) — reglas para ChatGPT
- Ver [01-ARQUITECTURA.md](./01-ARQUITECTURA.md) — arquitectura del sistema
