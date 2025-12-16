# API de Gestión de Reservas de Biblioteca

## Práctica 4 - Pruebas de Sistema
**Departamento de Ciencias de la Computación - ESPE**

---

## Descripción

API RESTful para gestión de reservas de salas de biblioteca con:
- Autenticación JWT
- Validación de formato 12 horas (AM/PM)
- Restricción de reservas en domingos

---

## Requisitos

- Node.js 18+
- MongoDB 6+
- JMeter (para pruebas de estrés)
- OWASP ZAP (para pruebas de seguridad)
- Postman (para pruebas manuales)

---

## Instalación

```bash
# Clonar e instalar
cd backend
npm install

# Iniciar MongoDB
mongod

# Iniciar servidor
npm start
# API disponible en http://localhost:3000
```

---

## Endpoints

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| POST | /api/auth/register | Registro | No |
| POST | /api/auth/login | Login | No |
| GET | /api/reservas | Obtener reservas | JWT |
| POST | /api/reservas | Crear reserva | JWT |
| DELETE | /api/reservas/:id | Cancelar | JWT |
| GET | /api/health | Estado del API | No |

---

## Pruebas

### Postman
Importar: `postman/API_Biblioteca.postman_collection.json`

### JMeter
Abrir: `jmeter/stress_test.jmx`

### OWASP ZAP
Ver guía: `docs/OWASP_ZAP_Guide.md`

---

## Estructura del Proyecto

```
Informe-Pruebas-de-Sistema/
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── models/
│   ├── routes/
│   └── middleware/
├── postman/
│   └── API_Biblioteca.postman_collection.json
├── jmeter/
│   └── stress_test.jmx
└── docs/
    └── OWASP_ZAP_Guide.md
```

---

## Cambios de Regresión Implementados

1. ✅ **Formato 12 horas**: Solo acepta "hh:mm AM/PM"
2. ✅ **Sin domingos**: Reservas rechazadas con error 400

---

## Autor

Estudiante ESPE - Pruebas de Software 2024