import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ModuleAssignmentService } from '../ai/module-assignment.service';
import { ModuleSuggestion } from '../ai/module-assignment.service';

@Injectable()
export class AssignmentsService {
  constructor(
    private prisma: PrismaService,
    private moduleAssignment: ModuleAssignmentService,
  ) {}

  async getSuggestions(assetId: string): Promise<ModuleSuggestion[]> {
    return this.moduleAssignment.suggestModules(assetId);
  }

  async assignModule(tenantId: string, assetId: string, moduleId: string, assignedBy: string) {
    const module = await this.prisma.bSIModule.findUnique({
      where: { id: moduleId },
      include: { requirements: true },
    });

    if (!module) {
      throw new Error('Module not found');
    }

    const assignment = await this.prisma.assetModuleAssignment.create({
      data: {
        tenantId,
        assetId,
        moduleId,
        assignedBy,
        totalRequirements: module.requirements.length,
        implementedRequirements: 0,
        completionRate: 0,
      },
    });

    // Create implementations for all requirements
    await this.prisma.requirementImplementation.createMany({
      data: module.requirements.map(req => ({
        tenantId,
        assignmentId: assignment.id,
        requirementId: req.id,
        status: 'NOT_IMPLEMENTED',
        version: 1,
      })),
    });

    return assignment;
  }

  async getAssetAssignments(tenantId: string, assetId: string) {
    return this.prisma.assetModuleAssignment.findMany({
      where: { tenantId, assetId },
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
  }
}

