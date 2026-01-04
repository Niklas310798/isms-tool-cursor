import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class BSIService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.bSIModule.findMany({
      where: { isActive: true },
      include: {
        requirements: {
          orderBy: { orderIndex: 'asc' },
        },
        _count: {
          select: { assetAssignments: true },
        },
      },
      orderBy: { identifier: 'asc' },
    });
  }

  async findOne(id: string) {
    const module = await this.prisma.bSIModule.findUnique({
      where: { id },
      include: {
        requirements: {
          orderBy: { orderIndex: 'asc' },
          include: {
            checkQuestions: {
              orderBy: { orderIndex: 'asc' },
            },
          },
        },
      },
    });

    if (!module) {
      throw new NotFoundException('BSI Module not found');
    }

    return module;
  }
}

