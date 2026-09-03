# 11 — Bitácora del Proyecto

## Propósito
Registro cronológico de decisiones técnicas importantes, cambios de arquitectura, incidentes, resoluciones y hitos del proyecto. Sirve como memoria histórica del equipo de desarrollo.

---

## Secciones pendientes por completar

### Formato de cada entrada
```
## [FECHA] — Título del evento

**Tipo:** Decisión / Cambio / Incidente / Hito / Refactor
**Responsable:** Nombre o rol
**Contexto:** Por qué surgió esta situación
**Decisión/Acción:** Qué se hizo
**Resultado:** Qué cambió
**Referencias:** Archivos, PRs, issues relacionados
```

---

### Entradas pendientes de registrar

#### Migraciones de base de datos (reconstruir historial)
- `20260517013419` — Schema inicial: contexto y decisiones de diseño
- `20260520065023` — ¿Por qué se agregó auditoría de documentos?
- `20260520224217` — ¿Por qué se agregó auditoría de status de empresa?
- `20260520235521` — ¿Por qué se agregó auditoría de status de vacante?
- `20260522072022` — ¿Qué campos extra se agregaron a vacantes y por qué?
- `20260528050059` — ¿Por qué se necesitaron notas de revisión en empresa?
- `20260529071627` — ¿Por qué se agregó teléfono de contacto a vacante?
- `20260529074652` — ¿Por qué se necesitaron notas de revisión en vacante?
- `20260531001802` — ¿Por qué se agregó `mustChangePassword`?
- `20260609194006` — ¿Qué campos de reporte se agregaron al candidato?

#### Hitos del proyecto
- Fecha de inicio del proyecto
- Primera versión funcional
- Primer despliegue en servidor
- Otros hitos significativos

#### Decisiones técnicas tomadas
- Elección de Express sobre NestJS
- Elección de Prisma como ORM
- Elección de Next.js App Router
- Diseño del sistema de auditoría

---

### Registro activo

<!-- Las nuevas entradas se agregan aquí en orden cronológico inverso (más reciente primero) -->

## [2026-06-26] — Inicio de documentación técnica Enterprise

**Tipo:** Hito
**Contexto:** El proyecto tenía código funcional pero sin documentación técnica formal.
**Acción:** Se crea la estructura base de documentación Enterprise en `docs/`.
**Archivos creados:**
- `docs/00-PROYECTO.md` a `docs/14-CHATGPT.md` (15 archivos)

---
