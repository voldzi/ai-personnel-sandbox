export const SYNTHETIC_DATA_NOTICE =
  'Tento výstup používá výhradně syntetická demonstrační data a nesmí být použit jako automatizované personální rozhodnutí.';

export interface SpecialtyProfileDefinition {
  name: string;
  category: string;
  requiredPracticeYears: number;
  replacementDifficulty: number;
  civilMarketAttractiveness: number;
  capabilityImpact: number;
  attritionRiskBaseline: number;
  requiredCourseThemes: string[];
}

export const SPECIALTY_PROFILES: SpecialtyProfileDefinition[] = [
  {
    name: 'Kybernetická ochrana',
    category: 'IT a kybernetická bezpečnost',
    requiredPracticeYears: 4,
    replacementDifficulty: 0.92,
    civilMarketAttractiveness: 0.95,
    capabilityImpact: 0.88,
    attritionRiskBaseline: 0.58,
    requiredCourseThemes: ['SOC operace', 'Incident response', 'Forenzní analýza', 'Zero trust architektura']
  },
  {
    name: 'Správa operačních systémů',
    category: 'IT a kybernetická bezpečnost',
    requiredPracticeYears: 3,
    replacementDifficulty: 0.74,
    civilMarketAttractiveness: 0.82,
    capabilityImpact: 0.71,
    attritionRiskBaseline: 0.43,
    requiredCourseThemes: ['Linux/Windows hardening', 'Automatizace', 'Monitoring', 'Zálohování']
  },
  {
    name: 'Datová analytika velení',
    category: 'Zpravodajství a analytika',
    requiredPracticeYears: 4,
    replacementDifficulty: 0.81,
    civilMarketAttractiveness: 0.87,
    capabilityImpact: 0.82,
    attritionRiskBaseline: 0.47,
    requiredCourseThemes: ['Datové modelování', 'Prediktivní analytika', 'Vizualizace pro štáb', 'Kvalita dat']
  },
  {
    name: 'Spojovací systémy',
    category: 'Spojovací vojsko',
    requiredPracticeYears: 3,
    replacementDifficulty: 0.78,
    civilMarketAttractiveness: 0.62,
    capabilityImpact: 0.86,
    attritionRiskBaseline: 0.36,
    requiredCourseThemes: ['Taktické radiové sítě', 'Šifrové prostředky', 'Polní spojení', 'SATCOM']
  },
  {
    name: 'Rádiové a satelitní spojení',
    category: 'Spojovací vojsko',
    requiredPracticeYears: 4,
    replacementDifficulty: 0.86,
    civilMarketAttractiveness: 0.68,
    capabilityImpact: 0.91,
    attritionRiskBaseline: 0.39,
    requiredCourseThemes: ['SATCOM provoz', 'Frekvenční plánování', 'Rušení a ochrana', 'Krypto postupy']
  },
  {
    name: 'Řidiči těžké techniky',
    category: 'Řidiči a logistika',
    requiredPracticeYears: 2,
    replacementDifficulty: 0.64,
    civilMarketAttractiveness: 0.58,
    capabilityImpact: 0.72,
    attritionRiskBaseline: 0.34,
    requiredCourseThemes: ['Těžká vozidla', 'Konvojové postupy', 'Bezpečnost přeprav', 'Údržba vozidel']
  },
  {
    name: 'Logistika munice a materiálu',
    category: 'Řidiči a logistika',
    requiredPracticeYears: 3,
    replacementDifficulty: 0.79,
    civilMarketAttractiveness: 0.55,
    capabilityImpact: 0.89,
    attritionRiskBaseline: 0.35,
    requiredCourseThemes: ['Skladování munice', 'Materiálové plánování', 'Nebezpečný náklad', 'Polní zásobování']
  },
  {
    name: 'Letečtí technici',
    category: 'Letectvo',
    requiredPracticeYears: 5,
    replacementDifficulty: 0.94,
    civilMarketAttractiveness: 0.89,
    capabilityImpact: 0.95,
    attritionRiskBaseline: 0.52,
    requiredCourseThemes: ['Údržba avioniky', 'Bezpečnost letového provozu', 'Diagnostika', 'Certifikační postupy']
  },
  {
    name: 'Řízení letového provozu',
    category: 'Letectvo',
    requiredPracticeYears: 5,
    replacementDifficulty: 0.96,
    civilMarketAttractiveness: 0.84,
    capabilityImpact: 0.97,
    attritionRiskBaseline: 0.49,
    requiredCourseThemes: ['ATC postupy', 'Nouzové situace', 'Koordinace letů', 'Simulátor provozu']
  },
  {
    name: 'Pilotní příprava',
    category: 'Letectvo',
    requiredPracticeYears: 6,
    replacementDifficulty: 0.98,
    civilMarketAttractiveness: 0.93,
    capabilityImpact: 0.98,
    attritionRiskBaseline: 0.56,
    requiredCourseThemes: ['Typový výcvik', 'Taktické létání', 'CRM', 'Noční operace']
  },
  {
    name: 'Mechanizované jednotky',
    category: 'Pozemní síly',
    requiredPracticeYears: 3,
    replacementDifficulty: 0.72,
    civilMarketAttractiveness: 0.36,
    capabilityImpact: 0.87,
    attritionRiskBaseline: 0.31,
    requiredCourseThemes: ['Mechanizovaný boj', 'Taktika družstva', 'Bojová vozidla', 'Palebná podpora']
  },
  {
    name: 'Dělostřelecká podpora',
    category: 'Pozemní síly',
    requiredPracticeYears: 4,
    replacementDifficulty: 0.83,
    civilMarketAttractiveness: 0.34,
    capabilityImpact: 0.9,
    attritionRiskBaseline: 0.33,
    requiredCourseThemes: ['Řízení palby', 'Balistika', 'Pozorovatel', 'Koordinace podpory']
  },
  {
    name: 'Průzkumné jednotky',
    category: 'Pozemní síly',
    requiredPracticeYears: 4,
    replacementDifficulty: 0.86,
    civilMarketAttractiveness: 0.42,
    capabilityImpact: 0.92,
    attritionRiskBaseline: 0.38,
    requiredCourseThemes: ['Průzkumné postupy', 'Maskování', 'Senzory', 'Zpravodajské hlášení']
  },
  {
    name: 'Bojoví zdravotníci',
    category: 'Zdravotnictví',
    requiredPracticeYears: 3,
    replacementDifficulty: 0.88,
    civilMarketAttractiveness: 0.76,
    capabilityImpact: 0.91,
    attritionRiskBaseline: 0.45,
    requiredCourseThemes: ['TCCC', 'Evakuace raněných', 'Polní zdravotnictví', 'Trauma péče']
  },
  {
    name: 'Vojenské nemocniční kapacity',
    category: 'Zdravotnictví',
    requiredPracticeYears: 5,
    replacementDifficulty: 0.93,
    civilMarketAttractiveness: 0.88,
    capabilityImpact: 0.89,
    attritionRiskBaseline: 0.51,
    requiredCourseThemes: ['Urgentní medicína', 'Triáž', 'Polní nemocnice', 'Infekční režimy']
  },
  {
    name: 'Ženijní zabezpečení',
    category: 'Ženijní vojsko',
    requiredPracticeYears: 3,
    replacementDifficulty: 0.8,
    civilMarketAttractiveness: 0.61,
    capabilityImpact: 0.88,
    attritionRiskBaseline: 0.37,
    requiredCourseThemes: ['Mostní soupravy', 'Polní opevnění', 'Demolice', 'Průchodnost terénu']
  },
  {
    name: 'EOD pyrotechnici',
    category: 'Ženijní vojsko',
    requiredPracticeYears: 5,
    replacementDifficulty: 0.97,
    civilMarketAttractiveness: 0.72,
    capabilityImpact: 0.96,
    attritionRiskBaseline: 0.44,
    requiredCourseThemes: ['EOD postupy', 'IED rozpoznání', 'Robotické prostředky', 'Bezpečnostní zóny']
  },
  {
    name: 'CBRN specialisté',
    category: 'Chemické vojsko / CBRN',
    requiredPracticeYears: 4,
    replacementDifficulty: 0.91,
    civilMarketAttractiveness: 0.66,
    capabilityImpact: 0.94,
    attritionRiskBaseline: 0.42,
    requiredCourseThemes: ['Detekce CBRN', 'Dekontaminace', 'Ochranné prostředky', 'Odběr vzorků']
  },
  {
    name: 'Radiační a chemická detekce',
    category: 'Chemické vojsko / CBRN',
    requiredPracticeYears: 4,
    replacementDifficulty: 0.89,
    civilMarketAttractiveness: 0.64,
    capabilityImpact: 0.9,
    attritionRiskBaseline: 0.4,
    requiredCourseThemes: ['Radiační průzkum', 'Chemická analýza', 'Laboratorní postupy', 'Hlášení kontaminace']
  },
  {
    name: 'Vojenská policie',
    category: 'Vojenská policie',
    requiredPracticeYears: 3,
    replacementDifficulty: 0.76,
    civilMarketAttractiveness: 0.5,
    capabilityImpact: 0.78,
    attritionRiskBaseline: 0.34,
    requiredCourseThemes: ['Ochrana objektů', 'Dopravní služba', 'Vyšetřování incidentů', 'Force protection']
  },
  {
    name: 'Ochrana důležitých objektů',
    category: 'Vojenská policie',
    requiredPracticeYears: 3,
    replacementDifficulty: 0.79,
    civilMarketAttractiveness: 0.48,
    capabilityImpact: 0.82,
    attritionRiskBaseline: 0.35,
    requiredCourseThemes: ['Fyzická bezpečnost', 'Kontrola vstupu', 'Reakce na incident', 'Ochranné týmy']
  },
  {
    name: 'Instruktoři výcviku',
    category: 'Vzdělávání a výcvik',
    requiredPracticeYears: 5,
    replacementDifficulty: 0.84,
    civilMarketAttractiveness: 0.53,
    capabilityImpact: 0.86,
    attritionRiskBaseline: 0.36,
    requiredCourseThemes: ['Metodika výcviku', 'Hodnocení výcviku', 'Simulace', 'Mentoring']
  },
  {
    name: 'Simulační centra',
    category: 'Vzdělávání a výcvik',
    requiredPracticeYears: 4,
    replacementDifficulty: 0.82,
    civilMarketAttractiveness: 0.69,
    capabilityImpact: 0.83,
    attritionRiskBaseline: 0.39,
    requiredCourseThemes: ['Simulační technologie', 'Scénáře cvičení', 'AAR', 'Datové vyhodnocení']
  },
  {
    name: 'Personální plánování',
    category: 'Ekonomika/personál/právo',
    requiredPracticeYears: 3,
    replacementDifficulty: 0.68,
    civilMarketAttractiveness: 0.57,
    capabilityImpact: 0.74,
    attritionRiskBaseline: 0.32,
    requiredCourseThemes: ['Personální plánování', 'Systemizace', 'Analýza kapacit', 'Reporting']
  },
  {
    name: 'Rozpočtování a finance',
    category: 'Ekonomika/personál/právo',
    requiredPracticeYears: 4,
    replacementDifficulty: 0.73,
    civilMarketAttractiveness: 0.74,
    capabilityImpact: 0.75,
    attritionRiskBaseline: 0.38,
    requiredCourseThemes: ['Rozpočtové řízení', 'Kontrola výdajů', 'Veřejné zakázky', 'Finanční reporting']
  },
  {
    name: 'Právní služba',
    category: 'Ekonomika/personál/právo',
    requiredPracticeYears: 5,
    replacementDifficulty: 0.86,
    civilMarketAttractiveness: 0.81,
    capabilityImpact: 0.77,
    attritionRiskBaseline: 0.43,
    requiredCourseThemes: ['Služební právo', 'Operační právo', 'Smlouvy', 'Compliance']
  },
  {
    name: 'Zpravodajská analýza',
    category: 'Zpravodajství a analytika',
    requiredPracticeYears: 4,
    replacementDifficulty: 0.9,
    civilMarketAttractiveness: 0.7,
    capabilityImpact: 0.94,
    attritionRiskBaseline: 0.41,
    requiredCourseThemes: ['OSINT', 'Analytické metody', 'Hodnocení zdrojů', 'Briefing velení']
  },
  {
    name: 'Geoprostorová podpora',
    category: 'Zpravodajství a analytika',
    requiredPracticeYears: 3,
    replacementDifficulty: 0.78,
    civilMarketAttractiveness: 0.73,
    capabilityImpact: 0.84,
    attritionRiskBaseline: 0.39,
    requiredCourseThemes: ['GIS', 'Dálkový průzkum', 'Mapové produkty', 'Geodatabáze']
  },
  {
    name: 'Bezpilotní systémy',
    category: 'Pozemní síly',
    requiredPracticeYears: 3,
    replacementDifficulty: 0.88,
    civilMarketAttractiveness: 0.82,
    capabilityImpact: 0.93,
    attritionRiskBaseline: 0.46,
    requiredCourseThemes: ['UAS pilotáž', 'Senzorika', 'Bezpečnost provozu', 'Datové produkty']
  },
  {
    name: 'Elektronický boj',
    category: 'Spojovací vojsko',
    requiredPracticeYears: 5,
    replacementDifficulty: 0.95,
    civilMarketAttractiveness: 0.78,
    capabilityImpact: 0.97,
    attritionRiskBaseline: 0.48,
    requiredCourseThemes: ['EW plánování', 'Spektrální analýza', 'Rušení', 'Ochrana komunikací']
  }
] as const;

