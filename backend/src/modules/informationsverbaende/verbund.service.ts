import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class VerbundService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, data: any, createdBy: string) {
    return this.prisma.informationsverbund.create({
      data: {
        ...data,
        tenantId,
        createdBy,
      },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.informationsverbund.findMany({
      where: {
        tenantId,
        status: 'ACTIVE',
      },
    });
  }

  async findOne(id: string, tenantId: string) {
    const verbund = await this.prisma.informationsverbund.findFirst({
      where: {
        id,
        tenantId,
      },
    });

    if (!verbund) {
      throw new NotFoundException('Informationsverbund not found');
    }

    return verbund;
  }
}

