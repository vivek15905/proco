import { getEnv } from '@monorepo/config';
import { createClient } from 'redis';

type RedisClientType = ReturnType<typeof createClient>;

let redisClient: RedisClientType | null = null;

export async function initializeRedis(): Promise<RedisClientType> {
  if (redisClient && redisClient.isOpen) {
    return redisClient;
  }

  const host = getEnv('REDIS_HOST', 'localhost') || 'localhost';
  const port = parseInt(getEnv('REDIS_PORT') || '6379', 10);
  const password = getEnv('REDIS_PASSWORD');

  const config: any = {
    socket: {
      host,
      port,
    },
  };

  if (password) {
    config.password = password;
  }

  redisClient = createClient(config);

  redisClient.on('error', (err) => {
    console.error('Redis Client Error', err);
  });

  redisClient.on('connect', () => {
    console.log('Redis client connected');
  });

  await redisClient.connect();
  return redisClient;
}

export function getRedisClient(): RedisClientType {
  if (!redisClient) {
    throw new Error('Redis client not initialized');
  }
  return redisClient;
}

export async function disconnectRedis(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
  }
}

export async function isRedisConnected(): Promise<boolean> {
  try {
    if (!redisClient) return false;
    await redisClient.ping();
    return true;
  } catch {
    return false;
  }
}
