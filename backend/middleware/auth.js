/**
 * Middleware de Autenticación JWT
 * 
 * Verifica que las solicitudes contengan un token JWT válido.
 * Extrae el usuario del token y lo adjunta al request.
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware que verifica el token JWT en el header Authorization
 * Formato esperado: "Bearer <token>"
 */
const verificarToken = async (req, res, next) => {
    try {
        // Obtener el header de autorización
        const authHeader = req.header('Authorization');

        // Verificar que exista el header
        if (!authHeader) {
            return res.status(401).json({
                error: true,
                message: 'Acceso denegado. No se proporcionó token de autenticación'
            });
        }

        // Verificar formato Bearer
        if (!authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                error: true,
                message: 'Formato de token inválido. Use: Bearer <token>'
            });
        }

        // Extraer el token
        const token = authHeader.substring(7); // Remover "Bearer "

        // Verificar que el token no esté vacío
        if (!token) {
            return res.status(401).json({
                error: true,
                message: 'Token de autenticación vacío'
            });
        }

        // Verificar y decodificar el token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'biblioteca_reservas_secret_key_2024');

        // Buscar el usuario en la base de datos
        const usuario = await User.findById(decoded.id).select('-password');

        if (!usuario) {
            return res.status(401).json({
                error: true,
                message: 'Usuario no encontrado. Token inválido'
            });
        }

        // Verificar que el usuario esté activo
        if (!usuario.activo) {
            return res.status(401).json({
                error: true,
                message: 'Cuenta de usuario desactivada'
            });
        }

        // Adjuntar usuario al request para uso en las rutas
        req.usuario = usuario;

        next();
    } catch (error) {
        // Manejar errores específicos de JWT
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                error: true,
                message: 'Token inválido'
            });
        }

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                error: true,
                message: 'Token expirado. Inicie sesión nuevamente'
            });
        }

        console.error('Error en autenticación:', error.message);
        return res.status(500).json({
            error: true,
            message: 'Error en la autenticación'
        });
    }
};

/**
 * Middleware opcional para verificar rol de administrador
 */
const verificarAdmin = (req, res, next) => {
    if (req.usuario.rol !== 'admin') {
        return res.status(403).json({
            error: true,
            message: 'Acceso denegado. Se requieren permisos de administrador'
        });
    }
    next();
};

module.exports = {
    verificarToken,
    verificarAdmin
};
