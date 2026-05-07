import { BadRequestException } from '@nestjs/common';
import { AiGatewayBaseInput } from './ai.types';

const DISALLOWED_REAL_DATA_INDICATORS = [
  'reálný zaměstnanec',
  'realny zamestnanec',
  'skutečná osoba',
  'skutecna osoba',
  'rodné číslo',
  'rodne cislo',
  'osobní číslo',
  'osobni cislo',
  'issp export',
  'utajované',
  'utajovane',
  'neveřejné údaje',
  'neverejne udaje',
  'reálná osoba',
  'realna osoba',
  'reálný útvar',
  'realny utvar',
  'databázový dump',
  'databazovy dump',
  'copy employees',
  'insert into employees',
  'password_hash'
];

export interface GuardrailValidationResult {
  suspiciousIndicators: string[];
}

export function validateAiGatewayInput(input: AiGatewayBaseInput, textForInspection: string, maxChars: number): GuardrailValidationResult {
  if (input.syntheticData !== true || input.demoMode !== true) {
    throw new BadRequestException('AI požadavek musí být označen syntheticData: true a demoMode: true.');
  }

  if (process.env.AI_SYNTHETIC_ONLY !== 'false' && input.syntheticData !== true) {
    throw new BadRequestException('AI gateway je nakonfigurovaná pouze pro syntetická data.');
  }

  if (textForInspection.length > maxChars) {
    throw new BadRequestException(`AI požadavek překračuje limit ${maxChars} znaků.`);
  }

  const normalized = normalizeForInspection(textForInspection);
  const suspiciousIndicators = DISALLOWED_REAL_DATA_INDICATORS.filter((indicator) => normalized.includes(normalizeForInspection(indicator)));
  if (suspiciousIndicators.length > 0) {
    throw new BadRequestException(
      `AI gateway odmítla požadavek kvůli indikaci reálných nebo neveřejných dat: ${suspiciousIndicators.join(', ')}.`
    );
  }

  return { suspiciousIndicators };
}

export function normalizeForInspection(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('cs-CZ');
}

