import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import initializeFirebase from './config/firebase.js';
import sequelize, { testConnection, syncDatabase } from './config/database.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

// Import routes
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import patientRoutes from './routes/patients.js';
import diagnosisRoutes from './routes/diagnoses.js';
import pipelineRoutes from './routes/pipeline.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

// Initialize Firebase
try {
    initializeFirebase();
} catch (error) {
    console.error('Failed to initialize Firebase:', error.message);
    process.exit(1);
}

// Middleware
app.use(cors({
    origin: CORS_ORIGIN,
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging in development
if (process.env.NODE_ENV === 'development') {
    app.use((req, res, next) => {
        console.log(`${req.method} ${req.path}`);
        next();
    });
}

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'AYUSHAgent backend is running',
        database: sequelize.options.dialect,
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api', userRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/diagnoses', diagnosisRoutes);
app.use('/api', pipelineRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

// Initialize database and start server
const startServer = async () => {
    try {
        // Test database connection
        const isConnected = await testConnection();
        if (!isConnected) {
            throw new Error('Database connection failed');
        }

        // Sync database models (create tables)
        await syncDatabase(false); // Set to true to force recreate tables

        // Start server
        app.listen(PORT, () => {
            console.log(`
╔════════════════════════════════════════════════════════╗
║                                                        ║
║         🌿 AYUSHAgent Backend (Node.js)                ║
║                                                        ║
║  Server running on: http://localhost:${PORT}           ║
║  Environment: ${process.env.NODE_ENV || 'development'}                       ║
║  Database: ${sequelize.options.dialect.toUpperCase()}                                  ║
║  CORS Origin: ${CORS_ORIGIN}                          ║
║                                                        ║
╚════════════════════════════════════════════════════════╝
      `);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

// Handle shutdown gracefully
process.on('SIGINT', async () => {
    console.log('\n🛑 Shutting down gracefully...');
    await sequelize.close();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\n🛑 Shutting down gracefully...');
    await sequelize.close();
    process.exit(0);
});

// Start the server
startServer();

export default app;
