import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user?.orgId) {
      throw new ForbiddenException('No organization found');
    }

    // Find or create tenant
    let tenant = await this.prisma.tenant.findUnique({
      where: { clerkOrgId: user.orgId },
    });

    if (!tenant) {
      // Create tenant on first access
      tenant = await this.prisma.tenant.create({
        data: {
          clerkOrgId: user.orgId,
          name: user.orgName || 'Unnamed Organization',
          status: 'ACTIVE',
        },
      });
    }

    request.tenantId = tenant.id;
    request.tenant = tenant;

    return true;
  }
}

