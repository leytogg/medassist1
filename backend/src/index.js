// src/index.js

import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import swaggerUi from 'swagger-ui-express';
import { pool, initDB } from './services/db.js';
import seed from './services/seed.js';
import authenticateToken from './middleware/auth.js';

import authRoutes from './controllers/auth.js';
import patientRoutes from './controllers/patients.js';
import appointmentRoutes from './controllers/appointments.js';
import diseaseRoutes from './controllers/diseases.js';
import logRoutes from './controllers/logs.js';
import medicationRoutes from './controllers/medications.js';
import statsRoutes from './controllers/stats.js';
import userRoutes from './controllers/users.js';

const PORT = process.env.PORT || 5000;

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.set('io', io);

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
});

app.use('/api/auth', authRoutes);

app.use('/api/patients', authenticateToken, patientRoutes);
app.use('/api/appointments', authenticateToken, appointmentRoutes);
app.use('/api/diseases', authenticateToken, diseaseRoutes);
app.use('/api/logs', authenticateToken, logRoutes);
app.use('/api/stats', authenticateToken, statsRoutes);
app.use('/api/medications', authenticateToken, medicationRoutes);
app.use('/api/users', authenticateToken, userRoutes);

import swaggerJsdoc from 'swagger-jsdoc';

const swaggerSpec = swaggerJsdoc({
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'MedAssist Medical System API',
            version: '2.0.0',
            description: 'REST API для медичної системи MedAssist. Всі ендпоінти захищені JWT (крім логіну).',
        },
        servers: [{ url: `http://localhost:${PORT}` }],
        components: {
            securitySchemes: {
                bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
            }
        },
        security: [{ bearerAuth: [] }],
    },
    apis: ['./src/controllers/*.js'], 
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

initDB().then(async () => {
    try {
        if (process.env.NODE_ENV !== 'production') {
            console.log('🔄 Система: Запуск seed-даних (NODE_ENV != production)');
            await seed();
            console.log('✅ Система: Seed завершено.');
        }
    } catch (err) {
        console.error('Seed failed', err);
    }

    server.listen(PORT, () => {
        console.log(`🚀 MedAssist API працює на порту ${PORT}`);
        console.log(`📄 Swagger: http://localhost:${PORT}/api-docs`);
    });
}).catch(err => {
    console.error('DB initialization failed', err);
    process.exit(1);
});
