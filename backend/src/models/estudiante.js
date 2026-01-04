const mongoose = require('mongoose');

const estudianteSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: [true, 'El nombre es requerido'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'El email es requerido'],
        unique: true,
        trim: true,
        lowercase: true
    },
    edad: {
        type: Number,
        required: [true, 'La edad es requerida'],
        min: [15, 'La edad mínima es 15 años'],
        max: [80, 'La edad máxima es 80 años']
    },
    carrera: {
        type: String,
        required: [true, 'La carrera es requerida'],
        trim: true
    },
    semestre: {
        type: Number,
        required: [true, 'El semestre es requerido'],
        min: [1, 'El semestre mínimo es 1'],
        max: [10, 'El semestre máximo es 10']
    },
    matricula: {
        type: String,
        required: [true, 'La matrícula es requerida'],
        unique: true,
        trim: true,
        uppercase: true
    },
    promedio: {
        type: Number,
        required: [true, 'El promedio es requerido'],
        min: [0, 'El promedio mínimo es 0'],
        max: [10, 'El promedio máximo es 10']
    },
    activo: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Estudiante', estudianteSchema);