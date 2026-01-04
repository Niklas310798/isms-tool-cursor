import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { GeminiService } from './gemini.service';
import { RuleEngineService } from './rule-engine.service';

export interface ModuleSuggestion {
  moduleId: string;
  moduleName: string;
  confidence: number;
  reason: string;
}

@Injectable()
export class ModuleAssignmentService {
  constructor(
    private prisma: PrismaService,
    private gemini: GeminiService,
    private ruleEngine: RuleEngineService,
  ) {}

  async suggestModules(assetId: string): Promise<ModuleSuggestion[]> {
    const asset = await this.prisma.asset.findUnique({
      where: { id: assetId },
      include: {
        itSystem: true,
        information: true,
        businessProcess: true,
      },
    });

    if (!asset) {
      return [];
    }

    // 1. Rule-based suggestions (fast, free, 80% of cases)
    const ruleSuggestions = await this.ruleEngine.match(asset);

    if (ruleSuggestions.some(s => s.confidence >= 0.9)) {
      // High-confidence rule match → no AI needed
      return ruleSuggestions.filter(s => s.confidence >= 0.9);
    }

    // 2. AI fallback for edge cases
    const aiSuggestions = await this.gemini.suggestModules(asset);

    // 3. Merge rule-based + AI suggestions
    const merged = this.mergeSuggestions(ruleSuggestions, aiSuggestions);

    return merged.slice(0, 5); // Top 5 suggestions
  }

  private mergeSuggestions(
    rule: ModuleSuggestion[],
    ai: ModuleSuggestion[],
  ): ModuleSuggestion[] {
    const merged = new Map<string, ModuleSuggestion>();

    // Add rule-based suggestions
    rule.forEach(s => merged.set(s.moduleId, s));

    // Merge AI suggestions (prefer higher confidence)
    ai.forEach(s => {
      const existing = merged.get(s.moduleId);
      if (!existing || s.confidence > existing.confidence) {
        merged.set(s.moduleId, s);
      }
    });

    return Array.from(merged.values())
      .sort((a, b) => b.confidence - a.confidence);
  }
}

