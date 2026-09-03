# 12 — Reglas Generales para Asistentes de IA

## Propósito
Define las reglas, restricciones y contexto que aplican a CUALQUIER asistente de IA (Claude, ChatGPT, Copilot, Gemini, etc.) cuando trabaja en este proyecto. Es el documento base que los demás documentos AI-específicos heredan.

---

## Secciones pendientes por completar

### 1. Contexto del proyecto
- Nombre: Bolsa de Empleo — Alcaldía Cuauhtémoc
- Tipo: Sistema gubernamental de empleo público
- Stack: Node.js + Express + Next.js + Prisma + PostgreSQL + Docker
- Estado: En producción / desarrollo activo

### 2. Reglas absolutas (nunca hacer)
- NO modificar el schema de Prisma sin aprobación explícita
- NO ejecutar migraciones de base de datos
- NO modificar archivos `.env` o `.env.example`
- NO instalar dependencias sin aprobación
- NO modificar `docker-compose.yml` ni Dockerfiles sin aprobación
- NO hacer push a ramas protegidas
- NO eliminar archivos sin confirmación explícita
- NO refactorizar código que no sea parte del task solicitado
- NO agregar comentarios innecesarios al código
- NO crear archivos de documentación adicionales sin solicitarlo

### 3. Reglas de calidad de código
- Mantener TypeScript strict mode
- Seguir el patrón: Routes → Controllers → Services → Prisma
- No mezclar lógica de negocio en controllers (va en services)
- No mezclar queries SQL directas con Prisma (usar solo Prisma)
- Mantener el patrón de respuesta HTTP ya establecido
- No introducir nuevas dependencias sin justificación clara

### 4. Consideraciones de seguridad
- Nunca loguear tokens JWT, contraseñas ni datos sensibles (RFC, CURP)
- Toda ruta protegida debe pasar por `authenticateToken()` y `authorizeRoles()`
- Validar siempre que el usuario solo acceda a sus propios recursos
- Documentar si un endpoint es público o requiere autenticación

### 5. Convenciones de respuesta de IA
- Antes de hacer cambios: describir exactamente qué se va a modificar
- Reportar exactamente qué archivos se crearon, modificaron o eliminaron
- Si hay ambigüedad en el task, preguntar antes de implementar
- No asumir funcionalidades que no fueron solicitadas

### 6. Orden de lectura de documentos antes de trabajar
1. Este archivo (`12-AI_RULES.md`)
2. El documento específico del AI (`13-CLAUDE.md` o `14-CHATGPT.md`)
3. El documento relevante al módulo a modificar (`08-MODULOS.md`)
4. El documento de pendientes para no duplicar trabajo (`10-PENDIENTES.md`)

### 7. Checklist antes de hacer cualquier cambio
- [ ] ¿Entiendo el contexto completo del task?
- [ ] ¿El cambio está dentro del scope solicitado?
- [ ] ¿Voy a modificar algo que NO me pidieron?
- [ ] ¿El cambio respeta el patrón arquitectónico del proyecto?
- [ ] ¿Hay alguna migración de DB involucrada? (Si sí, alertar al desarrollador)
- [ ] ¿El cambio introduce nuevas dependencias? (Si sí, justificar)

### 8. Documentos relacionados
- Ver [13-CLAUDE.md](./13-CLAUDE.md) — reglas específicas para Claude Code
- Ver [14-CHATGPT.md](./14-CHATGPT.md) — reglas específicas para ChatGPT
- Ver [10-PENDIENTES.md](./10-PENDIENTES.md) — backlog técnico
