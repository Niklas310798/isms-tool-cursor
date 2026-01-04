import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { VerbundRole } from '@prisma/client';

@Injectable()
export class AccessService {
  constructor(private prisma: PrismaService) {}

  async grantAccess(
    tenantId: string,
    informationsverbundId: string,
    userId: string,
    role: string,
    grantedBy: string,
  ) {
    return this.prisma.verbundUserAccess.create({
      data: {
        tenantId,
        informationsverbundId,
        userId,
        role: role as VerbundRole,
        grantedBy,
        canViewDetails: true,
        canEdit: role === 'ADMIN' || role === 'EDITOR',
        canManageUsers: role === 'ADMIN',
        canManageModules: role === 'ADMIN',
      },
    });
  }

  async getUserVerbaende(clerkUserId: string, tenantId: string, userEmail?: string) {
    // Find or create user
    let user = await this.prisma.user.findUnique({
      where: { clerkUserId },
    });

    if (!user) {
      // Create user if it doesn't exist
      user = await this.prisma.user.create({
        data: {
          clerkUserId,
          tenantId,
          email: userEmail || `${clerkUserId}@example.com`,
          role: 'TENANT_ADMIN', // Give admin role to first user
        },
      });

      // Grant access to all verbünde for new user
      const verbünde = await this.prisma.informationsverbund.findMany({
        where: {
          tenantId,
          status: 'ACTIVE',
        },
      });

      if (verbünde.length > 0) {
        const accesses = verbünde.map((verbund, index) => ({
          tenantId,
          informationsverbundId: verbund.id,
          userId: user.id,
          role: VerbundRole.ADMIN,
          canViewDetails: true,
          canEdit: true,
          canManageUsers: true,
          canManageModules: true,
          isDefault: index === 0, // First verbund is default
          grantedBy: user.id,
        }));

        await this.prisma.verbundUserAccess.createMany({
          data: accesses,
        });
      }
    }

    // Get all accesses for user
    const accesses = await this.prisma.verbundUserAccess.findMany({
      where: {
        userId: user.id,
        tenantId,
      },
      include: {
        informationsverbund: true,
      },
    });

    // Transform to frontend-expected format
    return accesses.map(access => ({
      id: access.informationsverbund.id,
      name: access.informationsverbund.name,
      description: access.informationsverbund.description,
      scope: access.informationsverbund.scope,
      isDefault: access.isDefault,
      role: access.role,
      canViewDetails: access.canViewDetails,
      canEdit: access.canEdit,
      canManageUsers: access.canManageUsers,
      canManageModules: access.canManageModules,
    }));
  }
}

