const express = require('express');
const cors = require('cors');

// Solo cargar dotenv en desarrollo
if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config();
}

const userRoutes = require('./routes/userRoutes');
const taskRoutes = require('./routes/taskRoutes');

const app = express();
const PORT = process.env.PORT || 10000;

// CORS para producción - permitir todos los orígenes
app.use(cors());

app.use(express.json());

// Rutas del API
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);

// Ruta de salud para Render
app.get('/health', (req, res) => {
    res.status(200).json({ 
        status: 'OK', 
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

// Ruta raíz
app.get('/', (req, res) => {
    res.json({ 
        message: 'Student Tasks API',
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development'
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});