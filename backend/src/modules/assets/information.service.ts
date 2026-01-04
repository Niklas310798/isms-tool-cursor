import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class InformationService {
  constructor(private prisma: PrismaService) {}

  async create(assetId: string, data: any) {
    return this.prisma.information.create({
      data: {
        id: assetId,
        assetId,
        ...data,
      },
    });
  }
}

