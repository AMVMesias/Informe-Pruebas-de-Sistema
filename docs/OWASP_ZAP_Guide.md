# Guía de Pruebas de Seguridad con OWASP ZAP

## Práctica 4 - Pruebas de Sistema
### API de Gestión de Reservas de Biblioteca

---

## 1. Instalación de OWASP ZAP

1. Descargar desde: https://www.zaproxy.org/download/
2. Instalar en Windows siguiendo el asistente
3. Ejecutar OWASP ZAP como administrador

---

## 2. Configuración del Proxy

### En OWASP ZAP:
1. Ir a **Tools > Options > Local Proxies**
2. Configurar:
   - **Address**: localhost
   - **Port**: 8080

### En Postman:
1. Ir a **Settings** (ícono de engranaje)
2. Sección **Proxy**
3. Habilitar **Use custom proxy configuration**
4. Configurar:
   - **Proxy Server**: localhost
   - **Proxy Port**: 8080
5. Deshabilitar **SSL certificate verification** (para pruebas locales)

---

## 3. Captura de Tráfico

1. Con ZAP corriendo, ejecutar las peticiones en Postman
2. ZAP capturará automáticamente todo el tráfico HTTP
3. Verificar en el panel **Sites** que aparezca `localhost:3000`

---

## 4. Pruebas de Seguridad

### 4.1 Spider (Araña)
Explora automáticamente el API para encontrar endpoints.

1. Clic derecho en el sitio `localhost:3000`
2. Seleccionar **Attack > Spider**
3. Configurar profundidad máxima: 5
4. Ejecutar y revisar resultados

### 4.2 Escaneo Pasivo
ZAP analiza automáticamente las respuestas capturadas.

- Revisar panel **Alerts** para vulnerabilidades detectadas
- Clasificación por severidad: Alto, Medio, Bajo, Informativo

### 4.3 Escaneo Activo
Prueba activamente el API buscando vulnerabilidades.

1. Clic derecho en el sitio
2. **Attack > Active Scan**
3. Configurar política de escaneo:
   - SQL Injection
   - XSS
   - Path Traversal
   - Command Injection
4. Ejecutar (puede tomar varios minutos)

### 4.4 Fuzzer
Envía datos malformados para probar la robustez.

1. Seleccionar una petición en el historial
2. Clic derecho > **Attack > Fuzz**
3. Seleccionar parámetros a fuzzear (ej: email, password)
4. Agregar payloads de prueba:
   - SQL Injection payloads
   - XSS payloads
5. Ejecutar y analizar respuestas anómalas

---

## 5. Vulnerabilidades Comunes a Buscar

| Vulnerabilidad | Descripción | Endpoint Objetivo |
|----------------|-------------|-------------------|
| SQL Injection | Inyección de SQL | /api/auth/login |
| XSS | Cross-Site Scripting | /api/reservas (proposito, notas) |
| Broken Auth | Autenticación débil | /api/auth/* |
| IDOR | Acceso a recursos ajenos | DELETE /api/reservas/:id |
| Info Disclosure | Exposición de datos | Todos los endpoints |

---

## 6. Exportar Reporte

1. **Report > Generate Report**
2. Seleccionar formato: HTML, PDF, XML
3. Incluir:
   - Alertas encontradas
   - Detalle de requests/responses
   - Recomendaciones de remediación

---

## 7. Endpoints a Probar

```
POST   /api/auth/register   - Registro de usuario
POST   /api/auth/login      - Login
GET    /api/reservas        - Obtener reservas (requiere token)
POST   /api/reservas        - Crear reserva (requiere token)
DELETE /api/reservas/:id    - Cancelar reserva (requiere token)
GET    /api/health          - Estado del API
```

---

## Notas Importantes

- **NO** ejecutar escaneos activos en sistemas de producción sin autorización
- El escaneo activo puede generar muchas peticiones y afectar el rendimiento
- Los resultados deben ser validados manualmente (pueden haber falsos positivos)
