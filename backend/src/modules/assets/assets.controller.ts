import { Controller, Get, Post, Param, UseGuards, Body } from '@nestjs/common';
import { AssetsService } from './assets.service';
import { PrismaService } from '../../prisma/prisma.service';
import { ClerkAuthGuard } from '../../common/guards/clerk-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { VerbundGuard } from '../../common/guards/verbund.guard';
import { TenantId } from '../../common/decorators/tenant-id.decorator';
import { VerbundId } from '../../common/decorators/verbund-id.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('assets')
@UseGuards(ClerkAuthGuard, TenantGuard)
export class AssetsController {
  constructor(
    private readonly assetsService: AssetsService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('verbund/:verbundId')
  @UseGuards(VerbundGuard)
  async findAllInVerbund(
    @TenantId() tenantId: string,
    @VerbundId() verbundId: string,
  ) {
    return this.assetsService.findAllInVerbund(tenantId, verbundId);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @TenantId() tenantId: string,
  ) {
    const asset = await this.assetsService.findOneWithAccessCheck(id, user.id, tenantId);
    
    // Include module assignments
    const assignments = await this.prisma.assetModuleAssignment.findMany({
      where: { tenantId, assetId: id },
      include: {
        module: {
          select: {
            id: true,
            identifier: true,
            title: true,
            layer: true,
          },
        },
      },
    });
    
    return {
      ...asset,
      moduleAssignments: assignments,
    };
  }
}

