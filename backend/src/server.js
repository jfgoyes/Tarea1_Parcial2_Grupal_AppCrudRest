const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const estudianteRoutes = require('./routes/estudiantes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Logging de peticiones
app.use((req, res, next) => {
    console.log(`${new Date().toLocaleTimeString()} ${req.method} ${req.url}`);
    next();
});

// Conexión a MongoDB
const mongoURI = 'mongodb://localhost:27017/estudiantes_db';
mongoose.connect(mongoURI)
    .then(() => {
        console.log('Conectado a MongoDB');
        console.log('Base de datos: estudiantes_db');
    })
    .catch(err => {
        console.error('Error conectando a MongoDB:', err.message);
        console.log('Verifica que MongoDB esté corriendo: mongod');
    });

// Rutas
app.use('/api/estudiantes', estudianteRoutes);

// Ruta principal
app.get('/', (req, res) => {
    res.json({
        message: 'API de Gestión de Estudiantes',
        status: 'online',
        database: mongoose.connection.readyState === 1 ? 'conectado' : 'desconectado',
        endpoints: {
            estudiantes: {
                todos: 'GET /api/estudiantes',
                buscar: 'GET /api/estudiantes/buscar/:termino',
                porId: 'GET /api/estudiantes/:id',
                crear: 'POST /api/estudiantes',
                actualizar: 'PUT /api/estudiantes/:id',
                eliminar: 'DELETE /api/estudiantes/:id'
            }
        }
    });
});

// Ruta de salud
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        database: mongoose.connection.readyState === 1 ? 'conectado' : 'desconectado',
        timestamp: new Date().toISOString()
    });
});

// Manejo de rutas no encontradas
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Ruta no encontrada'
    });
});

// Manejo de errores
app.use((err, req, res, next) => {
    console.error('Error del servidor:', err.message);
    res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log(`API: http://localhost:${PORT}/api/estudiantes`);
});