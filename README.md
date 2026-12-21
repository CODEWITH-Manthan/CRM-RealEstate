# BuildCore CRM & ERP — Real Estate Construction Agency

Full MERN + TypeScript monorepo scaffolded from [PRD.md](./PRD.md), [TRD.md](./TRD.md), [DATABASE.md](./DATABASE.md), and the Stitch UI designs in `stitch_real_estate_construction_crm/` (preserved untouched as reference).

## Architecture

```text
├── client/                  # React 18 + TypeScript + Vite + Tailwind CSS + Recharts
│   └── src/
│       ├── app/             # Providers, ThemeContext (fixed .dark toggle), AuthContext
│       ├── components/      # Shared UI primitives & collapsible Slate Charcoal AppShell
│       ├── features/        # All 11 Stitch-matched screens + placeholder routes
│       ├── lib/             # API client, INR formatting, constants, isolated preview data
│       └── routes/          # React Router routes with role-aware navigation
├── server/                  # Node.js + Express + Mongoose + TypeScript + Zod
│   ├── src/
│   │   ├── config/          # Zod-validated env, MongoDB connector, redacted Pino logger
│   │   ├── integrations/    # Provider adapter boundaries (payment, WhatsApp, Instagram, etc.)
│   │   ├── jobs/            # Background jobs placeholder
│   │   ├── middleware/      # Request ID, Zod validate, JWT/RBAC/scope, central error handler
│   │   ├── models/          # Mongoose models (integer paise, append-only AuditLog & JournalEntry)
│   │   ├── modules/         # health, auth, users/roles, audit (read-only), domain routes, webhooks
│   │   └── utils/           # Integer-paise money helpers, constants, AppError, apiResponse
│   └── tests/               # Vitest unit tests (money, journal balance, RBAC, maker-checker)
├── stitch_real_estate_construction_crm/  # Original Stitch HTML export & design doc (reference)
├── .env.example             # Safe placeholder env names
├── AGENTS.md / PRD.md / TRD.md / DATABASE.md
```

## Quick Start

1. Copy `.env.example` to `server/.env` and update `MONGODB_URI`, `ACCESS_TOKEN_SECRET`, and `REFRESH_TOKEN_SECRET`.
2. Install dependencies:
   ```bash
   npm --prefix server install
   npm --prefix client install
   ```
3. Run development servers (separate terminals):
   ```bash
   npm run dev:server   # http://localhost:5000/api/v1/health
   npm run dev:client   # http://localhost:5173
   ```
4. Build, typecheck, and test:
   ```bash
   npm run typecheck
   npm run test
   npm run build
   ```

## Key Guardrails Implemented
- **Integer paise** monetary representation across server schemas & `server/src/utils/money.ts` (no floating-point math).
- **Double-entry journal balancing** and blocked hard-deletes on `JournalEntry`.
- **Append-only `AuditLog`** model with read-only API (`GET /api/v1/audit-logs`).
- **Server-side RBAC, data scoping, maker-checker, and hierarchy limits** (`1` Super Admin, max `3` Admins pending business sign-off).
- **No fabricated production auth or live integrations:** webhook endpoints return `501` until provider credentials/signature secrets are configured. Frontend sample rows are isolated in `client/src/lib/previewData.ts` with a visible preview banner.

## Open Business Decisions
See `PRD.md` §11 and `TRD.md` §21 before enabling production financial posting, tax calculations (GST/TDS/retention), approval thresholds, or external provider integrations.
