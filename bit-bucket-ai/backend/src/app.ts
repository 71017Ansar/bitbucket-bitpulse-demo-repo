import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import config from './config/environment';
import logger from './utils/logger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.middleware';
import { testConnection } from './config/database';

// Import routes
import bitbucketRoutes from './routes/bitbucket.routes';
import jiraRoutes from './routes/jira.routes';
import confluenceRoutes from './routes/confluence.routes';

const app: Application = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
    origin: config.cors.origin,
    credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.maxRequests,
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req: Request, res: Response, next) => {
    logger.info(`${req.method} ${req.path}`, {
        query: req.query,
        ip: req.ip,
    });
    next();
});

// Health check endpoint
app.get('/health', async (req: Request, res: Response) => {
    const dbConnected = await testConnection();

    res.status(dbConnected ? 200 : 503).json({
        status: dbConnected ? 'healthy' : 'unhealthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: config.nodeEnv,
        database: dbConnected ? 'connected' : 'disconnected',
    });
});

// API routes
app.use('/api/bitbucket', bitbucketRoutes);
app.use('/api/jira', jiraRoutes);
app.use('/api/confluence', confluenceRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
const PORT = config.port;

const startServer = async () => {
    try {
        // Test database connection
        const dbConnected = await testConnection();
        if (!dbConnected) {
            logger.warn('⚠️ Starting without database connection');
        }

        app.listen(PORT, () => {
            logger.info(`
🚀 Server is running!
📡 Port: ${PORT}
🌍 Environment: ${config.nodeEnv}
📊 Database: ${dbConnected ? '✅ Connected' : '❌ Disconnected'}
🔗 Health Check: http://localhost:${PORT}/health
📝 API Base: http://localhost:${PORT}/api
      `);
        });
    } catch (error) {
        logger.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
    logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
    logger.error('Uncaught Exception:', error);
    process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    logger.info('SIGTERM signal received: closing HTTP server');
    process.exit(0);
});

startServer();

export default app;
