# AGENTS.md
## Instructions for AI Coding Agents and Contributors

This file defines how coding agents should work in this repository. Follow it together with the product and technical documents before changing code.

---

## 1. Read the project documents first

Before implementing or modifying a feature, read:

1. `PRD.md` — product goals, scope, user workflows, priorities and acceptance criteria.
2. `TRD.md` — architecture, stack, API conventions, module boundaries, security and implementation approach.
3. `DATABASE.md` — collections, relationships, indexes and data integrity rules.
4. This file — coding, testing and collaboration rules.

If a required document is missing or conflicts with another document, stop and report the conflict. Do not invent business behavior to fill gaps.

**Source-of-truth order**
- Business scope and expected user behavior: approved BRD / `PRD.md`.
- Technical architecture and implementation conventions: `TRD.md`.
- Database shape and data integrity: `DATABASE.md`.
- Repository-specific implementation rules: `AGENTS.md`.

If the BRD, PRD, TRD or database design conflict, explain the conflict and ask for a decision. Do not silently rewrite requirements.

## 2. Project context

This is a MERN application for an Indian real estate construction agency.

- Frontend: React.
- Backend: Node.js and Express.
- Database: MongoDB with Mongoose.
- Currency: INR.
- Tax context: GST and applicable TDS.
- Product: CRM + ERP with finance/accounting as the core.
- Main business flow: enquiry → lead → follow-up/site visit → quotation → customer/project → milestone invoice → payment → accounting → project cost/profitability.

Use the stack and architecture already documented in `TRD.md`. Do not introduce a second backend, database or frontend framework without approval.

## 3. Before writing code

For every task:

1. Identify the affected module(s) and user roles.
2. Read the relevant PRD acceptance criteria.
3. Inspect existing code and follow established patterns before creating new files.
4. Check whether the required model, API, validation, permission and tests already exist.
5. Write a short implementation plan for multi-file or cross-module changes.
6. Identify migrations, indexes, environment variables and integrations affected.
7. Ask a concise question if a business rule is ambiguous or not specified.

Do not start by generating an entire application when the request is for one module or feature. Implement the smallest complete vertical slice.

## 4. General coding standards

- Prefer TypeScript if the existing repository uses it. If the repository is JavaScript, remain consistent; do not migrate languages as part of an unrelated feature.
- Use clear, descriptive names and small, focused functions.
- Keep controllers thin. Put business rules in service/domain layers.
- Keep database access in models/repositories/services according to existing project conventions.
- Validate all external input on the server.
- Use shared constants/enums for statuses and permission codes.
- Avoid duplicated calculations and business rules.
- Avoid `any`, unsafe casts and broad catch blocks where TypeScript is used.
- Do not add dependencies unless needed; explain why a new dependency is required.
- Do not commit generated build output, secrets, local databases or uploaded customer data.
- Keep code formatted and lint-clean according to repository configuration.
- Do not rename or restructure unrelated files.

## 5. Backend rules

- All protected routes must use authentication and authorization middleware.
- Enforce permissions on the server; hiding a button in React is not access control.
- Validate request params, query strings and bodies using the project's validation library.
- Use consistent API response/error conventions from `TRD.md`.
- Return appropriate HTTP status codes; do not return stack traces or secrets to clients.
- Use async error handling and central error middleware.
- Never trust client-supplied totals, tax amounts, approval status, role, owner, journal lines or payment status.
- Derive the acting user from the authenticated session/token, not from a client-provided `createdBy`.
- Apply department, ownership and project scoping in database queries.
- Prevent mass assignment: allowlist writable fields.
- Use pagination and filtering for list endpoints.
- Avoid N+1 query patterns and unbounded collection reads.
- Add indexes for demonstrated query patterns, not speculatively for every field.
- Use transactions for multi-document financial/inventory operations where supported.
- Make retryable operations idempotent.

## 6. Financial rules — critical

