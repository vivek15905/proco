import { createServer } from 'http';

import { loadEnv } from '@monorepo/config';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import { connectDatabase, disconnectDatabase } from './config/database';
import { initializeRedis, disconnectRedis } from './config/redis';
import { initializeS3 } from './config/s3';
import { errorHandler } from './middleware/errorHandler';
import { loggerMiddleware } from './middleware/logger';
import authRoutes from './routes/auth';
import healthRoutes from './routes/health';
import uploadRoutes from './routes/upload';
import { initializeSocketIO } from './socket';

loadEnv();

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(loggerMiddleware);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/health', healthRoutes);

app.get('/api', (_req, res) => {
  res.json({ message: 'Express server is running!' });
});

// Error handler (must be last)
app.use(errorHandler);

// Initialize services and start server
async function startServer() {
  try {
    console.log('Starting server...');

    // Connect to database
    await connectDatabase();
    console.log('✓ Database connected');

    // Initialize Redis
    await initializeRedis();
    console.log('✓ Redis initialized');

    // Initialize S3
    initializeS3();
    console.log('✓ S3 initialized');

    // Initialize Socket.IO
    const io = initializeSocketIO(httpServer);
    app.set('io', io);

    // Start HTTP server
    httpServer.listen(PORT, () => {
      console.log(`✓ Server is running on http://localhost:${PORT}`);
      console.log(`✓ Socket.IO is running on ws://localhost:${PORT}/socket.io`);
    });

    // Handle graceful shutdown
    process.on('SIGTERM', shutdownServer);
    process.on('SIGINT', shutdownServer);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

async function shutdownServer() {
  console.log('Shutting down server...');

  try {
    await disconnectDatabase();
    await disconnectRedis();
    httpServer.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
}

startServer();
