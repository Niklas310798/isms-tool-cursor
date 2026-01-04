import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class InheritanceService {
  constructor(private prisma: PrismaService) {}

  async inherit(
    sourceAssetId: string,
    targetAssetIds: string[],
    options: {
      inheritConfidentiality: boolean;
      inheritIntegrity: boolean;
      inheritAvailability: boolean;
    },
    userId: string,
    tenantId: string,
  ) {
    const sourceAsset = await this.prisma.asset.findUnique({
      where: { id: sourceAssetId },
      include: { protectionNeed: true },
    });

    if (!sourceAsset?.protectionNeed) {
      throw new BadRequestException('Source asset has no protection need');
    }

    const results = {
      completed: 0,
      pendingApproval: 0,
      failed: 0,
      details: [] as any[],
    };

    for (const targetAssetId of targetAssetIds) {
      const targetAsset = await this.prisma.asset.findUnique({
        where: { id: targetAssetId },
        select: { informationsverbundId: true },
      });

      if (!targetAsset) {
        results.failed++;
        continue;
      }

      const isSameVerbund = targetAsset.informationsverbundId === sourceAsset.informationsverbundId;

      if (isSameVerbund) {
        // Direct inheritance
        await this.inheritDirect(
          sourceAsset.protectionNeed,
          targetAssetId,
          options,
          userId,
        );
        results.completed++;
      } else {
        // Cross-verbund → create approval request
        await this.prisma.protectionNeedInheritanceRequest.create({
          data: {
            tenantId,
            sourceAssetId,
            sourceVerbundId: sourceAsset.informationsverbundId,
            targetAssetId,
            targetVerbundId: targetAsset.informationsverbundId,
            requestedBy: userId,
            inheritConfidentiality: options.inheritConfidentiality,
            inheritIntegrity: options.inheritIntegrity,
            inheritAvailability: options.inheritAvailability,
          },
        });
        results.pendingApproval++;
      }
    }

    return results;
  }

  private async inheritDirect(
    sourceNeed: any,
    targetAssetId: string,
    options: any,
    userId: string,
  ) {
    const updates: any = {};

    if (options.inheritConfidentiality) {
      updates.confidentiality = sourceNeed.confidentiality;
      updates.confidentialitySource = 'INHERITED';
      updates.confidentialityOrigin = sourceNeed.assetId;
    }

    if (options.inheritIntegrity) {
      updates.integrity = sourceNeed.integrity;
      updates.integritySource = 'INHERITED';
      updates.integrityOrigin = sourceNeed.assetId;
    }

    if (options.inheritAvailability) {
      updates.availability = sourceNeed.availability;
      updates.availabilitySource = 'INHERITED';
      updates.availabilityOrigin = sourceNeed.assetId;
    }

    await this.prisma.protectionNeed.upsert({
      where: { assetId: targetAssetId },
      update: {
        ...updates,
        lastInheritedAt: new Date(),
        lastInheritedBy: userId,
      },
      create: {
        assetId: targetAssetId,
        tenantId: sourceNeed.tenantId,
        ...updates,
        lastInheritedAt: new Date(),
        lastInheritedBy: userId,
      },
    });
  }
}