export const SPECIALTIES = SPECIALTY_PROFILES.map((profile) => profile.name);

export const CAPABILITY_DEFINITIONS = [
  { code: 'CAP-C2', name: 'Velení a řízení', domain: 'Operační schopnosti', strategicImportance: 0.96 },
  { code: 'CAP-CYBER', name: 'Kybernetická obrana', domain: 'Informační prostor', strategicImportance: 0.94 },
  { code: 'CAP-COMMS', name: 'Bezpečné spojení', domain: 'Informační prostor', strategicImportance: 0.92 },
  { code: 'CAP-MANEUVER', name: 'Manévr pozemních sil', domain: 'Pozemní síly', strategicImportance: 0.91 },
  { code: 'CAP-FIRES', name: 'Palebná podpora', domain: 'Pozemní síly', strategicImportance: 0.88 },
  { code: 'CAP-AIR', name: 'Vzdušné operace', domain: 'Letectvo', strategicImportance: 0.95 },
  { code: 'CAP-LOG', name: 'Logistická udržitelnost', domain: 'Podpora', strategicImportance: 0.9 },
  { code: 'CAP-MED', name: 'Zdravotnické zabezpečení', domain: 'Podpora', strategicImportance: 0.87 },
  { code: 'CAP-ENG', name: 'Ženijní zabezpečení', domain: 'Podpora', strategicImportance: 0.85 },
  { code: 'CAP-CBRN', name: 'CBRN ochrana', domain: 'Ochrana sil', strategicImportance: 0.86 },
  { code: 'CAP-FP', name: 'Ochrana sil a objektů', domain: 'Ochrana sil', strategicImportance: 0.82 },
  { code: 'CAP-TRAIN', name: 'Výcviková připravenost', domain: 'Příprava sil', strategicImportance: 0.84 },
  { code: 'CAP-INTEL', name: 'Zpravodajská podpora', domain: 'Informační převaha', strategicImportance: 0.93 },
  { code: 'CAP-ADMIN', name: 'Personální a právní podpora', domain: 'Správa zdrojů', strategicImportance: 0.72 }
] as const;

