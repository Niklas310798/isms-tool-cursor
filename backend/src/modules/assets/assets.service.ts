import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

type AccessLevel = 'FULL' | 'LIMITED' | 'NAME_ONLY' | 'FORBIDDEN';

@Injectable()
export class AssetsService {
  constructor(private prisma: PrismaService) {}

  async findAllInVerbund(tenantId: string, verbundId: string) {
    return this.prisma.asset.findMany({
      where: {
        tenantId,
        informationsverbundId: verbundId,
        status: { not: 'DECOMMISSIONED' },
      },
      include: {
        itSystem: true,
        information: true,
        businessProcess: true,
        protectionNeed: true,
      },
    });
  }

  async findOneWithAccessCheck(
    assetId: string,
    userId: string,
    tenantId: string,
  ) {
    const asset = await this.prisma.asset.findUnique({
      where: { id: assetId },
      include: {
        informationsverbund: true,
        itSystem: true,
        information: true,
        businessProcess: true,
        protectionNeed: true,
        moduleAssignments: {
          include: {
            module: true,
          },
        },
      },
    });

    if (!asset || asset.tenantId !== tenantId) {
      throw new NotFoundException('Asset not found');
    }

    const accessLevel = await this.checkUserAccess(
      userId,
      asset.informationsverbundId,
      tenantId,
    );

    switch (accessLevel) {
      case 'FORBIDDEN':
        throw new ForbiddenException('No access to this verbund');

      case 'NAME_ONLY':
        return {
          id: asset.id,
          name: asset.name,
          type: asset.type,
          verbundName: asset.informationsverbund.name,
          accessLevel: 'LIMITED',
          message: 'Details not available (different verbund)',
        };

      case 'LIMITED':
      case 'FULL':
        return {
          ...asset,
          accessLevel,
        };
    }
  }

  private async checkUserAccess(
    userId: string,
    verbundId: string,
    tenantId: string,
  ): Promise<AccessLevel> {
    const access = await this.prisma.verbundUserAccess.findFirst({
      where: {
        userId,
        informationsverbundId: verbundId,
      },
    });

    if (access) {
      if (access.canViewDetails) return 'FULL';
      return 'LIMITED';
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (user?.role === 'TENANT_ADMIN' && user.tenantId === tenantId) {
      return 'FULL';
    }

    const hasLink = await this.hasCrossVerbundLink(userId, verbundId, tenantId);
    if (hasLink) {
      return 'NAME_ONLY';
    }

    return 'FORBIDDEN';
  }

  private async hasCrossVerbundLink(
    userId: string,
    targetVerbundId: string,
    tenantId: string,
  ): Promise<boolean> {
    const userVerbaende = await this.prisma.verbundUserAccess.findMany({
      where: { userId, tenantId },
      select: { informationsverbundId: true },
    });

    const userVerbundIds = userVerbaende.map(v => v.informationsverbundId);

    const crossLinks = await this.prisma.processInformationLink.count({
      where: {
        tenantId,
        OR: [
          {
            processVerbundId: { in: userVerbundIds },
            informationVerbundId: targetVerbundId,
          },
          {
            processVerbundId: targetVerbundId,
            informationVerbundId: { in: userVerbundIds },
          },
        ],
        isCrossVerbund: true,
      },
    });

    return crossLinks > 0;
  }
}

