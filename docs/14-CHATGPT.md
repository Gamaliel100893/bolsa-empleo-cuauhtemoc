# 14 — Reglas para ChatGPT

## Propósito
Instrucciones específicas para ChatGPT (OpenAI) cuando trabaja en este proyecto mediante el plugin de código o mediante conversación directa. Complementa las reglas generales de `12-AI_RULES.md`.

---

## Secciones pendientes por completar

### 1. Contexto de uso de ChatGPT en este proyecto
- Casos de uso: consultas de diseño, revisión de código, generación de documentación, brainstorming
- Limitación: ChatGPT no tiene acceso directo al sistema de archivos (a diferencia de Claude Code)
- Flujo de trabajo: el desarrollador copia/pega código y aplica los cambios manualmente

### 2. Reglas heredadas
- Leer y seguir todas las reglas de [12-AI_RULES.md](./12-AI_RULES.md) primero

### 3. Cómo compartir contexto con ChatGPT

#### Al iniciar una nueva conversación
Pegar el siguiente bloque de contexto al inicio:
```
Estoy trabajando en el sistema "Bolsa de Empleo — Alcaldía Cuauhtémoc".
Stack: Node.js 22 + Express 5 + TypeScript 6 | Next.js 16 + React 19 + Tailwind 4
Base de datos: PostgreSQL 15 con Prisma ORM 7
Arquitectura: Routes → Controllers → Services → Prisma
Auth: JWT Bearer con roles ADMIN, STAFF, COMPANY, CANDIDATE
Infra: Docker (4 contenedores: postgres, redis, api, web)
```

#### Archivos de referencia para pegar
- Schema completo: `apps/api/prisma/schema.prisma`
- Archivo relevante al módulo en cuestión
- El documento de `docs/` correspondiente al área de trabajo

### 4. Comportamiento esperado de ChatGPT en este proyecto

#### Cuando genere código
- Respetar el patrón Routes → Controllers → Services → Prisma
- No mezclar lógica de negocio en controllers
- No usar `any` en TypeScript
- Seguir la misma estructura de manejo de errores del proyecto

#### Cuando sugiera cambios de base de datos
- Siempre indicar que se requiere `npx prisma migrate dev`
- Proporcionar el bloque de schema Prisma modificado
- Advertir si el cambio es destructivo (eliminar campos, cambiar tipos)

#### Cuando sugiera cambios de infraestructura
- No sugerir cambios en `docker-compose.yml` sin contexto completo
- Recordar que los puertos están bindeados a `127.0.0.1` (solo localhost)

### 5. Restricciones específicas para ChatGPT
- No sugerir cambiar el stack tecnológico sin discusión
- No proponer NestJS como reemplazo (decisión ya tomada)
- No proponer ORMs alternativos a Prisma
- No proponer frameworks de frontend alternativos a Next.js

### 6. Prompt base recomendado para tareas técnicas
```
Contexto: Sistema de bolsa de empleo gubernamental.
Stack: Express 5 + TypeScript 6 + Prisma 7 + PostgreSQL 15.
Patrón: Routes → Controllers → Services → Prisma.
Auth: JWT Bearer con RBAC (ADMIN, STAFF, COMPANY, CANDIDATE).

Task: [describir el task aquí]

Restricciones:
- No cambiar el patrón arquitectónico
- Mantener TypeScript strict
- No agregar dependencias nuevas sin justificar
- El código debe ir en el archivo: [ruta exacta del archivo]
```

### 7. Casos de uso ideales para ChatGPT en este proyecto
- Explicar conceptos del dominio (RFC, CURP, legislación laboral mexicana)
- Revisar lógica de negocio de un servicio específico
- Generar queries Prisma complejas
- Diseñar el flujo de un nuevo módulo antes de implementarlo
- Revisar el modelo de seguridad
- Generar documentación a partir de código pegado

### 8. Documentos relacionados
- Ver [12-AI_RULES.md](./12-AI_RULES.md) — reglas generales para todos los AIs
- Ver [13-CLAUDE.md](./13-CLAUDE.md) — reglas para Claude Code
- Ver [01-ARQUITECTURA.md](./01-ARQUITECTURA.md) — arquitectura del sistema
