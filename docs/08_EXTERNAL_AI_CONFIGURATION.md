# External AI Configuration

## Mock provider

Výchozí a bezpečný režim pro lokální demo:

```bash
AI_PROVIDER=mock
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini
AI_REQUEST_TIMEOUT_MS=30000
AI_MAX_PROMPT_CHARS=24000
AI_AUDIT_ENABLED=true
AI_SYNTHETIC_ONLY=true
```

Mock provider nevolá externí službu. Vrací deterministické manažerské odpovědi nad agregovanou syntetickou analytikou.

## OpenAI provider

Pro zapnutí externí AI nastavte pouze na backendu:

```bash
AI_PROVIDER=openai
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4.1-mini
AI_REQUEST_TIMEOUT_MS=30000
AI_MAX_PROMPT_CHARS=24000
AI_AUDIT_ENABLED=true
AI_SYNTHETIC_ONLY=true
```

`OPENAI_API_KEY` se nesmí předávat do frontendového buildu a nesmí mít prefix `NEXT_PUBLIC_`.

Pokud `AI_PROVIDER=openai` a `OPENAI_API_KEY` chybí, backend použije mock fallback a admin UI zobrazí důvod. Aplikace se neshodí nekontrolovanou chybou.

## Povolená data pro externí AI

- agregované KPI,
- top rizika a příčiny,
- agregované regiony a odbornosti,
- výsledky scoring modelu,
- výsledky what-if scénářů,
- syntetické dokumenty vložené v demo režimu.

## Zakázaná data pro externí AI

- reálné osobní údaje,
- rodná čísla nebo osobní čísla,
- reálné služební údaje,
- neveřejné nebo utajované údaje,
- exporty interních systémů,
- kompletní databázový dump,
- hesla, session tokeny a API klíče.

## Auditní log

Tabulka `ai_audit_log` ukládá:

- kdo volání spustil (`user_id`),
- kdy (`created_at`),
- provider/model,
- use-case,
- hash promptu,
- stručné shrnutí vstupu,
- příznaky `synthetic_data_flag` a `demo_mode_flag`,
- stav odpovědi,
- token usage a odhad nákladu, pokud je dostupný,
- chybovou zprávu při odmítnutí nebo selhání.

Audit neukládá celý prompt ani velké datové bloky.

## Limit

Tato aplikace není produkční HR systém a nesmí být použita k rozhodování o osobách. Je to demonstrační sandbox nad syntetickými armádními personálními daty.
