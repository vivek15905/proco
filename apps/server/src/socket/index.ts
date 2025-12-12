import { Server as HTTPServer } from 'http';

import { createAdapter } from '@socket.io/redis-adapter';
import { Server, Socket } from 'socket.io';

import { getRedisClient } from '../config/redis';

let io: Server | null = null;

export function initializeSocketIO(httpServer: HTTPServer): Server {
  if (io) {
    return io;
  }

  io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  // Set up Redis adapter for horizontal scaling
  const redisClient = getRedisClient();
  io.adapter(createAdapter(redisClient, redisClient));

  io.on('connection', (socket: Socket) => {
    console.log(`Client connected: ${socket.id}`);

    socket.on('disconnect', () => {
      console.log(`Client disconnected: ${socket.id}`);
    });

    socket.on('message', (msg: any) => {
      io?.emit('message', msg);
    });
  });

  console.log('Socket.IO server initialized with Redis adapter');
  return io;
}

export function getSocketIO(): Server {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
}
