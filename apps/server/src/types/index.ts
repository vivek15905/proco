export interface AuthRequest {
  userId: string;
  email: string;
  role: string;
}

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role: string;
  };
}

export interface HealthCheckResponse {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  database: {
    status: 'connected' | 'disconnected';
  };
  redis: {
    status: 'connected' | 'disconnected';
  };
  socketIo?: {
    status: 'running' | 'not_running';
  };
}
