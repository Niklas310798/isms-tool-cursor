import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class BusinessProcessesService {
  constructor(private prisma: PrismaService) {}

  async create(assetId: string, data: any) {
    return this.prisma.businessProcess.create({
      data: {
        id: assetId,
        assetId,
        ...data,
      },
    });
  }
}

