import { Controller, Get, Post, Param, UseGuards, Body } from '@nestjs/common';
import { VerbundService } from './verbund.service';
import { AccessService } from './access.service';
import { ClerkAuthGuard } from '../../common/guards/clerk-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { VerbundGuard } from '../../common/guards/verbund.guard';
import { TenantId } from '../../common/decorators/tenant-id.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('informationsverbaende')
@UseGuards(ClerkAuthGuard, TenantGuard)
export class VerbundController {
  constructor(
    private readonly verbundService: VerbundService,
    private readonly accessService: AccessService,
  ) {}

  @Post()
  async create(@TenantId() tenantId: string, @CurrentUser() user: any, @Body() data: any) {
    return this.verbundService.create(tenantId, data, user.id);
  }

  @Get()
  async findAll(@TenantId() tenantId: string) {
    return this.verbundService.findAll(tenantId);
  }

  @Get(':verbundId')
  @UseGuards(VerbundGuard)
  async findOne(@Param('verbundId') verbundId: string, @TenantId() tenantId: string) {
    return this.verbundService.findOne(verbundId, tenantId);
  }

  @Get('me/access')
  async getMyAccess(@CurrentUser() user: any, @TenantId() tenantId: string) {
    return this.accessService.getUserVerbaende(user.id, tenantId, user.email);
  }
}

