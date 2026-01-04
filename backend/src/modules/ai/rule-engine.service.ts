import { Injectable } from '@nestjs/common';

interface ModuleSuggestion {
  moduleId: string;
  moduleName: string;
  confidence: number;
  reason: string;
}

@Injectable()
export class RuleEngineService {
  async match(asset: any): Promise<ModuleSuggestion[]> {
    const suggestions: ModuleSuggestion[] = [];

    if (asset.type === 'IT_SYSTEM' && asset.itSystem) {
      suggestions.push(...this.matchITSystem(asset.itSystem));
    }

    if (asset.type === 'INFORMATION' && asset.information) {
      suggestions.push(...this.matchInformation(asset.information));
    }

    if (asset.type === 'BUSINESS_PROCESS' && asset.businessProcess) {
      suggestions.push(...this.matchBusinessProcess(asset.businessProcess));
    }

    return suggestions;
  }

  private matchITSystem(itSystem: any): ModuleSuggestion[] {
    const suggestions: ModuleSuggestion[] = [];

    if (itSystem.systemType === 'SERVER') {
      suggestions.push({
        moduleId: 'sys_1_1',
        moduleName: 'SYS.1.1 Allgemeiner Server',
        confidence: 1.0,
        reason: 'Asset is a server',
      });

      if (itSystem.osType?.toLowerCase().includes('windows')) {
        suggestions.push({
          moduleId: 'sys_1_2_2',
          moduleName: 'SYS.1.2.2 Windows Server',
          confidence: 0.95,
          reason: 'Windows Server detected',
        });
      }

      if (itSystem.osType?.toLowerCase().includes('linux')) {
        suggestions.push({
          moduleId: 'sys_1_3',
          moduleName: 'SYS.1.3 Unix/Linux Server',
          confidence: 0.95,
          reason: 'Linux/Unix Server detected',
        });
      }
    }

    if (itSystem.systemType === 'CLIENT') {
      suggestions.push({
        moduleId: 'sys_2_1',
        moduleName: 'SYS.2.1 Allgemeiner Client',
        confidence: 1.0,
        reason: 'Asset is a client',
      });

      if (itSystem.osType?.toLowerCase().includes('windows')) {
        suggestions.push({
          moduleId: 'sys_2_3',
          moduleName: 'SYS.2.3 Clients unter Windows',
          confidence: 0.95,
          reason: 'Windows client detected',
        });
      }

      if (itSystem.osType?.toLowerCase().includes('macos')) {
        suggestions.push({
          moduleId: 'sys_2_4',
          moduleName: 'SYS.2.4 Clients unter macOS',
          confidence: 0.95,
          reason: 'macOS client detected',
        });
      }

      if (itSystem.osType?.toLowerCase().includes('linux')) {
        suggestions.push({
          moduleId: 'sys_2_2_3',
          moduleName: 'SYS.2.2.3 Clients unter Linux/Unix',
          confidence: 0.95,
          reason: 'Linux/Unix client detected',
        });
      }
    }

    if (itSystem.systemType === 'MOBILE_DEVICE') {
      suggestions.push({
        moduleId: 'sys_3_2_1',
        moduleName: 'SYS.3.2.1 Smartphone und Tablet',
        confidence: 1.0,
        reason: 'Mobile device detected',
      });
    }

    if (itSystem.systemType === 'NETWORK_DEVICE') {
      suggestions.push({
        moduleId: 'net_3_1',
        moduleName: 'NET.3.1 Router und Switches',
        confidence: 0.9,
        reason: 'Network device detected',
      });
    }

    if (itSystem.systemType === 'PRINTER') {
      suggestions.push({
        moduleId: 'sys_4_1',
        moduleName: 'SYS.4.1 Drucker, Kopierer und Multifunktionsgeräte',
        confidence: 1.0,
        reason: 'Printer/Scanner detected',
      });
    }

    if (itSystem.systemType === 'STORAGE') {
      suggestions.push({
        moduleId: 'sys_1_8',
        moduleName: 'SYS.1.8 Speicherlösungen',
        confidence: 0.95,
        reason: 'Storage system detected',
      });
    }

    if (itSystem.systemType === 'VIRTUALIZATION_HOST') {
      suggestions.push({
        moduleId: 'sys_1_5',
        moduleName: 'SYS.1.5 Virtualisierung',
        confidence: 0.95,
        reason: 'Virtualization host detected',
      });
    }

    if (itSystem.systemType === 'CONTAINER_HOST') {
      suggestions.push({
        moduleId: 'sys_1_6',
        moduleName: 'SYS.1.6 Containerisierung',
        confidence: 0.95,
        reason: 'Container host detected',
      });
    }

    return suggestions;
  }

  private matchInformation(information: any): ModuleSuggestion[] {
    const suggestions: ModuleSuggestion[] = [];

    suggestions.push({
      moduleId: 'orp_1',
      moduleName: 'ORP.1 Organisation',
      confidence: 0.8,
      reason: 'Information management requires organizational framework',
    });

    if (information.containsPersonalData) {
      suggestions.push({
        moduleId: 'con_2',
        moduleName: 'CON.2 Datenschutz',
        confidence: 0.9,
        reason: 'Contains personal data',
      });
    }

    return suggestions;
  }

  private matchBusinessProcess(businessProcess: any): ModuleSuggestion[] {
    const suggestions: ModuleSuggestion[] = [];

    suggestions.push({
      moduleId: 'orp_1',
      moduleName: 'ORP.1 Organisation',
      confidence: 0.85,
      reason: 'Process management requires organizational framework',
    });

    suggestions.push({
      moduleId: 'orp_2',
      moduleName: 'ORP.2 Personal',
      confidence: 0.7,
      reason: 'Processes involve personnel',
    });

    return suggestions;
  }
}

