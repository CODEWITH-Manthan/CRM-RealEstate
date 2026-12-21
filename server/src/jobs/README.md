# Background Jobs

Per `TRD.md` §13.3, retryable and idempotent background jobs will live here:
- Follow-up reminders & overdue alerts
- Quotation expiry reminders
- Invoice due/overdue reminders
- Low-stock & document expiry alerts
- Payment status & settlement reconciliation
- Scheduled report exports

Configure a database-backed queue or BullMQ/Redis worker before enabling scheduled runs.
