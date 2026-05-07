import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AiGatewayService } from '../ai/ai-gateway.service';
import { AnalyticsService } from '../analytics/analytics.service';
import { REGIONS, SPECIALTIES, SYNTHETIC_DATA_NOTICE } from '../common/constants';
import { SyntheticDocument } from '../database/entities';

interface ExtractRequest {
  title?: string;
  documentType?: string;
  content: string;
  syntheticData?: boolean;
  demoMode?: boolean;
  demoSession?: string;
}

@Injectable()
export class DocumentsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly analyticsService: AnalyticsService,
    private readonly aiGateway: AiGatewayService
  ) {}

  async listSyntheticDocuments() {
    const documents = await this.dataSource.getRepository(SyntheticDocument).find({
      order: { createdAt: 'DESC' },
      take: 30
    });

    return {
      documents,
      syntheticDataNotice: SYNTHETIC_DATA_NOTICE
    };
  }

  async getSyntheticDocument(id: number) {
    const document = await this.dataSource.getRepository(SyntheticDocument).findOne({ where: { id } });
    if (!document) {
      throw new NotFoundException('Synthetic document not found');
    }

    return {
      document,
      syntheticDataNotice: SYNTHETIC_DATA_NOTICE
    };
  }

  async extractDocument(request: ExtractRequest, userId?: string) {
    const content = request.content || '';
    const lower = content.toLocaleLowerCase('cs-CZ');
    const mentionedSpecialties = SPECIALTIES.filter((specialty) => lower.includes(specialty.toLocaleLowerCase('cs-CZ')));
    const mentionedRegions = REGIONS.filter((region) => lower.includes(region.toLocaleLowerCase('cs-CZ')));
    const issues = [
      ['nedostatek certifikovaných specialistů', 'Nedostatek certifikovaných specialistů'],
      ['dlouhá doba přípravy', 'Dlouhá doba přípravy náhrady'],
      ['konkurence civilního trhu', 'Konkurence civilního trhu'],
      ['omezená kapacita kurzů', 'Omezená kapacita kurzů'],
      ['regionální nerovnováha', 'Regionální nerovnováha obsazení'],
      ['neobsazenost', 'Neobsazenost míst'],
      ['fluktuační', 'Fluktuační riziko']
    ]
      .filter(([needle]) => lower.includes(needle))
      .map(([, label]) => label);

    const measures = [
      ['navýšit kapacitu kurzů', 'Navýšit kapacitu kurzů'],
      ['přesměrovat náborovou kampaň', 'Přesměrovat náborovou kampaň'],
      ['retenční', 'Spustit retenční opatření'],
      ['přesunout specialisty', 'Dočasně přesunout specialisty mezi regiony'],
      ['prioritizovat obsazení', 'Prioritizovat obsazení kritických míst']
    ]
      .filter(([needle]) => lower.includes(needle))
      .map(([, label]) => label);

    const analytics = await this.analyticsService.getAggregatedAiContext();
    const relatedSpecialtyAnalytics = analytics.career.topSkillGaps.filter((item: { specialty: string }) =>
      mentionedSpecialties.includes(item.specialty)
    );
    const relatedCapabilityAnalytics = analytics.capabilities.threatenedCapabilities.slice(0, 3);

    const aiExtraction = await this.aiGateway.extractSyntheticDocumentData({
      userId,
      demoSession: request.demoSession ?? 'synthetic-document-demo',
      syntheticData: request.syntheticData,
      demoMode: request.demoMode,
      document: {
        title: request.title,
        documentType: request.documentType || detectDocumentType(lower),
        content
      }
    });

    const extractedJson = {
      ...aiExtraction.structuredOutput,
      deterministicSignals: {
        detectedSpecialties: mentionedSpecialties,
        detectedRegions: mentionedRegions,
        mentionedProblems: issues.length > 0 ? issues : ['Dokument neobsahuje explicitní problém, jde o syntetický text.'],
        proposedMeasures: measures.length > 0 ? measures : ['Doporučit briefingovou validaci proti agregované analytice.'],
        linkToExistingAnalytics: {
          relatedSpecialtyAnalytics,
          topCapabilityRisks: relatedCapabilityAnalytics,
          aggregateContextOnly: true
        },
        confidence: mentionedSpecialties.length > 0 || issues.length > 0 ? 0.82 : 0.54
      }
    };

    const saved = await this.dataSource.getRepository(SyntheticDocument).save({
      title: request.title || `Uploaded synthetic document ${new Date().toISOString()}`,
      documentType: extractedJson.documentType,
      content,
      extractedJson
    });

    return {
      documentId: saved.id,
      extractedJson,
      aiProvider: aiExtraction.provider,
      aiModel: aiExtraction.model,
      syntheticDataNotice: SYNTHETIC_DATA_NOTICE
    };
  }
}

function detectDocumentType(lowerContent: string): string {
  if (lowerContent.includes('hodnocení')) return 'služební hodnocení';
  if (lowerContent.includes('hlášení')) return 'hlášení útvaru';
  if (lowerContent.includes('doplnění osob')) return 'požadavek na doplnění osob';
  if (lowerContent.includes('kurz')) return 'přehled kurzů';
  if (lowerContent.includes('nábor')) return 'náborový report';
  return 'syntetický dokument';
}