export const SPECIALTY_CAPABILITY_MAP: Record<string, string[]> = {
  'Kybernetická ochrana': ['CAP-CYBER', 'CAP-C2'],
  'Správa operačních systémů': ['CAP-CYBER', 'CAP-COMMS'],
  'Datová analytika velení': ['CAP-C2', 'CAP-INTEL'],
  'Spojovací systémy': ['CAP-COMMS', 'CAP-C2'],
  'Rádiové a satelitní spojení': ['CAP-COMMS'],
  'Řidiči těžké techniky': ['CAP-LOG'],
  'Logistika munice a materiálu': ['CAP-LOG', 'CAP-FIRES'],
  'Letečtí technici': ['CAP-AIR', 'CAP-LOG'],
  'Řízení letového provozu': ['CAP-AIR', 'CAP-C2'],
  'Pilotní příprava': ['CAP-AIR'],
  'Mechanizované jednotky': ['CAP-MANEUVER'],
  'Dělostřelecká podpora': ['CAP-FIRES', 'CAP-MANEUVER'],
  'Průzkumné jednotky': ['CAP-INTEL', 'CAP-MANEUVER'],
  'Bojoví zdravotníci': ['CAP-MED', 'CAP-MANEUVER'],
  'Vojenské nemocniční kapacity': ['CAP-MED'],
  'Ženijní zabezpečení': ['CAP-ENG', 'CAP-MANEUVER'],
  'EOD pyrotechnici': ['CAP-ENG', 'CAP-FP'],
  'CBRN specialisté': ['CAP-CBRN', 'CAP-FP'],
  'Radiační a chemická detekce': ['CAP-CBRN'],
  'Vojenská policie': ['CAP-FP'],
  'Ochrana důležitých objektů': ['CAP-FP'],
  'Instruktoři výcviku': ['CAP-TRAIN'],
  'Simulační centra': ['CAP-TRAIN', 'CAP-C2'],
  'Personální plánování': ['CAP-ADMIN'],
  'Rozpočtování a finance': ['CAP-ADMIN', 'CAP-LOG'],
  'Právní služba': ['CAP-ADMIN', 'CAP-FP'],
  'Zpravodajská analýza': ['CAP-INTEL', 'CAP-C2'],
  'Geoprostorová podpora': ['CAP-INTEL', 'CAP-MANEUVER'],
  'Bezpilotní systémy': ['CAP-INTEL', 'CAP-MANEUVER'],
  'Elektronický boj': ['CAP-COMMS', 'CAP-INTEL']
};

export const REGIONS = [
  'Praha',
  'Středočeský kraj',
  'Jihočeský kraj',
  'Plzeňský kraj',
  'Karlovarský kraj',
  'Ústecký kraj',
  'Liberecký kraj',
  'Královéhradecký kraj',
  'Pardubický kraj',
  'Vysočina',
  'Jihomoravský kraj',
  'Olomoucký kraj',
  'Zlínský kraj',
  'Moravskoslezský kraj'
] as const;

export const RISK_BANDS = ['low', 'medium', 'high', 'critical'] as const;
