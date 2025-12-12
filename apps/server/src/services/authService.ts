import { User } from '@prisma/client';

import { getRedisClient } from '../config/redis';
import { AppError } from '../middleware/errorHandler';
import { UserRepository } from '../repositories/userRepository';
import { AuthResponse } from '../types';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt';
import { comparePasswords, hashPassword } from '../utils/password';

export class AuthService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async register(email: string, password: string): Promise<AuthResponse> {
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new AppError(400, 'User already exists');
    }

    const hashedPassword = await hashPassword(password);
    const user = await this.userRepository.create(email, hashedPassword);

    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Store refresh token in Redis with 7-day expiration
    const redisClient = getRedisClient();
    const ttl = 7 * 24 * 60 * 60; // 7 days in seconds
    await redisClient.setEx(`refresh_token:${user.id}:${refreshToken}`, ttl, user.id);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName || undefined,
        lastName: user.lastName || undefined,
        role: user.role,
      },
    };
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new AppError(401, 'Invalid credentials');
    }

    const isPasswordValid = await comparePasswords(password, user.password);
    if (!isPasswordValid) {
      throw new AppError(401, 'Invalid credentials');
    }

    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Store refresh token in Redis
    const redisClient = getRedisClient();
    const ttl = 7 * 24 * 60 * 60;
    await redisClient.setEx(`refresh_token:${user.id}:${refreshToken}`, ttl, user.id);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName || undefined,
        lastName: user.lastName || undefined,
        role: user.role,
      },
    };
  }

  async refreshAccessToken(userId: string, refreshToken: string): Promise<{ accessToken: string }> {
    const redisClient = getRedisClient();

    // Check if refresh token exists in Redis
    const storedUserId = await redisClient.get(`refresh_token:${userId}:${refreshToken}`);
    if (!storedUserId) {
      throw new AppError(401, 'Invalid or expired refresh token');
    }

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError(401, 'User not found');
    }

    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return { accessToken };
  }

  async logout(userId: string, refreshToken: string): Promise<void> {
    const redisClient = getRedisClient();
    await redisClient.del(`refresh_token:${userId}:${refreshToken}`);
  }

  async getUserProfile(userId: string): Promise<User | null> {
    return this.userRepository.findById(userId);
  }
}
