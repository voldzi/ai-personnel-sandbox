# Security Guardrails

## Datová pravidla

- Nepoužívat reálná osobní, služební ani neveřejná data.
- Nepoužívat jména reálných osob.
- V UI zobrazovat syntetické identifikátory typu `SYN-00001`.
- AI providerům neposílat řádkové personální tabulky.
- Externí AI smí dostat jen agregace, výsledky scoring modelu, syntetické dokumenty a syntetické ukázkové výstupy.

## AI Gateway pravidla

- Všechna AI volání jdou přes backendovou `AiGatewayService`.
- Frontend neobsahuje ani nezískává `OPENAI_API_KEY`.
- Každý AI vstup musí obsahovat `syntheticData: true` a `demoMode: true`.
- Gateway odmítá vstupy s indikací reálných nebo neveřejných dat, například `rodné číslo`, `osobní číslo`, `ISSP export`, `utajované`, `neveřejné údaje`, `skutečná osoba`.
- Gateway omezuje maximální velikost AI payloadu přes `AI_MAX_PROMPT_CHARS`.
- Každý AI výstup obsahuje upozornění na syntetická data a nesmí být formulován jako rozhodnutí o konkrétní osobě.
- AI endpointy mají rate limit 30 dotazů za hodinu na uživatele.

## UI pravidla

- Na hlavních obrazovkách je uvedeno, že jde o syntetická data.
- Na stránkách s AI výstupem je badge: `Syntetická data | Demo AI výstup | Není automatizované rozhodnutí`.
- Pokud je aktivní mock provider, AI stránky ukazují informaci: `Externí AI není aktivní. Aplikace používá mock AI provider.`
- Stav provideru a modelu je viditelný jen administrátorovi v admin části.

## API a autentizace

- Všechny aplikační endpointy kromě `POST /api/auth/login` vyžadují platnou session.
- Session je uložena v podepsané cookie `sandbox_session` s `HttpOnly`, `SameSite=Lax`, expirací a `Secure` v produkčním režimu.
- JWT ani session token se neukládají do `localStorage`.
- Hesla se ukládají pouze jako hash, nikdy v plaintextu.
- Login má rate limit 5 neúspěšných pokusů za 15 minut na kombinaci IP + email.
- Admin operace mají rate limit 60 operací za hodinu.
- CORS je omezený na lokální vývojové originy a `APP_PUBLIC_URL`.
- Backend i frontend nastavují základní bezpečnostní hlavičky: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` a `Content-Security-Policy`.

## Role

- `ADMIN` může spravovat uživatele, používat AI, simulace a administrativní funkce.
- `DEMO_USER` může používat dashboardy, AI asistenta, simulace a reporty.
- `VIEWER` má pouze čtecí přístup k dashboardům a reportům.

## Produkční doporučení

- Vypnout `synchronize: true` a používat migrace.
- Vynutit silnější rotaci session secretu a inicializační admin heslo mimo repozitář.
- Nastavit HTTPS a `NODE_ENV=production`, aby cookie měla `Secure`.
- Zavést perzistentní rate limiting mimo paměť procesu.
- Pravidelně revidovat guardrail fráze a auditní exporty.
