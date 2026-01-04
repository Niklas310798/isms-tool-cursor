import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MeasureStatus } from '@prisma/client';

@Injectable()
export class MeasuresService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string, filters?: { status?: MeasureStatus; assignedTo?: string }) {
    const where: any = {
      tenantId,
    };

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.assignedTo) {
      where.assignedTo = filters.assignedTo;
    }

    return this.prisma.measure.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, tenantId: string) {
    const measure = await this.prisma.measure.findFirst({
      where: { id, tenantId },
    });

    if (!measure) {
      throw new NotFoundException('Measure not found');
    }

    return measure;
  }

  async create(tenantId: string, data: any, createdBy: string) {
    return this.prisma.measure.create({
      data: {
        tenantId,
        ...data,
        createdBy,
      },
    });
  }

  async update(id: string, tenantId: string, data: any) {
    return this.prisma.measure.updateMany({
      where: { id, tenantId },
      data,
    });
  }
}

