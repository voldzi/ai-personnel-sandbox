# Architecture

## Komponenty

- `apps/web` — Next.js frontend v TypeScriptu.
- `apps/api` — NestJS backend API v TypeScriptu.
- PostgreSQL — lokální databáze pro syntetická data.
- Docker Compose — lokální spuštění celé aplikace.

## Lokální služby

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:3001/api`
- PostgreSQL: `localhost:5432`

## Backend moduly

- `AuthModule` poskytuje lokální přihlášení, HttpOnly session cookie a role-based access control.
- `AdminModule` poskytuje správu lokálních demo uživatelů pro administrátora.
- `AnalyticsModule` poskytuje dashboardová a scénářová API.
- `AiModule` poskytuje AI asistenta přes `AiProvider`.
- `ReportModule` generuje management report nad agregacemi.
- `DocumentsModule` poskytuje Synthetic Document Intelligence pro syntetické dokumenty.
- `AutoSeedService` při prázdné databázi vytvoří deterministický seed.

## Nové demo endpointy

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/auth/change-password`
- `GET /api/admin/users`
- `POST /api/admin/users`
- `GET /api/analytics/general-briefing`
- `GET /api/analytics/capabilities`
- `POST /api/ai/briefing`
- `GET /api/ai/audit`
- `GET /api/documents/synthetic`
- `POST /api/documents/extract`

## Databáze

NestJS používá TypeORM se `synchronize: true`, protože jde o MVP sandbox. Produkční varianta by měla používat řízené migrace.

Autentizace používá tabulky `users` a `auth_audit_log`. Hesla jsou hashovaná pomocí bcrypt, session je uložená v podepsané HttpOnly cookie a role jsou `ADMIN`, `DEMO_USER`, `VIEWER`.
