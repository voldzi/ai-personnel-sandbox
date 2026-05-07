# Synthetic Data Model

## Entity

- `Employee` — anonymizovaný syntetický profil se syntetickým ID, regionem, odborností, úrovní, historií a kurzy.
- `Position` — služební místo s regionem, odborností, kritičností, obsazeností a požadovanými kurzy.
- `Unit` — syntetický útvar kombinující region a odbornost.
- `Course` — syntetický vzdělávací kurz.
- `RecruitmentCampaign` — syntetická náborová kampaň.
- `AttritionRisk` — výsledek transparentního scoringu fluktuace.
- `VacancyAnalysis` — výsledek scoringu neobsazenosti.
- `ScenarioSimulation` — uložený scénář a výsledek.
- `SpecialtyProfile` — profil armádní odbornosti s požadovanou praxí, náhraditelností, civilní atraktivitou a dopadem na schopnosti.
- `Capability` — agregovaná schopnost, například velení a řízení, kybernetická obrana nebo vzdušné operace.
- `UnitCapability` — vazba syntetického útvaru na schopnost.
- `CapabilityRisk` — agregovaný výpočet rizika schopnosti podle obsazení, fluktuace a strategické důležitosti.
- `SyntheticDocument` — syntetický dokument a volitelný výsledek vytěžení.
- `AiAuditLog` — kompaktní audit AI volání v tabulce `ai_audit_log`, bez ukládání celého promptu.

## Seed

Seed používá vlastní deterministický PRNG. Výchozí hodnota je `20260507`, lze ji změnit proměnnou `SEED_VALUE`.

Seed vytváří:

- 10 000 syntetických osob,
- 12 500 služebních míst,
- 30 odborností,
- 14 regionů,
- 420 syntetických útvarů,
- 5 let syntetické kariérní historie,
- syntetický katalog kurzů,
- 5 let syntetických náborových kampaní,
- armádní odbornosti napříč IT, spojovacím vojskem, logistikou, letectvem, pozemními silami, zdravotnictvím, ženijním vojskem, CBRN, vojenskou policií, výcvikem, správou a zpravodajstvím,
- capability katalog a vazby útvarů na schopnosti,
- syntetické dokumenty pro document intelligence demo.

## Scoring pravidla

### `attritionRisk12m`

Základní riziko je navýšeno podle:

- krátké nebo velmi dlouhé tenure fáze,
- kariérní stagnace,
- training gap,
- workload indexu,
- omezení mobility,
- pozdní kariérní fáze,
- potřeby výkonové podpory.

### `attritionRisk24m`

Odvozeno z `attritionRisk12m` lineárním navýšením a ořezem do intervalu 0 až 1.

### `vacancyCriticalityScore`

Kombinuje:

- kritičnost místa,
- délku neobsazenosti,
- training gap,
- nízkou efektivitu náboru,
- mission-critical příznak.

### `trainingGapScore`

Poměr chybějících požadovaných kurzů k celkovému počtu požadovaných kurzů.

### `careerStagnationScore`

Zohledňuje růst rank levelu a rozmanitost rolí v pětileté historii.

### `recruitmentEffectivenessScore`

Kombinuje poměr hires/applicants a retainedAfter12m/hires.

### `capabilityRisk`

Kombinuje:

- personální readiness syntetického útvaru,
- exposure score z neobsazenosti a fluktuačního rizika,
- strategickou důležitost schopnosti.

Výpočet slouží pouze pro demo převodu personálních dat na schopnostní pohled.
