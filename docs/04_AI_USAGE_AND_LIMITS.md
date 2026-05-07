# AI Usage and Limits

## Architektura

Všechna AI volání jdou přes backendovou `AiGatewayService`. Frontend nikdy nevolá OpenAI přímo a nikdy nedostává `OPENAI_API_KEY`.

Backend používá abstrakci:

- `AiProvider`
- `OpenAiProvider`
- `MockAiProvider`

Provider rozhraní podporuje use-casy:

- `generateManagementBriefing`
- `analyzeVacancyDrivers`
- `explainAttritionRisk`
- `recommendPersonnelActions`
- `simulateScenarioExplanation`
- `extractSyntheticDocumentData`
- `answerAnalyticalQuestion`

## Konfigurace provideru

Výchozí lokální režim:

```bash
AI_PROVIDER=mock
```

Externí OpenAI provider:

```bash
AI_PROVIDER=openai
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4.1-mini
AI_REQUEST_TIMEOUT_MS=30000
AI_MAX_PROMPT_CHARS=24000
AI_AUDIT_ENABLED=true
AI_SYNTHETIC_ONLY=true
```

Pokud je nastaveno `AI_PROVIDER=openai`, ale chybí `OPENAI_API_KEY`, aplikace nespadne. Backend bezpečně přepne na `MockAiProvider` a admin UI zobrazí fallback důvod.

## Vstupy do AI

AI Gateway předává provideru jen:

- agregace dashboardů,
- výsledky transparentního scoring modelu,
- syntetické ukázkové dokumenty,
- výstupy what-if scénářů,
- syntetické nebo agregované capability risk signály.

AI Gateway nepředává:

- kompletní databázový dump,
- řádkové personální tabulky,
- reálné osobní údaje,
- reálné útvary nebo služební místa,
- neveřejné, služební nebo utajované údaje,
- session tokeny, hesla ani API klíče.

Každý AI požadavek musí obsahovat `syntheticData: true` a `demoMode: true`. Bez těchto příznaků gateway požadavek odmítne.

## System prompt

Externí AI dostává jednotný system prompt, který explicitně stanovuje:

- pracuje se výhradně syntetickými armádními personálními daty,
- nesmí tvrdit, že jde o reálné osoby, útvary nebo údaje Ministerstva obrany,
- nesmí prezentovat výstup jako automatizované rozhodnutí,
- musí odpovídat profesionálně a česky,
- každý výstup musí obsahovat upozornění na syntetická demonstrační data.

## Strukturované výstupy

Kde je to vhodné, provider vrací JSON objekt:

- `ManagementBriefingOutput`
- `VacancyDriverAnalysisOutput`
- `AttritionExplanationOutput`
- `PersonnelActionRecommendationOutput`
- `ScenarioExplanationOutput`
- `SyntheticDocumentExtractionOutput`
- `AnalyticalQuestionOutput`

Backend výstup validuje a doplní `syntheticDataNotice`, pokud by ho provider nevrátil.

## Audit

AI audit se ukládá do `ai_audit_log`:

- `id`
- `user_id`
- `created_at`
- `provider`
- `model`
- `use_case`
- `prompt_hash`
- `input_summary`
- `synthetic_data_flag`
- `demo_mode_flag`
- `response_status`
- `token_input_count`
- `token_output_count`
- `estimated_cost`
- `error_message`

Audit záměrně neukládá celý prompt ani celé datové bloky. Ukládá hash a stručné shrnutí vstupu. Audit vzniká pro úspěšné volání i pro odmítnutí guardrailem.

## Omezení

AI výstupy nejsou automatizované personální rozhodnutí. Slouží pouze jako manažerská a analytická demonstrace nad deterministickými syntetickými daty.
