import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { RateLimitService } from '../auth/rate-limit.service';
import { hashPassword, validatePassword } from '../auth/password';
import { User, UserRole } from '../database/entities';

interface CreateUserInput {
  email: string;
  displayName: string;
  password: string;
  role: UserRole;
}

@Injectable()
export class AdminService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly rateLimit: RateLimitService
  ) {}

  async listUsers(adminUserId: string) {
    this.rateLimit.assertAllowed(`admin:${adminUserId}`, 60, 60 * 60 * 1000);
    const users = await this.dataSource.getRepository(User).find({
      order: { createdAt: 'DESC' }
    });
    return { users: users.map((user) => this.toPublicUser(user)) };
  }

  async createUser(adminUserId: string, input: CreateUserInput) {
    this.rateLimit.assertAllowed(`admin:${adminUserId}`, 60, 60 * 60 * 1000);
    const errors = validatePassword(input.password ?? '');
    if (errors.length > 0) {
      throw new BadRequestException({ message: 'Password policy failed.', errors });
    }

    const role = Object.values(UserRole).includes(input.role) ? input.role : UserRole.DEMO_USER;
    const repo = this.dataSource.getRepository(User);
    const user = await repo.save(
      repo.create({
        email: input.email.trim().toLowerCase(),
        displayName: input.displayName.trim(),
        passwordHash: await hashPassword(input.password),
        role,
        isActive: true
      })
    );

    return { user: this.toPublicUser(user) };
  }

  async updateUser(adminUserId: string, id: string, input: Partial<Pick<User, 'displayName' | 'role' | 'isActive'>>) {
    this.rateLimit.assertAllowed(`admin:${adminUserId}`, 60, 60 * 60 * 1000);
    const user = await this.findUser(id);
    if (typeof input.displayName === 'string') {
      user.displayName = input.displayName.trim();
    }
    if (input.role && Object.values(UserRole).includes(input.role)) {
      user.role = input.role;
    }
    if (typeof input.isActive === 'boolean') {
      user.isActive = input.isActive;
    }
    const saved = await this.dataSource.getRepository(User).save(user);
    return { user: this.toPublicUser(saved) };
  }

  async resetPassword(adminUserId: string, id: string, password: string) {
    this.rateLimit.assertAllowed(`admin:${adminUserId}`, 60, 60 * 60 * 1000);
    const errors = validatePassword(password ?? '');
    if (errors.length > 0) {
      throw new BadRequestException({ message: 'Password policy failed.', errors });
    }
    const user = await this.findUser(id);
    user.passwordHash = await hashPassword(password);
    const saved = await this.dataSource.getRepository(User).save(user);
    return { user: this.toPublicUser(saved) };
  }

  async deactivate(adminUserId: string, id: string) {
    this.rateLimit.assertAllowed(`admin:${adminUserId}`, 60, 60 * 60 * 1000);
    const user = await this.findUser(id);
    user.isActive = false;
    const saved = await this.dataSource.getRepository(User).save(user);
    return { user: this.toPublicUser(saved) };
  }

  private async findUser(id: string) {
    const user = await this.dataSource.getRepository(User).findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found.');
    }
    return user;
  }

  private toPublicUser(user: User) {
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }
}
