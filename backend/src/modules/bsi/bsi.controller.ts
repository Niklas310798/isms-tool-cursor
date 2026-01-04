import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { BSIService } from './bsi.service';
import { AssignmentsService } from './assignments.service';
import { ImplementationsService } from './implementations.service';
import { ClerkAuthGuard } from '../../common/guards/clerk-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { TenantId } from '../../common/decorators/tenant-id.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ModuleSuggestion } from '../ai/module-assignment.service';

@Controller('bsi')
@UseGuards(ClerkAuthGuard, TenantGuard)
export class BSIController {
  constructor(
    private readonly bsiService: BSIService,
    private readonly assignmentsService: AssignmentsService,
    private readonly implementationsService: ImplementationsService,
  ) {}

  @Get('modules')
  async findAll() {
    return this.bsiService.findAll();
  }

  @Get('modules/:id')
  async findOne(@Param('id') id: string) {
    return this.bsiService.findOne(id);
  }

  @Get('assets/:assetId/suggestions')
  async getSuggestions(@Param('assetId') assetId: string): Promise<ModuleSuggestion[]> {
    return this.assignmentsService.getSuggestions(assetId);
  }

  @Post('assets/:assetId/assignments')
  async assignModule(
    @Param('assetId') assetId: string,
    @Body() body: { moduleId: string },
    @TenantId() tenantId: string,
    @CurrentUser() user: any,
  ) {
    return this.assignmentsService.assignModule(tenantId, assetId, body.moduleId, user.id);
  }

  @Get('assignments/:assignmentId/implementations')
  async getImplementations(
    @Param('assignmentId') assignmentId: string,
    @TenantId() tenantId: string,
  ) {
    return this.implementationsService.getImplementations(tenantId, assignmentId);
  }

  @Post('assignments/:assignmentId/implementations/batch')
  async batchUpdate(
    @Param('assignmentId') assignmentId: string,
    @Body() body: { updates: any[] },
    @TenantId() tenantId: string,
    @CurrentUser() user: any,
  ) {
    return this.implementationsService.batchUpdate(tenantId, assignmentId, body.updates, user.id);
  }
}

