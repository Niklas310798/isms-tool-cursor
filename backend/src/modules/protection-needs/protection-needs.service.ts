import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ProtectionNeedsService {
  constructor(private prisma: PrismaService) {}

  async getProtectionNeed(assetId: string) {
    return this.prisma.protectionNeed.findUnique({
      where: { assetId },
    });
  }

  async setProtectionNeed(
    tenantId: string,
    assetId: string,
    data: {
      confidentiality: string;
      integrity: string;
      availability: string;
    },
    userId: string,
  ) {
    return this.prisma.protectionNeed.upsert({
      where: { assetId },
      update: {
        confidentiality: data.confidentiality as any,
        integrity: data.integrity as any,
        availability: data.availability as any,
        confidentialitySource: 'MANUAL',
        integritySource: 'MANUAL',
        availabilitySource: 'MANUAL',
        manuallySetAt: new Date(),
        manuallySetBy: userId,
      },
      create: {
        tenantId,
        assetId,
        confidentiality: data.confidentiality as any,
        integrity: data.integrity as any,
        availability: data.availability as any,
        confidentialitySource: 'MANUAL',
        integritySource: 'MANUAL',
        availabilitySource: 'MANUAL',
        manuallySetAt: new Date(),
        manuallySetBy: userId,
      },
    });
  }

  async getInheritableAssets(assetId: string, tenantId: string) {
    const sourceAsset = await this.prisma.asset.findUnique({
      where: { id: assetId },
      include: { protectionNeed: true },
    });

    if (!sourceAsset) {
      throw new NotFoundException('Source asset not found');
    }

    // Get all assets in the same tenant that don't have protection needs yet
    const targets = await this.prisma.asset.findMany({
      where: {
        tenantId,
        id: { not: assetId },
        protectionNeed: null,
        status: 'ACTIVE',
      },
      include: {
        informationsverbund: true,
      },
    });

    return {
      processes: targets.filter(a => a.type === 'BUSINESS_PROCESS'),
      itSystems: targets.filter(a => a.type === 'IT_SYSTEM'),
      information: targets.filter(a => a.type === 'INFORMATION'),
    };
  }
}

