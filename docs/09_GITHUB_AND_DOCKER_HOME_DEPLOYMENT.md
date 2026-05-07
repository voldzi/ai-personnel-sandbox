# GitHub and docker.home.cz Deployment

## Příprava repozitáře

1. Zkontrolovat, že se necommitují tajné hodnoty:

```bash
rg "sk-|OPENAI_API_KEY=.*[^=]|\bAUTH_SESSION_SECRET=.*change" .
```

2. Vytvořit lokální git repozitář, pokud ještě neexistuje:

```bash
git init
git add .
git commit -m "Initial AI Personnel Sandbox demo"
```

3. Vytvořit prázdný privátní GitHub repozitář a přidat remote:

```bash
git remote add origin git@github.com:<org-or-user>/ai-personnel-sandbox.git
git branch -M main
git push -u origin main
```

Repozitář by měl být pro internetové demo privátní nebo řízený přes omezený přístup.

## Konfigurace pro docker.home.cz

Na cílovém hostu vytvořit adresář, například:

```bash
mkdir -p /opt/ai-personnel-sandbox
cd /opt/ai-personnel-sandbox
git clone git@github.com:<org-or-user>/ai-personnel-sandbox.git .
```

Vytvořit `.env` pouze na serveru:

```bash
AUTH_SESSION_SECRET=<min-32-random-chars>
INITIAL_ADMIN_EMAIL=<admin-email>
INITIAL_ADMIN_PASSWORD=<strong-initial-password>
INITIAL_ADMIN_DISPLAY_NAME=<display-name>
APP_PUBLIC_URL=https://docker.home.cz
NODE_ENV=production

AI_PROVIDER=mock
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini
AI_REQUEST_TIMEOUT_MS=30000
AI_MAX_PROMPT_CHARS=24000
AI_AUDIT_ENABLED=true
AI_SYNTHETIC_ONLY=true
```

Pro externí AI změnit pouze na serveru:

```bash
AI_PROVIDER=openai
OPENAI_API_KEY=sk-...
```

Nikdy necommitovat `.env`.

## Spuštění

```bash
docker compose pull
docker compose up --build -d
docker compose ps
```

První start vytvoří seed 10 000 syntetických osob a 12 500 syntetických služebních míst.

## Reverse proxy

Reverse proxy pro `docker.home.cz` musí směrovat:

- web: `http://127.0.0.1:3000`
- API je volané frontendem přes veřejný origin nebo podle provozního nastavení `NEXT_PUBLIC_API_URL`.

Pro produkční HTTPS je nutné:

- nastavit `NODE_ENV=production`,
- používat HTTPS, aby session cookie měla `Secure`,
- nastavit `APP_PUBLIC_URL=https://docker.home.cz`,
- omezit přístup přes firewall jen na potřebné porty.

## Smoke test po nasazení

```bash
curl -I https://docker.home.cz/login
curl -I https://docker.home.cz/general-briefing
docker compose logs api --tail=100
```

V prohlížeči ověřit:

1. bez přihlášení nelze otevřít dashboard,
2. admin se přihlásí,
3. `/admin` ukazuje AI Gateway status,
4. `General Briefing` vygeneruje briefing,
5. AI výstup obsahuje demo/syntetické upozornění,
6. `ai_audit_log` obsahuje auditní záznam bez celého promptu.

## Údržba

Aktualizace aplikace:

```bash
cd /opt/ai-personnel-sandbox
git pull --ff-only
docker compose up --build -d
docker compose logs api --tail=100
```

Zálohování databáze pro demo:

```bash
docker compose exec db pg_dump -U sandbox personnel_sandbox > personnel_sandbox_demo.sql
```

Tato záloha obsahuje pouze syntetická data.
