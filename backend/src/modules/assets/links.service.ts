import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class LinksService {
  constructor(private prisma: PrismaService) {}

  async createProcessInformationLink(tenantId: string, data: any) {
    // Check if cross-verbund
    const process = await this.prisma.asset.findUnique({
      where: { id: data.processId },
      select: { informationsverbundId: true },
    });

    const information = await this.prisma.asset.findUnique({
      where: { id: data.informationId },
      select: { informationsverbundId: true },
    });

    const isCrossVerbund = process?.informationsverbundId !== information?.informationsverbundId;

    return this.prisma.processInformationLink.create({
      data: {
        tenantId,
        processId: data.processId,
        informationId: data.informationId,
        processVerbundId: process?.informationsverbundId || '',
        informationVerbundId: information?.informationsverbundId || '',
        isCrossVerbund,
        linkType: data.linkType,
      },
    });
  }

  async createProcessITSystemLink(tenantId: string, data: any) {
    const process = await this.prisma.asset.findUnique({
      where: { id: data.processId },
      select: { informationsverbundId: true },
    });

    const itSystem = await this.prisma.asset.findUnique({
      where: { id: data.itSystemId },
      select: { informationsverbundId: true },
    });

    const isCrossVerbund = process?.informationsverbundId !== itSystem?.informationsverbundId;

    return this.prisma.processITSystemLink.create({
      data: {
        tenantId,
        processId: data.processId,
        itSystemId: data.itSystemId,
        processVerbundId: process?.informationsverbundId || '',
        itSystemVerbundId: itSystem?.informationsverbundId || '',
        isCrossVerbund,
        linkType: data.linkType,
      },
    });
  }
}

