import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (!apiKey) {
      this.logger.warn('GEMINI_API_KEY not configured. AI features will be disabled.');
      return;
    }

    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });
  }

  async suggestModules(asset: any): Promise<Array<{ moduleId: string; moduleName: string; confidence: number; reason: string }>> {
    if (!this.model) {
      return [];
    }

    try {
      const prompt = this.buildModuleSuggestionPrompt(asset);
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      return this.parseModuleSuggestions(text);
    } catch (error) {
      this.logger.error('Error generating module suggestions', error);
      return [];
    }
  }

  async extractModuleFromPDF(pdfText: string): Promise<any> {
    if (!this.model) {
      throw new Error('Gemini API not configured');
    }

    try {
      const prompt = `Extract BSI IT-Grundschutz module information from the following PDF text. Return a JSON object with:
- identifier (e.g., "SYS.1.1")
- title
- layer (APP, SYS, NET, INF, ORP, CON, OPS, DER)
- description
- scope
- threats (array)
- requirements (array with identifier, title, text, level: BASIS/STANDARD/ERHOEHT)

PDF Text:
${pdfText.substring(0, 100000)} // Limit to avoid token limits

Return only valid JSON, no markdown formatting.`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Clean JSON response
      const jsonText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return JSON.parse(jsonText);
    } catch (error) {
      this.logger.error('Error extracting module from PDF', error);
      throw error;
    }
  }

  private buildModuleSuggestionPrompt(asset: any): string {
    return `You are an expert in BSI IT-Grundschutz. Suggest relevant BSI modules for the following asset:

Asset Type: ${asset.type}
Name: ${asset.name}
Description: ${asset.description || 'N/A'}

${asset.type === 'IT_SYSTEM' && asset.itSystem ? `
IT System Details:
- System Type: ${asset.itSystem.systemType}
- OS Type: ${asset.itSystem.osType || 'N/A'}
- OS Version: ${asset.itSystem.osVersion || 'N/A'}
- Location: ${asset.itSystem.location || 'N/A'}
` : ''}

${asset.type === 'INFORMATION' && asset.information ? `
Information Details:
- Contains Personal Data: ${asset.information.containsPersonalData}
- GDPR Category: ${asset.information.gdprCategory || 'N/A'}
- Data Classification: ${asset.information.dataClassification || 'N/A'}
` : ''}

${asset.type === 'BUSINESS_PROCESS' && asset.businessProcess ? `
Business Process Details:
- Process Owner: ${asset.businessProcess.processOwner || 'N/A'}
- Department: ${asset.businessProcess.department || 'N/A'}
- Business Criticality: ${asset.businessProcess.businessCriticality || 'N/A'}
` : ''}

Return a JSON array of module suggestions, each with:
- moduleId: string (e.g., "sys_1_1")
- moduleName: string (e.g., "SYS.1.1 Allgemeiner Server")
- confidence: number (0.0 to 1.0)
- reason: string (brief explanation)

Return only valid JSON array, no markdown.`;
  }

  private parseModuleSuggestions(text: string): Array<{ moduleId: string; moduleName: string; confidence: number; reason: string }> {
    try {
      const jsonText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const suggestions = JSON.parse(jsonText);
      return Array.isArray(suggestions) ? suggestions : [];
    } catch (error) {
      this.logger.error('Error parsing module suggestions', error);
      return [];
    }
  }
}

