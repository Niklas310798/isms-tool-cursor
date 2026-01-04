import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class VerbundGuard implements CanActivate {
  constructor(
    private prisma: PrismaService,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const tenantId = request.tenantId;
    
    // Extract verbundId from request
    const verbundId = request.params.verbundId || 
                     request.query.verbundId || 
                     request.headers['x-verbund-id'];
    
    if (!verbundId) {
      // Use user's default verbund
      const defaultAccess = await this.prisma.verbundUserAccess.findFirst({
        where: {
          userId: user.id,
          isDefault: true,
        },
      });
      
      if (!defaultAccess) {
        throw new ForbiddenException('No default verbund configured');
      }
      
      request.verbundId = defaultAccess.informationsverbundId;
      request.verbundRole = defaultAccess.role;
      request.verbundPermissions = {
        canViewDetails: defaultAccess.canViewDetails,
        canEdit: defaultAccess.canEdit,
        canManageUsers: defaultAccess.canManageUsers,
        canManageModules: defaultAccess.canManageModules,
      };
      
      return true;
    }
    
    // Check if user has access to specified verbund
    const access = await this.prisma.verbundUserAccess.findFirst({
      where: {
        userId: user.id,
        informationsverbundId: verbundId,
      },
    });
    
    // Tenant admins can access all verbünde
    const userRecord = await this.prisma.user.findUnique({
      where: { clerkUserId: user.id },
    });
    
    if (!access && userRecord?.role !== 'TENANT_ADMIN') {
      throw new ForbiddenException('No access to this verbund');
    }
    
    request.verbundId = verbundId;
    request.verbundRole = access?.role || 'ADMIN'; // Tenant admin gets ADMIN
    request.verbundPermissions = access ? {
      canViewDetails: access.canViewDetails,
      canEdit: access.canEdit,
      canManageUsers: access.canManageUsers,
      canManageModules: access.canManageModules,
    } : {
      canViewDetails: true,
      canEdit: true,
      canManageUsers: true,
      canManageModules: true,
    };
    
    return true;
  }
}