Financial correctness takes priority over convenience.

1. Use the single monetary representation defined in `DATABASE.md` (integer paise or Decimal128); never use binary floating-point arithmetic for money.
2. Recalculate totals on the server.
3. Journal entries must balance: total debits equal total credits.
4. Posted financial transactions must never be hard-deleted.
5. Correct posted records through approved reversal/correction entries with a reason.
6. Invoice numbers must be allocated atomically and never reused.
7. Do not post a payment based only on a browser redirect. Verify gateway status server-side and validate webhook signatures.
8. Process gateway events idempotently; duplicate callbacks must not create duplicate receipts or journals.
9. Enforce maker-checker: the creator cannot approve their own payment, refund, journal entry or payroll run.
10. Enforce amount-based approval policies from configuration; never invent thresholds.
11. Respect locked financial periods.
12. Preserve source-document references and audit history for generated journal entries.
13. Draft or unapproved records must not affect posted financial reports.
14. Do not invent GST, TDS, retention or journal-posting rules. If accountant-approved rules are not documented, implement a clearly isolated configurable placeholder only when requested, otherwise ask for clarification.

## 7. Security and privacy rules

- Never hard-code credentials, API keys, JWT secrets, gateway keys or passwords.
- Use `.env` for local configuration and provide `.env.example` with placeholder names only.
- Never log passwords, access tokens, refresh tokens, 2FA secrets, gateway secrets, full bank details or full identity numbers.
- Hash passwords; never store plaintext passwords.
- Encrypt sensitive fields such as bank details and gateway credentials using the approved server-side key-management approach.
- Apply field-level access control for salary, bank details, customer identity documents, quotation margins and call recordings.
- Use short-lived authorised file access; do not expose permanent public URLs for private documents.
- Protect against injection, XSS, CSRF where relevant, brute force, insecure direct object references and unsafe file uploads.
- Use HTTPS in deployed environments, secure cookie settings where cookies are used, Helmet/security headers, rate limiting and strict CORS.
- Record login, sensitive-data access, edits, approvals and important financial actions in append-only audit logs.
- Never provide an API route to edit or delete audit logs.
- Respect customer consent/opt-in for WhatsApp and other communications.

## 8. Frontend rules

- Build responsive pages for desktop and mobile site usage.
- Use the existing component system and design tokens; do not create inconsistent one-off styling.
- Keep API calls in the project's API/service layer, not scattered through components.
- Use loading, empty, error and success states for every data-driven screen.
- Validate forms for usability, but remember server validation is authoritative.
- Disable or hide actions the user cannot perform, while still relying on backend authorization.
- Do not display internal quotation costs/margins to customer-facing users.
- Mask sensitive values unless the current user has explicit permission.
- Confirm destructive or irreversible actions and require a reason where the business rules require one.
- Use accessible labels, keyboard navigation and clear validation messages.
- Paginate long tables; do not load every record at once.
- Do not fabricate dashboard metrics or placeholder business records in production views.

## 9. API and data contracts

- Follow the route naming, response format, pagination, filtering and error format in `TRD.md`.
- Keep request/response DTOs separate from raw Mongoose documents.
- Do not return password hashes, secrets, internal metadata or restricted fields.
- Update API documentation when routes or schemas change.
- Keep status values stable and documented.
- Treat public API changes as contract changes; update frontend consumers and tests together.
- Use explicit projections and serializers for sensitive data.

## 10. Database and schema changes

- Follow `DATABASE.md` for collection names, relationships and invariants.
- Define schema validation, required fields, enums and indexes in Mongoose.
- Use references for independently managed entities; embed only bounded snapshots/value objects.
- Store historical snapshots on issued quotations, invoices and purchase orders.
- Never mutate issued quotation revisions or posted financial history in place.
- Add or modify indexes deliberately and document the reason.
- Provide migration/backfill scripts for data-shape changes.
- Migration scripts must be repeatable or safely guarded, with a dry-run option for risky changes.
- Do not delete or rename persisted fields without a migration and compatibility plan.
- Use MongoDB transactions for operations that must commit together, where supported by the deployment topology.

