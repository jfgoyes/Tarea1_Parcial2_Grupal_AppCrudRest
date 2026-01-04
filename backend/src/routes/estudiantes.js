const express = require('express');
const router = express.Router();
const Estudiante = require('../models/estudiante');

// GET: Obtener todos los estudiantes
router.get('/', async (req, res) => {
    try {
        const estudiantes = await Estudiante.find().sort({ createdAt: -1 });
        
        res.json({
            success: true,
            count: estudiantes.length,
            data: estudiantes
        });
    } catch (error) {
        console.error('Error GET /api/estudiantes:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener estudiantes'
        });
    }
});

// GET: Buscar estudiantes
router.get('/buscar/:termino', async (req, res) => {
    try {
        const termino = req.params.termino;
        
        const estudiantes = await Estudiante.find({
            $or: [
                { nombre: { $regex: termino, $options: 'i' } },
                { matricula: { $regex: termino, $options: 'i' } },
                { email: { $regex: termino, $options: 'i' } },
                { carrera: { $regex: termino, $options: 'i' } }
            ]
        });
        
        res.json({
            success: true,
            count: estudiantes.length,
            data: estudiantes
        });
    } catch (error) {
        console.error('Error en búsqueda:', error);
        res.status(500).json({
            success: false,
            message: 'Error en la búsqueda'
        });
    }
});

// GET: Obtener estudiante por ID
router.get('/:id', async (req, res) => {
    try {
        const estudiante = await Estudiante.findById(req.params.id);
        
        if (!estudiante) {
            return res.status(404).json({
                success: false,
                message: 'Estudiante no encontrado'
            });
        }
        
        res.json({
            success: true,
            data: estudiante
        });
    } catch (error) {
        console.error('Error al obtener estudiante:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener estudiante'
        });
    }
});

// POST: Crear nuevo estudiante
router.post('/', async (req, res) => {
    try {
        const estudiante = new Estudiante(req.body);
        const resultado = await estudiante.save();
        
        res.status(201).json({
            success: true,
            message: 'Estudiante creado exitosamente',
            data: resultado
        });
    } catch (error) {
        console.error('Error al crear estudiante:', error);
        
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({
                success: false,
                message: 'Error de validación',
                errors: errors
            });
        }
        
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'El email o matrícula ya están registrados'
            });
        }
        
        res.status(500).json({
            success: false,
            message: 'Error al crear estudiante'
        });
    }
});

// PUT: Actualizar estudiante
router.put('/:id', async (req, res) => {
    try {
        const estudiante = await Estudiante.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        
        if (!estudiante) {
            return res.status(404).json({
                success: false,
                message: 'Estudiante no encontrado'
            });
        }
        
        res.json({
            success: true,
            message: 'Estudiante actualizado exitosamente',
            data: estudiante
        });
    } catch (error) {
        console.error('Error al actualizar estudiante:', error);
        
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({
                success: false,
                message: 'Error de validación',
                errors: errors
            });
        }
        
        res.status(500).json({
            success: false,
            message: 'Error al actualizar estudiante'
        });
    }
});

// DELETE: Eliminar estudiante
router.delete('/:id', async (req, res) => {
    try {
        const estudiante = await Estudiante.findByIdAndDelete(req.params.id);
        
        if (!estudiante) {
            return res.status(404).json({
                success: false,
                message: 'Estudiante no encontrado'
            });
        }
        
        res.json({
            success: true,
            message: 'Estudiante eliminado exitosamente'
        });
    } catch (error) {
        console.error('Error al eliminar estudiante:', error);
        res.status(500).json({
            success: false,
            message: 'Error al eliminar estudiante'
        });
    }
});

module.exports = router;