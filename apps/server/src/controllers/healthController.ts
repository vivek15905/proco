import { Request, Response } from 'express';

import { prisma } from '../config/database';
import { isRedisConnected } from '../config/redis';
import { HealthCheckResponse } from '../types';

export async function getHealth(req: Request, res: Response) {
  let dbConnected = false;
  let redisConnected = false;

  try {
    await prisma.$queryRaw`SELECT 1`;
    dbConnected = true;
  } catch (error) {
    console.error('Database health check failed:', error);
  }

  try {
    redisConnected = await isRedisConnected();
  } catch (error) {
    console.error('Redis health check failed:', error);
  }

  const isHealthy = dbConnected && redisConnected;

  const response: HealthCheckResponse = {
    status: isHealthy ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
    database: {
      status: dbConnected ? 'connected' : 'disconnected',
    },
    redis: {
      status: redisConnected ? 'connected' : 'disconnected',
    },
  };

  if (req.app.get('io')) {
    response.socketIo = {
      status: 'running',
    };
  }

  const statusCode = isHealthy ? 200 : 503;
  res.status(statusCode).json(response);
}
