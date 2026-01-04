import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { MeasuresService } from './measures.service';
import { ClerkAuthGuard } from '../../common/guards/clerk-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { TenantId } from '../../common/decorators/tenant-id.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { MeasureStatus } from '@prisma/client';

@Controller('measures')
@UseGuards(ClerkAuthGuard, TenantGuard)
export class MeasuresController {
  constructor(private readonly measuresService: MeasuresService) {}

  @Get()
  async findAll(
    @TenantId() tenantId: string,
    @Query('status') status?: string,
    @Query('assignedTo') assignedTo?: string,
  ) {
    const filters: { status?: MeasureStatus; assignedTo?: string } = {};
    
    if (status) {
      // Validate and cast status to MeasureStatus enum
      if (Object.values(MeasureStatus).includes(status as MeasureStatus)) {
        filters.status = status as MeasureStatus;
      }
    }
    
    if (assignedTo) {
      filters.assignedTo = assignedTo;
    }
    
    return this.measuresService.findAll(tenantId, filters);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.measuresService.findOne(id, tenantId);
  }

  @Post()
  async create(
    @Body() body: any,
    @TenantId() tenantId: string,
    @CurrentUser() user: any,
  ) {
    return this.measuresService.create(tenantId, body, user.id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() body: any,
    @TenantId() tenantId: string,
  ) {
    return this.measuresService.update(id, tenantId, body);
  }
}

