/**
 * Rutas de Reservas
 * 
 * Maneja las operaciones CRUD de reservas de salas de biblioteca.
 * Todas las rutas requieren autenticación JWT.
 */

const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Reserva = require('../models/Reserva');
const { verificarToken } = require('../middleware/auth');

/**
 * Validador personalizado para formato de hora 12h
 */
const validarFormato12h = (value) => {
    const regex12h = /^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM|am|pm)$/;
    if (!regex12h.test(value)) {
        throw new Error('Formato de hora inválido. Use formato 12 horas (ej: "03:30 PM")');
    }
    return true;
};

/**
 * Validador para rechazar formato 24h
 */
const rechazarFormato24h = (value) => {
    const regex24h = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (regex24h.test(value)) {
        throw new Error('Formato de 24 horas no permitido. Use formato 12 horas con AM/PM (ej: "03:30 PM")');
    }
    return true;
};

/**
 * GET /api/reservas
 * Obtiene todas las reservas del usuario autenticado
 */
router.get('/', verificarToken, async (req, res) => {
    try {
        const reservas = await Reserva.find({
            usuario: req.usuario._id,
            estado: { $ne: 'cancelada' }
        })
            .populate('usuario', 'nombre email')
            .sort({ fecha: 1, horaInicio: 1 });

        res.json({
            error: false,
            cantidad: reservas.length,
            reservas
        });

    } catch (error) {
        console.error('Error al obtener reservas:', error.message);
        res.status(500).json({
            error: true,
            message: 'Error al obtener reservas',
            detalle: error.message
        });
    }
});

/**
 * GET /api/reservas/todas
 * Obtiene todas las reservas activas (para ver disponibilidad)
 */
router.get('/todas', verificarToken, async (req, res) => {
    try {
        const reservas = await Reserva.find({ estado: 'activa' })
            .populate('usuario', 'nombre email')
            .sort({ fecha: 1, horaInicio: 1 });

        res.json({
            error: false,
            cantidad: reservas.length,
            reservas
        });

    } catch (error) {
        console.error('Error al obtener reservas:', error.message);
        res.status(500).json({
            error: true,
            message: 'Error al obtener reservas',
            detalle: error.message
        });
    }
});

/**
 * POST /api/reservas
 * Crea una nueva reserva
 * 
 * Body: { sala, fecha, horaInicio, horaFin, proposito, notas? }
 */
router.post('/', verificarToken, [
    body('sala')
        .trim()
        .notEmpty().withMessage('La sala es obligatoria')
        .isIn(['Sala A', 'Sala B', 'Sala C', 'Sala D', 'Sala de Conferencias'])
        .withMessage('Sala no válida'),
    body('fecha')
        .notEmpty().withMessage('La fecha es obligatoria')
        .isISO8601().withMessage('Formato de fecha inválido (use YYYY-MM-DD)'),
    body('horaInicio')
        .trim()
        .notEmpty().withMessage('La hora de inicio es obligatoria')
        .custom(rechazarFormato24h)
        .custom(validarFormato12h),
    body('horaFin')
        .trim()
        .notEmpty().withMessage('La hora de fin es obligatoria')
        .custom(rechazarFormato24h)
        .custom(validarFormato12h),
    body('proposito')
        .trim()
        .notEmpty().withMessage('El propósito es obligatorio')
        .isLength({ min: 5 }).withMessage('El propósito debe tener al menos 5 caracteres')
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

        const { sala, fecha, horaInicio, horaFin, proposito, notas } = req.body;

        // Verificar que no sea domingo - parseando la fecha correctamente
        // Usamos los componentes de la fecha para evitar problemas de zona horaria
        const [year, month, day] = fecha.split('-').map(Number);
        const fechaLocal = new Date(year, month - 1, day); // month es 0-indexed
        const diaSemana = fechaLocal.getDay(); // 0 = domingo

        if (diaSemana === 0) {
            return res.status(400).json({
                error: true,
                message: 'No se permiten reservas los domingos'
            });
        }

        // Crear fecha para guardar en BD
        const fechaReserva = new Date(fecha + 'T12:00:00');

        // Verificar disponibilidad
        const reservaExistente = await Reserva.findOne({
            sala,
            fecha: fechaReserva,
            horaInicio,
            estado: 'activa'
        });

        if (reservaExistente) {
            return res.status(400).json({
                error: true,
                message: 'La sala ya está reservada en ese horario'
            });
        }

        // Crear nueva reserva
        const nuevaReserva = new Reserva({
            usuario: req.usuario._id,
            sala,
            fecha: fechaReserva,
            horaInicio,
            horaFin,
            proposito,
            notas
        });

        await nuevaReserva.save();

        // Poblar datos del usuario para la respuesta
        await nuevaReserva.populate('usuario', 'nombre email');

        res.status(201).json({
            error: false,
            message: 'Reserva creada exitosamente',
            reserva: nuevaReserva
        });

    } catch (error) {
        console.error('Error al crear reserva:', error.message);

        // Manejar error de duplicado
        if (error.code === 11000) {
            return res.status(400).json({
                error: true,
                message: 'Ya existe una reserva para esa sala, fecha y hora'
            });
        }

        res.status(500).json({
            error: true,
            message: 'Error al crear reserva',
            detalle: error.message
        });
    }
});

/**
 * GET /api/reservas/:id
 * Obtiene una reserva específica
 */
router.get('/:id', verificarToken, async (req, res) => {
    try {
        const reserva = await Reserva.findById(req.params.id)
            .populate('usuario', 'nombre email');

        if (!reserva) {
            return res.status(404).json({
                error: true,
                message: 'Reserva no encontrada'
            });
        }

        res.json({
            error: false,
            reserva
        });

    } catch (error) {
        console.error('Error al obtener reserva:', error.message);
        res.status(500).json({
            error: true,
            message: 'Error al obtener reserva',
            detalle: error.message
        });
    }
});

/**
 * DELETE /api/reservas/:id
 * Cancela una reserva (solo el propietario puede cancelar)
 */
router.delete('/:id', verificarToken, async (req, res) => {
    try {
        const reserva = await Reserva.findById(req.params.id);

        if (!reserva) {
            return res.status(404).json({
                error: true,
                message: 'Reserva no encontrada'
            });
        }

        // Verificar que el usuario sea el propietario de la reserva
        if (reserva.usuario.toString() !== req.usuario._id.toString()) {
            return res.status(403).json({
                error: true,
                message: 'No tienes permiso para cancelar esta reserva'
            });
        }

        // Verificar que la reserva no esté ya cancelada
        if (reserva.estado === 'cancelada') {
            return res.status(400).json({
                error: true,
                message: 'La reserva ya está cancelada'
            });
        }

        // Cambiar estado a cancelada
        reserva.estado = 'cancelada';
        await reserva.save();

        res.json({
            error: false,
            message: 'Reserva cancelada exitosamente',
            reserva
        });

    } catch (error) {
        console.error('Error al cancelar reserva:', error.message);
        res.status(500).json({
            error: true,
            message: 'Error al cancelar reserva',
            detalle: error.message
        });
    }
});

module.exports = router;
