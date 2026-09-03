# 07 — Seguridad

## Propósito
Documenta el modelo de seguridad del sistema: autenticación JWT, autorización por roles (RBAC), protección de datos personales, seguridad en subida de archivos, CORS y análisis de vulnerabilidades OWASP.

---

## Secciones pendientes por completar

### 1. Modelo de seguridad general
- Autenticación: JWT Bearer stateless
- Autorización: RBAC (Role-Based Access Control)
- Hashing de contraseñas: bcryptjs
- Sin estado de sesión en servidor

### 2. Autenticación JWT
- Librería: `jsonwebtoken` v9.0.3
- Tipo: Bearer token en header `Authorization`
- Claims del token: `sub` (userId), `email`, `role`
- Access token: expira en 15 minutos (`JWT_ACCESS_EXPIRES_IN`)
- Refresh token: expira en 7 días (`JWT_REFRESH_EXPIRES_IN`)
- Flujo completo: login → token → request con Bearer → validación middleware

### 3. Middleware de autenticación (`auth.middleware.ts`)
- `authenticateToken()`:
  - Extrae Bearer del header Authorization
  - Verifica firma con JWT_ACCESS_SECRET
  - Adjunta payload al objeto `req.user`
  - Rechaza con 401 si token inválido o expirado
- `authorizeRoles(...roles)`:
  - Verifica que `req.user.role` esté en los roles permitidos
  - Rechaza con 403 si el rol no tiene acceso

### 4. Roles y permisos (RBAC)
- Tabla completa: endpoint × rol → permitido/denegado
- ADMIN: acceso total al sistema
- STAFF: moderación de empresas y vacantes, sin gestión de usuarios
- COMPANY: solo sus propios recursos (perfil, vacantes, postulaciones recibidas)
- CANDIDATE: solo sus propios recursos (perfil, documentos, postulaciones enviadas)

### 5. Seguridad de contraseñas
- Hashing: bcryptjs con salt rounds configurables
- Flag `mustChangePassword`: fuerza cambio en primer login
- Reset por admin: el staff/admin puede resetear contraseñas
- Sin almacenamiento de contraseña en texto plano

### 6. Datos personales sensibles
- Campos sensibles: RFC, CURP, fecha de nacimiento, discapacidad, género
- Consideraciones LFPDPPP (Ley Federal de Protección de Datos Personales)
- Quién puede ver datos de candidatos: ADMIN, STAFF, COMPANY (solo postulantes)
- Candidatos no ven datos de otros candidatos

### 7. Seguridad en subida de archivos
- Librería: Multer 2.1.1
- Tipos de archivo permitidos: pendiente de documentar validaciones
- Tamaño máximo: pendiente de documentar
- Path de almacenamiento: `/uploads` fuera del código fuente
- Servicio estático: Express sirve `/uploads` directamente

### 8. Configuración CORS
- Librería: `cors` v2.8.6
- Orígenes permitidos: pendiente de documentar (`server.ts`)
- Métodos HTTP permitidos
- Headers aceptados

### 9. Análisis OWASP Top 10
- A01 Broken Access Control — estado: RBAC implementado, pendiente auditoría completa
- A02 Cryptographic Failures — estado: JWT + bcrypt, pendiente HTTPS en producción
- A03 Injection — estado: Prisma ORM previene SQL injection
- A04 Insecure Design — estado: pendiente revisión de flujos
- A05 Security Misconfiguration — estado: secrets en .env, pendiente producción
- A06 Vulnerable Components — estado: pendiente auditoría de dependencias
- A07 Auth Failures — estado: JWT implementado, sin rate limiting aún
- A08 Data Integrity Failures — estado: pendiente revisión
- A09 Logging & Monitoring — estado: pendiente implementación
- A10 Server-Side Request Forgery — estado: no aplica actualmente

### 10. Gestión de secretos
- JWT secrets: en `.env`, NO deben commitearse
- Contraseña de PostgreSQL: en `.env`
- Valores por defecto inseguros en `.env.example` — deben cambiarse antes de producción
- `.gitignore` debe incluir `.env`

### 11. Seguridad en producción
- HTTPS obligatorio (nginx reverse proxy con certificado SSL)
- Secrets rotados respecto a desarrollo
- Headers de seguridad HTTP (Helmet pendiente de implementar)
- Rate limiting (pendiente)

### 12. Documentos relacionados
- Ver [03-BACKEND.md](./03-BACKEND.md)
- Ver [05-API.md](./05-API.md)
- Ver [06-INFRAESTRUCTURA.md](./06-INFRAESTRUCTURA.md)
- Ver [10-PENDIENTES.md](./10-PENDIENTES.md)
