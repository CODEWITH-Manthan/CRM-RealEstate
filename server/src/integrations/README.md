# External Integrations (Adapters)

Per `TRD.md` §10 and `AGENTS.md` §11, all external services live behind provider-specific adapters in this directory:

- **Payment Gateway** (Razorpay / Cashfree / PayU — pending business selection)
- **WhatsApp Business Cloud API** (templates, opt-in tracking, signed webhooks)
- **Instagram / Meta Graph API** (DMs, lead capture, signed webhooks)
- **Cloud Telephony** (call logs, recordings with strict role-based access)
- **Email / SMS** (SMTP or transactional provider)
- **Object Storage** (S3-compatible private bucket with short-lived signed URLs)

> No live credentials or mocked production integrations are configured in this scaffold. Webhook routes currently return `501` until provider accounts and signature verification secrets are configured.
