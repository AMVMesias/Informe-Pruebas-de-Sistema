/**
 * Rutas de Autenticación
 * 
 * Maneja el registro de usuarios y el inicio de sesión.
 * Genera tokens JWT para autenticación.
 */

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

/**
 * POST /api/auth/register
 * Registra un nuevo usuario en el sistema
 * 
 * Body: { nombre, email, password }
 * Response: { message, token, usuario }
 */
router.post('/register', [
    // Validaciones
    body('nombre')
        .trim()
        .notEmpty().withMessage('El nombre es obligatorio')
        .isLength({ min: 2 }).withMessage('El nombre debe tener al menos 2 caracteres'),
    body('email')
        .trim()
        .notEmpty().withMessage('El email es obligatorio')
        .isEmail().withMessage('Ingrese un email válido')
        .normalizeEmail(),
    body('password')
        .notEmpty().withMessage('La contraseña es obligatoria')
        .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres')
], async (req, res) => {
    try {
        // Verificar errores de validación
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                error: true,
                message: 'Errores de validación',
                errores: errors.array()
            });
        }

        const { nombre, email, password } = req.body;

        // Verificar si el email ya existe
        const usuarioExistente = await User.findOne({ email });
        if (usuarioExistente) {
            return res.status(400).json({
                error: true,
                message: 'El email ya está registrado'
            });
        }

        // Crear nuevo usuario
        const nuevoUsuario = new User({
            nombre,
            email,
            password
        });

        await nuevoUsuario.save();

        // Generar token JWT
        const token = jwt.sign(
            { id: nuevoUsuario._id },
            process.env.JWT_SECRET || 'biblioteca_reservas_secret_key_2024',
            { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
        );

        res.status(201).json({
            error: false,
            message: 'Usuario registrado exitosamente',
            token,
            usuario: {
                id: nuevoUsuario._id,
                nombre: nuevoUsuario.nombre,
                email: nuevoUsuario.email,
                rol: nuevoUsuario.rol
            }
        });

    } catch (error) {
        console.error('Error en registro:', error.message);
        res.status(500).json({
            error: true,
            message: 'Error al registrar usuario',
            detalle: error.message
        });
    }
});

/**
 * POST /api/auth/login
 * Inicia sesión y devuelve un token JWT
 * 
 * Body: { email, password }
 * Response: { message, token, usuario }
 */
router.post('/login', [
    body('email')
        .trim()
        .notEmpty().withMessage('El email es obligatorio')
        .isEmail().withMessage('Ingrese un email válido')
        .normalizeEmail(),
    body('password')
        .notEmpty().withMessage('La contraseña es obligatoria')
], async (req, res) => {
    try {
        // Verificar errores de validación
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                error: true,
                message: 'Errores de validación',
                errores: errors.array()
            });
        }

        const { email, password } = req.body;

        // Buscar usuario por email
        const usuario = await User.findOne({ email });
        if (!usuario) {
            return res.status(401).json({
                error: true,
                message: 'Credenciales inválidas'
            });
        }

        // Verificar que el usuario esté activo
        if (!usuario.activo) {
            return res.status(401).json({
                error: true,
                message: 'Cuenta desactivada. Contacte al administrador'
            });
        }

        // Verificar contraseña
        const passwordValido = await usuario.compararPassword(password);
        if (!passwordValido) {
            return res.status(401).json({
                error: true,
                message: 'Credenciales inválidas'
            });
        }

        // Generar token JWT
        const token = jwt.sign(
            { id: usuario._id },
            process.env.JWT_SECRET || 'biblioteca_reservas_secret_key_2024',
            { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
        );

        res.json({
            error: false,
            message: 'Inicio de sesión exitoso',
            token,
            usuario: {
                id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error('Error en login:', error.message);
        res.status(500).json({
            error: true,
            message: 'Error al iniciar sesión',
            detalle: error.message
        });
    }
});

module.exports = router;