## 11. Integrations

- Keep WhatsApp, Instagram, telephony, email, SMS and payment gateway code behind provider/service adapters.
- Do not assume credentials or API access exist.
- Verify webhook signatures and provider event authenticity.
- Store provider event identifiers and enforce idempotency.
- Handle retries, timeouts, rate limits and provider failures.
- Do not treat a sent message as delivered unless provider status confirms it.
- Do not store payment card data.
- Do not hard-code one provider's assumptions into core business entities.
- Clearly mark integration stubs and do not present mocked behavior as a live integration.

## 12. Testing requirements

For each feature, add tests appropriate to its risk:

- Unit tests for business calculations, validation and permission decisions.
- API/integration tests for routes, database behavior and authorization.
- Frontend tests for important forms, tables and state transitions where test setup exists.
- End-to-end tests for critical user workflows where feasible.

Always test:
- Unauthenticated access is rejected.
- Authenticated but unauthorized access is rejected.
- Record ownership/department/project scoping is enforced.
- Invalid input is rejected.
- Duplicate requests/webhooks do not duplicate side effects.
- Financial totals and journal balancing are correct.
- Maker-checker prevents self-approval.
- Posted records cannot be hard-deleted.
- Sensitive fields are absent for unauthorised users.

Never weaken or remove a test merely to make a change pass. If a test is obsolete, explain why and replace it with coverage for the new behavior.

## 13. Required workflow for financial or permission changes

Before changing finance, authentication, RBAC, audit or payment code:

1. Identify the affected business rule in PRD/TRD/DATABASE.
2. Identify all related APIs, models, reports and integrations.
3. Add or update tests before/with implementation.
4. Check backward compatibility and migration impact.
5. Verify both allowed and denied access paths.
6. Summarise the exact behavior changed and any remaining business decision.

Do not make speculative accounting or tax decisions.

## 14. Git and collaboration

- Work on a feature branch; do not push directly to the protected/default branch unless explicitly asked.
- Use focused commits with meaningful messages.
- Do not overwrite another contributor's work.
- Before editing a file, inspect its current state and local changes.
- Avoid broad formatting changes unrelated to the task.
- Never run destructive Git commands (`reset --hard`, forced checkout, force push, mass deletion) without explicit approval.
- Do not commit `.env`, credentials, private keys, database dumps or real customer data.
- Keep pull requests small and describe behavior, tests and migration impact.

## 15. Environment and setup

- Read the existing `README.md`, package scripts and `.env.example` before running commands.
- Do not assume ports, database names or environment variables; inspect project configuration.
- Do not replace existing package scripts without checking how the team runs the app.
- Keep local setup reproducible.
- Add new required environment variables to `.env.example` with safe placeholder values and document them.
- Do not print environment variable values or secrets in logs/output.

## 16. Definition of done

A task is complete only when:
- The implementation matches the PRD acceptance criteria.
- It follows TRD architecture and DATABASE invariants.
- Authorization and data scoping are enforced server-side.
- Loading, empty, error and success states are handled where applicable.
- Relevant tests pass; new tests cover the new behavior.
- Lint/type checks/build pass where configured.
- API docs and database docs are updated when contracts/schema changed.
- No secrets, debug code or unrelated changes are introduced.
- Any unresolved business decisions, assumptions or limitations are clearly reported.

## 17. How to respond after completing a task

When reporting completion, provide:
1. What was implemented.
2. Main files created/modified.
3. API routes or database changes, if any.
4. Tests and commands run, with actual results.
5. Assumptions or business decisions still required.
6. Any known limitations.

Do not claim a feature is complete, tested, secure or integrated unless the relevant work was actually performed and verified.
