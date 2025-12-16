/**
 * Modelo de Reserva
 * 
 * Define la estructura de datos para las reservas de salas de biblioteca.
 * Incluye validación de formato de hora, restricción de domingos y referencias al usuario.
 */

const mongoose = require('mongoose');

const reservaSchema = new mongoose.Schema({
    // Referencia al usuario que hace la reserva
    usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'El usuario es obligatorio']
    },

    // Nombre de la sala a reservar
    sala: {
        type: String,
        required: [true, 'La sala es obligatoria'],
        trim: true,
        enum: {
            values: ['Sala A', 'Sala B', 'Sala C', 'Sala D', 'Sala de Conferencias'],
            message: 'Sala no válida. Opciones: Sala A, Sala B, Sala C, Sala D, Sala de Conferencias'
        }
    },

    // Fecha de la reserva
    fecha: {
        type: Date,
        required: [true, 'La fecha es obligatoria'],
        validate: {
            validator: function (value) {
                // No permitir fechas pasadas
                const hoy = new Date();
                hoy.setHours(0, 0, 0, 0);
                return value >= hoy;
            },
            message: 'No se pueden hacer reservas en fechas pasadas'
        }
    },

    // Hora de inicio (formato 12 horas: "03:30 PM")
    horaInicio: {
        type: String,
        required: [true, 'La hora de inicio es obligatoria'],
        validate: {
            validator: function (value) {
                // Validar formato 12 horas con AM/PM
                const regex12h = /^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM|am|pm)$/;
                return regex12h.test(value);
            },
            message: 'Formato de hora inválido. Use formato 12 horas (ej: "03:30 PM")'
        }
    },

    // Hora de fin (formato 12 horas: "05:00 PM")
    horaFin: {
        type: String,
        required: [true, 'La hora de fin es obligatoria'],
        validate: {
            validator: function (value) {
                // Validar formato 12 horas con AM/PM
                const regex12h = /^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM|am|pm)$/;
                return regex12h.test(value);
            },
            message: 'Formato de hora inválido. Use formato 12 horas (ej: "05:00 PM")'
        }
    },

    // Propósito de la reserva
    proposito: {
        type: String,
        required: [true, 'El propósito es obligatorio'],
        trim: true,
        minlength: [5, 'El propósito debe tener al menos 5 caracteres'],
        maxlength: [200, 'El propósito no puede exceder 200 caracteres']
    },

    // Estado de la reserva
    estado: {
        type: String,
        enum: ['activa', 'cancelada', 'completada'],
        default: 'activa'
    },

    // Notas adicionales
    notas: {
        type: String,
        trim: true,
        maxlength: [500, 'Las notas no pueden exceder 500 caracteres']
    }
}, {
    timestamps: true
});

// La validación de domingo se hace en la ruta, no aquí para evitar problemas de zona horaria

// Índice compuesto para evitar reservas duplicadas
reservaSchema.index({ sala: 1, fecha: 1, horaInicio: 1 }, { unique: true });

// Método estático para buscar reservas por usuario
reservaSchema.statics.buscarPorUsuario = function (usuarioId) {
    return this.find({ usuario: usuarioId })
        .populate('usuario', 'nombre email')
        .sort({ fecha: 1, horaInicio: 1 });
};

// Método estático para verificar disponibilidad
reservaSchema.statics.verificarDisponibilidad = async function (sala, fecha, horaInicio, horaFin) {
    const reservaExistente = await this.findOne({
        sala,
        fecha,
        estado: 'activa',
        $or: [
            { horaInicio: horaInicio },
            { horaFin: horaFin }
        ]
    });

    return !reservaExistente;
};

const Reserva = mongoose.model('Reserva', reservaSchema);

module.exports = Reserva;
