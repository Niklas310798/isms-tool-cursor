import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findOrCreate(clerkUserId: string, tenantId: string, email: string) {
    let user = await this.prisma.user.findUnique({
      where: { clerkUserId },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          clerkUserId,
          tenantId,
          email,
          role: 'MEMBER',
        },
      });
    }

    return user;
  }

  async findAll(tenantId: string) {
    return this.prisma.user.findMany({
      where: { tenantId },
    });
  }
}

