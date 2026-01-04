import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ImplementationsService {
  constructor(private prisma: PrismaService) {}

  async getImplementations(tenantId: string, assignmentId: string) {
    return this.prisma.requirementImplementation.findMany({
      where: { tenantId, assignmentId },
      include: {
        requirement: {
          include: {
            checkQuestions: {
              orderBy: { orderIndex: 'asc' },
            },
          },
        },
        checkAnswers: true,
        evidences: true,
      },
      orderBy: {
        requirement: {
          orderIndex: 'asc',
        },
      },
    });
  }

  async batchUpdate(tenantId: string, assignmentId: string, updates: Array<{
    requirementId: string;
    status?: string;
    implementationText?: string;
    responsibleUserId?: string;
    dueDate?: string;
  }>, userId: string) {
    return this.prisma.$transaction(
      updates.map(update =>
        this.prisma.requirementImplementation.updateMany({
          where: {
            tenantId,
            assignmentId,
            requirementId: update.requirementId,
          },
          data: {
            status: update.status as any,
            implementationText: update.implementationText,
            responsibleUserId: update.responsibleUserId,
            dueDate: update.dueDate ? new Date(update.dueDate) : null,
            lastSavedBy: userId,
            version: { increment: 1 },
          },
        })
      )
    );
  }
}

