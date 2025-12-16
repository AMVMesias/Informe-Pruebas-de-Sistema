/**
 * Servidor principal de la API de Gestión de Reservas de Biblioteca
 * 
 * Este servidor implementa una API RESTful para gestionar reservas de salas
 * de biblioteca con autenticación JWT.
 * 
 * Endpoints principales:
 * - POST /api/auth/register - Registro de usuarios
 * - POST /api/auth/login - Inicio de sesión
 * - GET /api/reservas - Obtener reservas del usuario
 * - POST /api/reservas - Crear nueva reserva
 * - DELETE /api/reservas/:id - Cancelar reserva
 */

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Cargar variables de entorno
dotenv.config();

// Importar rutas
const authRoutes = require('./routes/auth');
const reservasRoutes = require('./routes/reservas');

// Crear aplicación Express
const app = express();

// Middlewares globales
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware de logging para desarrollo
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Rutas del API
app.use('/api/auth', authRoutes);
app.use('/api/reservas', reservasRoutes);

// Ruta de estado/health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'API de Biblioteca funcionando correctamente',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// Ruta raíz
app.get('/', (req, res) => {
    res.json({
        message: 'Bienvenido a la API de Gestión de Reservas de Biblioteca',
        endpoints: {
            auth: {
                register: 'POST /api/auth/register',
                login: 'POST /api/auth/login'
            },
            reservas: {
                obtener: 'GET /api/reservas',
                crear: 'POST /api/reservas',
                cancelar: 'DELETE /api/reservas/:id'
            },
            health: 'GET /api/health'
        }
    });
});

// Middleware de manejo de errores 404
app.use((req, res, next) => {
    res.status(404).json({
        error: true,
        message: 'Endpoint no encontrado',
        path: req.url
    });
});

// Middleware de manejo de errores global
app.use((err, req, res, next) => {
    console.error('Error:', err.message);
    res.status(err.status || 500).json({
        error: true,
        message: err.message || 'Error interno del servidor'
    });
});

// Conexión a MongoDB y arranque del servidor
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/biblioteca_reservas';

mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log('✅ Conectado a MongoDB');
        app.listen(PORT, () => {
            console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
            console.log('📚 API de Gestión de Reservas de Biblioteca lista');
        });
    })
    .catch((err) => {
        console.error('❌ Error conectando a MongoDB:', err.message);
        process.exit(1);
    });

// Exportar app para pruebas
module.exports = app;
