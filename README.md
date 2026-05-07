# AI Personnel Sandbox

Demonstrační Next.js + NestJS + PostgreSQL aplikace nad deterministickými syntetickými armádními personálními daty.

## Spuštění

```bash
npm install
docker compose up
```

Frontend běží na `http://localhost:3000`, API na `http://localhost:3001/api`.

Backend při prázdné databázi automaticky vytvoří seed: 10 000 syntetických osob a 12 500 služebních míst.

Lokální demo je chráněné přihlášením. Výchozí admin pro Docker Compose je:

- email: `admin@example.com`
- heslo: `AdminDemo123!`

Pro internetové nasazení nastavte vlastní `AUTH_SESSION_SECRET`, `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD`, `INITIAL_ADMIN_DISPLAY_NAME` a `APP_PUBLIC_URL`.

Wow demo obsahuje:

- generálský briefing dashboard na `/general-briefing`,
- capability risk nad syntetickými útvary,
- what-if simulaci pro nábor, kurzy, retenci, přesuny a priority,
- Synthetic Document Intelligence na `/documents`,
- audit AI použití na `/api/ai/audit`.

## Ruční seed

```bash
npm run seed
```

Seed je deterministický. Výchozí hodnota je `20260507`, změnit ji lze přes `SEED_VALUE`.

## AI provider

Bez API klíče běží `MockAiProvider`. Pro externí AI nastavte:

```bash
AI_PROVIDER=openai
OPENAI_API_KEY=...
OPENAI_MODEL=gpt-4.1-mini
AI_REQUEST_TIMEOUT_MS=30000
AI_MAX_PROMPT_CHARS=24000
AI_AUDIT_ENABLED=true
AI_SYNTHETIC_ONLY=true
```

AI dostává jen agregované syntetické výstupy, ne kompletní personální tabulky.
API klíč zůstává pouze na backendu v `OPENAI_API_KEY`; frontend s ním nikdy nepracuje.
Pokud je `AI_PROVIDER=openai` bez klíče, backend bezpečně použije mock fallback.
