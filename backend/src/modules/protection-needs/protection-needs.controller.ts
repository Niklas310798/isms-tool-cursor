import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { ProtectionNeedsService } from './protection-needs.service';
import { InheritanceService } from './inheritance.service';
import { ClerkAuthGuard } from '../../common/guards/clerk-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { TenantId } from '../../common/decorators/tenant-id.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('protection-needs')
@UseGuards(ClerkAuthGuard, TenantGuard)
export class ProtectionNeedsController {
  constructor(
    private readonly protectionNeedsService: ProtectionNeedsService,
    private readonly inheritanceService: InheritanceService,
  ) {}

  @Get('assets/:assetId')
  async getProtectionNeed(@Param('assetId') assetId: string) {
    return this.protectionNeedsService.getProtectionNeed(assetId);
  }

  @Post('assets/:assetId')
  async setProtectionNeed(
    @Param('assetId') assetId: string,
    @Body() body: { confidentiality: string; integrity: string; availability: string },
    @TenantId() tenantId: string,
    @CurrentUser() user: any,
  ) {
    return this.protectionNeedsService.setProtectionNeed(tenantId, assetId, body, user.id);
  }

  @Get('assets/:assetId/inheritable')
  async getInheritableAssets(
    @Param('assetId') assetId: string,
    @TenantId() tenantId: string,
  ) {
    return this.protectionNeedsService.getInheritableAssets(assetId, tenantId);
  }

  @Post('assets/:assetId/inherit')
  async inherit(
    @Param('assetId') assetId: string,
    @Body() body: {
      targetAssetIds: string[];
      inheritConfidentiality: boolean;
      inheritIntegrity: boolean;
      inheritAvailability: boolean;
    },
    @TenantId() tenantId: string,
    @CurrentUser() user: any,
  ) {
    return this.inheritanceService.inherit(
      assetId,
      body.targetAssetIds,
      {
        inheritConfidentiality: body.inheritConfidentiality,
        inheritIntegrity: body.inheritIntegrity,
        inheritAvailability: body.inheritAvailability,
      },
      user.id,
      tenantId,
    );
  }
}

