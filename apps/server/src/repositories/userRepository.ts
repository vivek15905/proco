import { User } from '@prisma/client';

import { prisma } from '../config/database';

export class UserRepository {
  async create(email: string, password: string): Promise<User> {
    return prisma.user.create({
      data: {
        email,
        password,
        role: 'user',
      },
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { id },
    });
  }

  async updateProfile(
    id: string,
    data: {
      firstName?: string;
      lastName?: string;
      avatar?: string;
      resume?: string;
    }
  ): Promise<User> {
    return prisma.user.update({
      where: { id },
      data,
    });
  }
}
