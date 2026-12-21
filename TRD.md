# Technical Requirements Document (TRD)

## Integrated CRM & ERP for a Real Estate Construction Agency

  Document field      Details
  ------------------- ---------------------------------------------------
  Document            Technical Requirements Document
  Version             1.0
  Status              Initial technical baseline for development
  Business domain     Real estate and construction
  Application type    Web-based, responsive CRM + ERP
  Primary stack       MongoDB, Express.js, React.js, Node.js
  Currency / locale   INR, India
  Tax context         GST and applicable TDS workflows
  Source              Business Requirements Document (BRD), version 0.1

------------------------------------------------------------------------

## 1. Purpose and scope

This document translates the business requirements in the supplied BRD
into a technical implementation plan for a MERN-stack application. It
defines the proposed architecture, modules, data model, API conventions,
access control, integrations, quality requirements and delivery phases.

The application will provide one system to manage the business journey:

**Enquiry → Lead qualification → Follow-up / site visit → Quotation →
Customer and project creation → Milestone invoice → Payment → Accounting
entry → Project cost and profitability reporting.**

The system will also support construction operations, procurement,
inventory, vendors, contractors, HR and payroll workflows.

### 1.1 Core objectives

1.  Capture and track enquiries from phone, WhatsApp, Instagram, website
    forms, walk-ins and referrals.
2.  Manage lead assignment, pipeline stages, follow-ups and conversion.
3.  Generate versioned, itemised quotations and invoices.
4.  Record receipts, payments, expenses and accounting entries against
    the relevant party and project.
5.  Track project budgets, milestones, procurement and inventory.
6.  Provide role-specific dashboards, reports, approvals and an
    immutable audit history.
7.  Protect customer, employee and financial information through
    role-based access.

### 1.2 Scope boundaries

**In scope** - CRM and lead management. - Quotation and invoice
management. - Finance and accounting workflows. - Payment gateway
integration. - Project and milestone management. - Procurement, vendor
bills and inventory. - HR and payroll records/workflows. - Customer
portal (planned; phase dependent). - Dashboards, reports, notifications,
audit trail and data import/export.

**Out of scope for the first release** - Native Android/iOS
applications. - IoT, drone or automated site monitoring. - Direct GST
portal filing and full statutory PF/ESI filing. - Property listing
marketplace or buyer-facing property discovery website. - Full
banking-core functionality.

These may be considered as later integrations or separate products.

### 1.3 Assumptions and decisions to confirm

The BRD identifies India as the assumed operating geography, INR as the
currency and GST as the tax context. The initial target is approximately
15--50 internal users. The following must be confirmed with the business
before production release:

-   Legal entity structure, GST registrations, financial-year start and
    invoice numbering rules.
-   Exact approval thresholds and discount limits.
-   Payment gateway provider and merchant account.
-   Whether telephony, WhatsApp and Instagram APIs are available and
    approved.
-   Whether customer/vendor portal access is required in the first
    release.
-   Payroll rules, salary components and employee data access.
-   Hosting region, retention policy and recovery objectives.
-   Final accounting chart of accounts and accountant review of posting
    rules.

The system should make tax rates, numbering series, approval limits and
other business rules configurable rather than hard-coding them.

------------------------------------------------------------------------

## 2. Technology stack

### 2.1 Primary stack

  -----------------------------------------------------------------------
  Layer                   Technology              Responsibility
  ----------------------- ----------------------- -----------------------
  Frontend                React.js                Responsive user
                                                  interface

  Frontend language       JavaScript or           Application logic and
                          TypeScript              type safety

  UI styling              Tailwind CSS            Layout, styling and
                                                  responsive design

  Component library       Reusable project        Forms, dialogs, tables,
                          components; optional    menus
                          shadcn/ui               

  Routing                 React Router            Client-side navigation

  Server state            TanStack Query          API fetching, caching
                                                  and mutations

  Forms                   React Hook Form + Zod   Form state and
                                                  validation

  Charts                  Recharts                Dashboards and
                                                  analytics

  Backend                 Node.js + Express.js    REST API and business
                                                  logic

  Database                MongoDB                 Application data

  ODM                     Mongoose                Schemas, validation and
                                                  database access

  Authentication          JWT access token +      User authentication
                          refresh-token strategy  

  File storage            S3-compatible object    PDFs, receipts and
                          storage or approved     project documents
                          cloud storage           

  PDF generation          PDFKit or Puppeteer     Quotations, invoices
                                                  and reports

  Email                   SMTP or transactional   Email notifications
                          email provider          

  Real-time updates       Socket.IO (where        Notifications and
                          needed)                 shared inbox updates

  Testing                 Vitest/Jest, Supertest, Unit, API and
                          Playwright              end-to-end tests

  API documentation       Swagger / OpenAPI       API reference

  Version control         Git + GitHub            Source control and
                                                  collaboration

  Deployment              Docker + cloud hosting  Reproducible deployment
  -----------------------------------------------------------------------

**Recommended implementation choice:** use TypeScript for both frontend
and backend if the team is comfortable with it. If the team is required
to use plain JavaScript, keep the same folder boundaries and validation
rules.

### 2.2 Supporting libraries

Suggested backend packages: - `express` -- HTTP server and routing. -
`mongoose` -- MongoDB models and queries. - `zod` or `joi` -- request
validation. - `bcrypt` -- password hashing. - `jsonwebtoken` -- token
signing and verification. - `helmet` -- security headers. - `cors` --
controlled cross-origin access. - `express-rate-limit` -- rate
limiting. - `multer` -- controlled file upload handling. - `pino` or
`winston` -- structured application logs. - `socket.io` -- real-time
events where required. - `node-cron` or a queue worker -- scheduled
reminders and background jobs.

Suggested frontend packages: - `react`, `react-dom`,
`react-router-dom`. - `@tanstack/react-query`. - `react-hook-form`,
`zod`, `@hookform/resolvers`. - `recharts`. - `lucide-react`. -
`date-fns`. - `axios` or the native Fetch API.

Pin dependency versions and review security advisories before
deployment.

------------------------------------------------------------------------

## 3. High-level system architecture

Use a modular monolith for the initial release. This keeps development
and deployment manageable for a small team while maintaining clear
module boundaries. Individual modules can be separated into services
later if scale requires it.

``` text
┌──────────────────────────────────────────────────────────────┐
│                       React Web Client                       │
│ Dashboard | CRM | Sales | Finance | Projects | Inventory     │
│ Procurement | HR | Reports | Admin | Customer Portal         │
└──────────────────────────────┬───────────────────────────────┘
                               │ HTTPS / REST
                               ▼
┌──────────────────────────────────────────────────────────────┐
│                    Node.js + Express API                     │
│                                                              │
│ Authentication & RBAC       Validation & Middleware          │
│ CRM / Leads                 Quotations & Invoices             │
│ Finance & Accounting        Payments & Webhooks               │
│ Projects & Inventory        Procurement & Vendors             │
│ HR & Payroll                Reports & Notifications           │
│ Audit & Settings            File / Document Management        │
└───────────────┬──────────────────────────────┬───────────────┘
                │                              │
                ▼                              ▼
┌──────────────────────────┐      ┌────────────────────────────┐
│ MongoDB                  │      │ External services          │
│ Users, Leads, Customers  │      │ Payment gateway            │
│ Projects, Invoices       │      │ WhatsApp Business Cloud API│
│ Transactions, Audit logs │      │ Instagram / Meta APIs      │
│ Inventory, Vendors, etc. │      │ Email / SMS / Telephony     │
└──────────────────────────┘      │ Object / file storage       │
                                  └────────────────────────────┘
```

### 3.1 Request lifecycle

1.  React sends an HTTPS request to the Express API.
2.  Authentication middleware verifies the user session/token.
3.  Authorization middleware checks module, action, department and
    record scope.
4.  Request validation checks parameters and payload.
5.  Controller calls the relevant service.
6.  Service applies business rules and reads/writes MongoDB through
    Mongoose.
7.  Sensitive operations create audit records and, where required,
    approval records.
8.  API returns a consistent response.
9.  React updates the screen and displays success or validation
    feedback.

### 3.2 Backend architectural layers

-   **Routes:** define HTTP method, URL and middleware.
-   **Controllers:** translate HTTP requests into service calls and
    responses.
-   **Services:** contain business rules and workflows.
-   **Models:** define MongoDB document structure and indexes.
-   **Middleware:** authentication, authorization, validation, rate
    limits and error handling.
-   **Jobs:** scheduled reminders, report generation and retryable
    integrations.
-   **Integrations:** adapters for payment, messaging, email and
    telephony providers.

Controllers should not contain complex accounting, approval or
conversion logic. Put such logic in services so it can be tested
independently.

------------------------------------------------------------------------

## 4. Frontend requirements

### 4.1 Application shell

The authenticated application should use a consistent layout:

-   Collapsible left sidebar with module navigation.
-   Top bar with page title, search, notifications and user profile.
-   Main content area with breadcrumbs where useful.
-   Responsive layout for desktop, tablet and mobile browsers.
-   Role-aware navigation: users should not see modules they cannot
    access.
-   Loading, empty, error and permission-denied states for every data
    screen.

Hiding a menu item is not security. The backend must enforce the same
permission.

### 4.2 Proposed navigation

  -----------------------------------------------------------------------
  Navigation group                    Pages
  ----------------------------------- -----------------------------------
  Overview                            Role-specific dashboard

  CRM                                 Leads, pipeline, unified inbox,
                                      follow-ups, site visits, sources

  Sales                               Quotations, quotation templates,
                                      customers

  Finance                             Invoices, receipts, payments,
                                      expenses, ledger, journal, bank
                                      reconciliation

  Projects                            Project list, project details,
                                      milestones, budgets, site expenses,
                                      documents

  Procurement                         Purchase requests, purchase orders,
                                      vendor bills, vendors

  Inventory                           Item master, stock overview, site
                                      stores, stock movements

  HR                                  Employees, attendance/leave if
                                      configured, payroll

  Reports                             Sales, finance, project, inventory
                                      and HR reports

  Administration                      Users, roles, permissions, approval
                                      limits, settings, audit log
  -----------------------------------------------------------------------

### 4.3 Common frontend components

Build reusable components for: - Data table with server-side pagination,
sorting and filters. - Search input and filter drawer. - Status badge. -
Currency and date formatting. - Form field, select, date picker and file
uploader. - Confirmation dialog and approval dialog. - Activity
timeline. - Empty state, loading skeleton and error state. - PDF
preview/download panel. - Notification list. - Permission-aware action
controls.

### 4.4 Frontend data handling

-   Use TanStack Query for API state, caching and invalidation.
-   Keep temporary UI state in React state or context.
-   Avoid duplicating server data in global state.
-   Validate forms on the client for usability and again on the server
    for security.
-   Use a shared API client that attaches the access token and handles
    session expiry.
-   Do not store secrets or payment gateway credentials in frontend
    code.
-   Avoid putting sensitive personal or financial data in browser
    storage.

------------------------------------------------------------------------

## 5. Backend API conventions

Base path: `/api/v1`

### 5.1 Standard response format

Successful response:

``` json
{
  "success": true,
  "message": "Lead created successfully",
  "data": {
    "id": "resource_id"
  },
  "meta": null
}
```

Error response:

``` json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "phone",
      "message": "Phone number is required"
    }
  ]
}
```

### 5.2 HTTP conventions

  -----------------------------------------------------------------------
  Method                              Usage
  ----------------------------------- -----------------------------------
  GET                                 Read one or more resources

  POST                                Create a resource or execute a
                                      named workflow

  PATCH                               Partially update a resource

  PUT                                 Replace a resource where
                                      appropriate

  DELETE                              Delete only where business rules
                                      permit; never hard-delete posted
                                      financial records
  -----------------------------------------------------------------------

### 5.3 List endpoint conventions

List endpoints should support: - `page` and `limit` for pagination. -
`search` for text search. - `sortBy` and `sortOrder`. - Module-specific
filters such as status, owner, project and date range.

Example:

`GET /api/v1/leads?page=1&limit=20&status=NEW&ownerId=user_id`

Return pagination metadata such as total records, current page and total
pages. Apply authorization and record scoping before returning results.

### 5.4 API versioning and documentation

-   Keep all initial endpoints under `/api/v1`.
-   Document request bodies, response bodies, permissions and error
    codes in OpenAPI.
-   Use a consistent error handler.
-   Never return stack traces, secrets or internal database errors to
    clients.
-   Use idempotency keys for payment creation and other operations that
    may be retried.

------------------------------------------------------------------------

## 6. Functional module requirements and APIs

The following endpoints are proposed API contracts. Exact payloads
should be finalised alongside the corresponding Mongoose schemas.

### 6.1 Authentication, users and access control

**Capabilities** - Login, logout and session refresh. - Password reset
and account activation. - User creation, suspension and role
assignment. - Role and permission management. - Mandatory two-factor
authentication for Super Admin, Admin and finance roles. - Session
timeout and optional device/IP restrictions. - Department and
project-based record access.

**Endpoints**

  Method   Endpoint                  Purpose
  -------- ------------------------- --------------------------------------
  POST     `/auth/login`             Authenticate user
  POST     `/auth/refresh`           Refresh session
  POST     `/auth/logout`            End session
  POST     `/auth/forgot-password`   Start password reset
  POST     `/auth/reset-password`    Complete password reset
  POST     `/auth/2fa/verify`        Verify second factor
  GET      `/users/me`               Current user profile and permissions
  GET      `/users`                  List users
  POST     `/users`                  Create user
  PATCH    `/users/:id`              Update user
  GET      `/roles`                  List roles
  POST     `/roles`                  Create custom role
  PATCH    `/roles/:id`              Update role permissions

**Security rules** - Exactly one Super Admin account. - Super Admin
cannot be deleted or demoted. - Only Super Admin can create/remove
Admins, change role structure and configure payment gateway keys. -
Admins cannot edit one another or the Super Admin. - Department managers
approve within their department. - Staff can access only records they
own or are assigned, subject to module permissions. - The backend checks
permissions for every protected operation.

### 6.2 CRM and lead management

**Lead sources** - Phone calls. - WhatsApp Business. - Instagram
Business. - Website and Facebook forms. - Walk-ins and referrals. -
Property portals, where integration is feasible.

**Lead pipeline**
`NEW → CONTACTED → SITE_VISIT_SCHEDULED → SITE_VISIT_DONE → QUOTATION_SENT → NEGOTIATION → BOOKED`

A lead may also move to `LOST`, with a mandatory loss reason. Store
stage history rather than overwriting the only record of previous
stages.

**Lead fields** - Name, phone, email and city. - Budget and
project/property type. - Plot size and expected timeline. - Source and
campaign. - Assigned owner and department. - Tags, score, notes and
attachments. - Next follow-up date and consent/opt-in details. - Current
status and stage history.

**Capabilities** - Manual lead creation. - Duplicate detection using
normalized phone number and, where appropriate, email. - Round-robin or
rule-based assignment. - Reassignment by authorised managers. -
Follow-up tasks and overdue reminders. - Site visit scheduling and
outcome. - Conversation/activity timeline. - Lead scoring and tags. -
Convert a won lead to customer and project. - Source and campaign
analytics.

**Endpoints**

  Method   Endpoint                    Purpose
  -------- --------------------------- -------------------------------
  GET      `/leads`                    List/filter leads
  POST     `/leads`                    Create lead
  GET      `/leads/:id`                Lead detail and activity
  PATCH    `/leads/:id`                Update lead
  PATCH    `/leads/:id/stage`          Change pipeline stage
  POST     `/leads/:id/assign`         Assign/reassign owner
  POST     `/leads/:id/activities`     Add call, note or activity
  POST     `/leads/:id/follow-ups`     Create follow-up
  GET      `/follow-ups`               Current user's follow-up list
  POST     `/leads/:id/site-visits`    Schedule site visit
  POST     `/leads/:id/convert`        Convert won lead
  GET      `/lead-sources/analytics`   Source analytics

**Integration note:** WhatsApp, Instagram and telephony ingestion
require approved provider accounts, API permissions and webhook
configuration. Until these are available, provide manual entry and a
clearly labelled integration-ready interface. Do not simulate a live
integration in production.

### 6.3 Unified inbox and communication

-   Display supported WhatsApp and Instagram conversations alongside
    call logs.
-   Link each conversation to a lead/customer.
-   Filter by owner, channel and status.
-   Save message direction, provider message ID, timestamp and
    delivery/read state when provided by the provider.
-   Send approved WhatsApp templates only where consent and provider
    rules allow.
-   Record opt-in and opt-out events.
-   Restrict call recordings to authorised roles.

**Endpoints** - `GET /inbox/conversations` -
`GET /inbox/conversations/:id/messages` -
`POST /inbox/conversations/:id/messages` - `POST /webhooks/whatsapp` -
`POST /webhooks/instagram` - `POST /webhooks/telephony`

Webhook handlers must verify provider signatures where supported, reject
invalid requests and be safe against duplicate delivery.

### 6.4 Customers

A converted lead becomes a customer while retaining its lead history.

**Capabilities** - Customer profile and contact information. - Linked
projects, quotations, invoices and payments. - Customer statement with
invoices, receipts, balance and upcoming dues. - Document and
communication history. - Customer portal access when enabled.

**Endpoints** - `GET /customers` - `POST /customers` -
`GET /customers/:id` - `PATCH /customers/:id` -
`GET /customers/:id/statement` - `GET /customers/:id/projects`

### 6.5 Quotation management

**Capabilities** - Reusable templates for residential, commercial,
renovation and interiors work. - Item master for material, labour and
services. - Sections such as civil, electrical and finishing. - Line
items with description, quantity, unit, rate, discount and tax. -
Optional items and alternatives. - Automatic subtotal, tax and
grand-total calculation. - Internal cost and margin view restricted by
permission. - Milestone payment schedule. - Version history (`v1`, `v2`,
etc.). - Discount approval workflow. - Branded PDF generation and
sending by email/WhatsApp. - Status tracking: Draft, Pending Approval,
Sent, Viewed, Accepted, Rejected, Expired. - Accepted quotation
conversion to project, budget and milestone invoices.

**Endpoints** - `GET /quotations` - `POST /quotations` -
`GET /quotations/:id` - `PATCH /quotations/:id` -
`POST /quotations/:id/versions` -
`POST /quotations/:id/submit-approval` -
`POST /quotations/:id/approve` - `POST /quotations/:id/send` -
`POST /quotations/:id/accept` - `POST /quotations/:id/reject` -
`GET /quotations/:id/pdf`

**Calculation rule:** all monetary calculations must use a decimal-safe
strategy (for example integer paise or a decimal library), not binary
floating-point arithmetic. The backend is authoritative for totals;
never trust totals submitted by the browser.

### 6.6 Invoice management

**Invoice types** - Tax invoice. - Proforma invoice. - Advance or
milestone invoice. - Running-account bill. - Credit note and debit
note. - Payment receipt.

**Capabilities** - Create from accepted quotation, project milestone,
purchase order/vendor bill or manual entry. - Financial-year numbering
series. - GSTIN, HSN/SAC, place of supply, CGST/SGST/IGST and applicable
TDS/retention fields. - Payment link and UPI QR reference. - PDF
generation and delivery tracking. - Part payments, advances and due-date
reminders. - Status: Draft, Approved, Sent, Partly Paid, Paid, Overdue,
Cancelled. - Customer/project statement.

**Endpoints** - `GET /invoices` - `POST /invoices` -
`GET /invoices/:id` - `PATCH /invoices/:id` -
`POST /invoices/:id/approve` - `POST /invoices/:id/send` -
`POST /invoices/:id/cancel` - `POST /invoices/:id/record-payment` -
`GET /invoices/:id/pdf` - `GET /invoices/numbering-preview`

Invoice numbers must be generated atomically on the server. A posted or
issued number must not be reused. Cancellation requires a reason and
retains the original record.

### 6.7 Finance and accounting

Finance is the core business module. Implement it with strict
transaction controls and accountant-reviewed posting rules.

**Accounting foundation** - Chart of accounts for assets, liabilities,
income, direct project costs and overheads. - Double-entry general
ledger. - Journal entries generated from invoices, receipts, vendor
bills, payments, payroll and stock movements as configured. - Manual
journals requiring approval. - Financial-year handling and period
locking. - Opening balance import. - Cost centres: project, department
and cost head.

**Transaction record fields** - Unique transaction ID and date/time. -
Transaction type: receipt, payment, refund, journal, transfer or
expense. - Party and linked invoice/bill. - Project and cost head. -
Amount, tax, TDS, net amount and currency. - Payment mode and
gateway/bank/cheque reference. - Status and reconciliation state. -
Created by, approved by and last edited by. - Supporting attachments.

**Capabilities** - Accounts receivable with ageing buckets: 0--30,
31--60, 61--90 and 90+ days. - Accounts payable and vendor/contractor
dues. - Daily cash and bank balances. - Expected inflows/outflows and
30-day cash forecast. - Petty cash and site cash books. - Customer
advances, security deposits and contractor retention. - Bank statement
import and matching. - Gateway settlement reconciliation. - Cheque
register. - GST/TDS summary reports and export for accountant review. -
Trial balance, P&L, balance sheet, cash flow, day book and ledger
statements. - Project budget vs actual report.

**Endpoints** - `GET /finance/transactions` - `POST /finance/receipts` -
`POST /finance/payments` - `POST /finance/expenses` -
`GET /finance/ledger` - `GET /finance/chart-of-accounts` -
`POST /finance/journals` -
`POST /finance/journals/:id/submit-approval` -
`POST /finance/journals/:id/approve` - `GET /finance/receivables` -
`GET /finance/payables` - `POST /finance/bank-statements/import` -
`POST /finance/reconciliation/match` -
`GET /finance/reports/trial-balance` -
`GET /finance/reports/profit-loss` -
`GET /finance/reports/balance-sheet` - `GET /finance/reports/cash-flow`

**Critical accounting rules** 1. Every posted journal must balance:
total debits equal total credits. 2. A posted transaction must not be
hard-deleted. 3. Corrections must use reversal/adjustment entries with a
reason. 4. The person who creates a payment, refund, journal or payroll
run cannot approve the same item. 5. Approval thresholds are
configurable and may require Super Admin approval. 6. Every financial
entry must carry the appropriate party, project and cost-head references
where applicable. 7. Posting rules must be reviewed and signed off by a
qualified finance/accounting stakeholder before production use.

The application may provide GST-ready reports and exports, but direct
statutory filing is outside the first release unless separately
approved.

### 6.8 Payment gateway

Support a provider adapter so the gateway can be changed without
rewriting invoice logic. Candidate providers in the BRD include
Razorpay, Cashfree and PayU; final selection is a business decision.

**Payment flow** 1. An authorised user or customer starts payment for an
invoice. 2. Backend creates a payment order with the gateway. 3.
Frontend opens the provider checkout/payment link. 4. Gateway sends a
signed webhook to the backend. 5. Backend verifies signature and
fetches/validates payment status as required. 6. Backend records the
payment idempotently. 7. Invoice balance/status is updated. 8. Receipt
and accounting posting are created according to approved rules. 9.
Settlement is reconciled separately against provider reports and fees.

**Endpoints** - `POST /payments/create-order` - `GET /payments/:id` -
`POST /payments/:id/refund` - `POST /webhooks/payment-gateway` -
`GET /payments/settlements` - `POST /payments/settlements/reconcile`

**Security** - Never store card numbers, CVV or raw card credentials. -
Keep gateway secrets in server-side environment/secret management. -
Verify webhook signatures. - Make webhook processing idempotent. - Do
not mark an invoice paid based only on a browser redirect. - Refunds
require approval and a linked original payment.

### 6.9 Project management

**Project fields** - Project code and name. - Customer and site
address. - Project type. - Start/end dates. - Project manager and
assigned team. - Contract value and approved budget. - Cost heads,
stages and milestones. - Progress percentage and status. - Linked
quotation, invoices, expenses and documents.

**Capabilities** - Create projects from accepted quotations. - Budget by
cost head. - Track milestones and completion. - Record site expenses and
material requests. - Store drawings, permits and agreements. - Compare
budget vs actual. - Alert at 80% and 100% budget utilisation. - Restrict
site staff to assigned projects.

**Endpoints** - `GET /projects` - `POST /projects` -
`GET /projects/:id` - `PATCH /projects/:id` -
`POST /projects/:id/milestones` -
`PATCH /projects/:id/milestones/:milestoneId` -
`POST /projects/:id/expenses` - `GET /projects/:id/budget-vs-actual` -
`POST /projects/:id/documents`

### 6.10 Procurement and vendors

**Capabilities** - Vendor and contractor master. - Purchase request and
approval. - Purchase order creation and revision. - Goods
receipt/delivery tracking. - Vendor bill entry linked to PO and
project. - Due dates, part payments and payment advice. - Applicable TDS
and retention tracking. - Vendor outstanding and statement.

**Endpoints** - `GET /vendors` - `POST /vendors` - `GET /vendors/:id` -
`PATCH /vendors/:id` - `GET /purchase-orders` -
`POST /purchase-orders` - `GET /purchase-orders/:id` -
`POST /purchase-orders/:id/submit-approval` -
`POST /purchase-orders/:id/approve` -
`POST /purchase-orders/:id/receive` - `POST /vendor-bills` -
`GET /vendors/:id/statement`

### 6.11 Inventory and stores

**Capabilities** - Item master with SKU/code, unit and reorder
threshold. - Multiple site stores. - Stock in, stock out and inter-store
transfer. - Material issue to project. - Wastage and returns. - Minimum
stock alerts. - Stock movement history and valuation method selected by
finance.

**Endpoints** - `GET /inventory/items` - `POST /inventory/items` -
`GET /inventory/stores` - `POST /inventory/stock-in` -
`POST /inventory/stock-out` - `POST /inventory/transfers` -
`POST /inventory/project-issues` - `POST /inventory/returns` -
`GET /inventory/movements` - `GET /inventory/low-stock`

Stock changes must be recorded as movement documents. Do not simply
overwrite a quantity field without retaining movement history.

### 6.12 HR and payroll

The BRD includes HR and payroll but does not fully define statutory or
attendance rules. Implement the first release around employee records
and controlled payroll workflows; confirm detailed policy before
expanding.

**Capabilities** - Employee profiles and department/designation. -
Salary structure with restricted access. - Payroll period and payroll
run. - Payroll approval and payment record. - Leave/attendance only if
confirmed in the detailed business rules. - Payroll reports and
export. - No direct PF/ESI statutory filing in the first release.

**Endpoints** - `GET /hr/employees` - `POST /hr/employees` -
`GET /hr/employees/:id` - `PATCH /hr/employees/:id` -
`GET /hr/payroll` - `POST /hr/payroll/runs` -
`POST /hr/payroll/runs/:id/submit-approval` -
`POST /hr/payroll/runs/:id/approve`

Salary fields must be encrypted or otherwise protected at rest where
appropriate and accessible only to explicitly authorised roles.

### 6.13 Dashboards, reports and notifications

**Role-specific dashboards** - **Owner:** cash/bank balance,
collections, overdue receivables, payables due, project profit, lead
funnel and top sources. - **Finance:** pending approvals, unreconciled
transactions, failed payments, GST/TDS due and ageing. - **Sales:** new
leads, follow-ups due, site visits, pending quotations and conversion by
executive/source. - **Project:** budget vs actual, milestone status,
material requests, site expenses and delays. - **Procurement/stores:**
open POs, pending deliveries, low stock and vendor dues.

**Endpoints** - `GET /dashboard/owner` - `GET /dashboard/finance` -
`GET /dashboard/sales` - `GET /dashboard/projects` -
`GET /dashboard/procurement` - `GET /reports/:reportName` -
`GET /notifications` - `PATCH /notifications/:id/read` -
`PATCH /notification-preferences`

Reports should support filters, drill-down to source records and
PDF/Excel export. Apply the user's data scope to dashboard aggregates
and report queries.

**Notification events** - Follow-up due or overdue. - Quotation viewed,
accepted, rejected or expiring. - Invoice due/overdue. - Payment
received or failed. - Approval pending or completed. - Low stock. -
Document expiry.

Channels may include in-app, email and WhatsApp, subject to
configuration and consent.

------------------------------------------------------------------------

## 7. MongoDB data model

Use Mongoose schemas with explicit validation, timestamps and indexes.
Store references between collections using MongoDB ObjectIds. Avoid
embedding unbounded histories or large files inside main documents.

### 7.1 Main collections

  -----------------------------------------------------------------------
  Collection              Purpose                 Important references
  ----------------------- ----------------------- -----------------------
  `users`                 Login and employee      role, department
                          access identity         

  `roles`                 Role definitions and    createdBy
                          permissions             

  `departments`           Department records      manager

  `leads`                 Enquiries and pipeline  owner, customer,
                                                  project

  `leadActivities`        Calls, notes and        lead, user
                          activity timeline       

  `followUps`             Tasks and reminders     lead, assignedTo

  `conversations`         External communication  lead/customer
                          threads                 

  `messages`              Individual messages     conversation

  `customers`             Customer master         convertedFromLead

  `vendors`               Vendor/contractor       contacts
                          master                  

  `quotations`            Quotation header and    customer, lead, project
                          versions                

  `quotationTemplates`    Reusable quotation      createdBy
                          structures              

  `invoices`              Customer and vendor     customer/vendor,
                          invoice records         project

  `payments`              Gateway and offline     invoice, party
                          payment records         

  `projects`              Construction project    customer, manager
                          master                  

  `milestones`            Project/quotation       project
                          payment milestones      

  `chartOfAccounts`       Ledger accounts         parentAccount

  `journalEntries`        Double-entry journals   source transaction

  `transactions`          Finance transaction     party, project, journal
                          register                

  `expenses`              Site and operational    project, submittedBy
                          expenses                

  `vendorsBills`          Vendor bills/payables   vendor, PO, project

  `purchaseOrders`        Procurement orders      vendor, project

  `items`                 Material/service item   category
                          master                  

  `stores`                Site store locations    project

  `stockMovements`        Stock                   item, store, project
                          in/out/transfer/issue   

  `employees`             HR employee records     department

  `payrollRuns`           Payroll period and      createdBy, approvedBy
                          approval                

  `notifications`         User notifications      recipient

  `attachments`           File metadata           linked entity

  `approvalRequests`      Maker-checker workflow  requester, approver

  `auditLogs`             Security and business   actor
                          audit history           

  `counters`              Atomic numbering        sequence key
                          sequences               

  `integrationEvents`     Webhook and integration provider, resource
                          processing              
  -----------------------------------------------------------------------

### 7.2 Example schema outlines

These are conceptual schema outlines. Add full validators, indexes and
subdocument definitions during implementation.

**User**

``` js
{
  name: String,
  email: { type: String, unique: true, lowercase: true },
  phone: String,
  passwordHash: String,
  roleId: ObjectId,
  departmentId: ObjectId,
  designation: String,
  assignedProjectIds: [ObjectId],
  isActive: Boolean,
  twoFactorEnabled: Boolean,
  lastLoginAt: Date
}
```

**Role**

``` js
{
  name: String,
  tier: "SUPER_ADMIN" | "ADMIN" | "MANAGER" | "STAFF",
  permissions: [{
    module: String,
    actions: [String]
  }],
  dataScope: "ALL" | "DEPARTMENT" | "PROJECT" | "OWN",
  isSystemRole: Boolean
}
```

**Lead**

``` js
{
  leadCode: String,
  name: String,
  phone: String,
  email: String,
  city: String,
  budget: Number,
  projectType: String,
  plotSize: String,
  expectedTimeline: String,
  source: String,
  campaign: String,
  status: String,
  ownerId: ObjectId,
  departmentId: ObjectId,
  nextFollowUpAt: Date,
  tags: [String],
  score: Number,
  consent: {
    whatsappOptIn: Boolean,
    recordedAt: Date,
    source: String
  },
  stageHistory: [{
    stage: String,
    changedBy: ObjectId,
    changedAt: Date,
    note: String
  }]
}
```

**Quotation**

``` js
{
  quotationNumber: String,
  version: Number,
  leadId: ObjectId,
  customerId: ObjectId,
  projectId: ObjectId,
  status: String,
  sections: [{
    name: String,
    items: [{
      itemId: ObjectId,
      description: String,
      quantity: Number,
      unit: String,
      rate: Number,
      discount: Number,
      taxRate: Number,
      lineTotal: Number,
      internalCost: Number
    }]
  }],
  totals: {
    subtotal: Number,
    discountTotal: Number,
    taxTotal: Number,
    grandTotal: Number
  },
  paymentMilestones: [{
    name: String,
    percentage: Number,
    dueCondition: String
  }],
  createdBy: ObjectId,
  approvedBy: ObjectId
}
```

**Invoice**

``` js
{
  invoiceNumber: String,
  invoiceType: String,
  financialYear: String,
  customerId: ObjectId,
  vendorId: ObjectId,
  projectId: ObjectId,
  quotationId: ObjectId,
  milestoneId: ObjectId,
  issueDate: Date,
  dueDate: Date,
  gstDetails: Object,
  lineItems: [Object],
  totals: Object,
  amountPaid: Number,
  balanceDue: Number,
  status: String,
  createdBy: ObjectId,
  approvedBy: ObjectId,
  cancellationReason: String
}
```

**Journal entry**

``` js
{
  journalNumber: String,
  postingDate: Date,
  sourceType: String,
  sourceId: ObjectId,
  description: String,
  lines: [{
    accountId: ObjectId,
    debit: Number,
    credit: Number,
    partyId: ObjectId,
    projectId: ObjectId,
    costHead: String
  }],
  status: "DRAFT" | "PENDING_APPROVAL" | "POSTED" | "REVERSED",
  createdBy: ObjectId,
  approvedBy: ObjectId,
  reversalOf: ObjectId
}
```

**Audit log**

``` js
{
  actorId: ObjectId,
  action: String,
  module: String,
  resourceType: String,
  resourceId: ObjectId,
  timestamp: Date,
  ipAddress: String,
  userAgent: String,
  before: Object,
  after: Object,
  reason: String
}
```

Do not log passwords, tokens, gateway secrets, full payment credentials
or unnecessary sensitive personal data in audit snapshots.

### 7.3 Relationships

``` text
Lead ──converts to──> Customer ──has many──> Projects
  │                       │                    │
  ├── Activities          ├── Quotations       ├── Milestones
  ├── Follow-ups          ├── Invoices         ├── Expenses
  └── Conversations       └── Payments         ├── Purchase Orders
                                               └── Stock Movements

Vendor ──has many──> Purchase Orders ──> Vendor Bills ──> Payments
Item ──has many──> Stock Movements ──> Store / Project

Invoices / Payments / Expenses / Vendor Bills / Payroll
                         │
                         ▼
                  Journal Entries
                         │
                         ▼
                 Chart of Accounts
```

### 7.4 Indexing and data integrity

Create indexes for: - Unique user email. - Normalized lead/customer
phone where duplicate policy requires it. - Lead status, owner, source
and next follow-up date. - Project code and project status. - Invoice
number and financial year. - Payment gateway reference and provider
event ID. - Vendor/customer lookup fields. - Stock movement item, store
and date. - Audit log resource, actor and timestamp.

Use compound indexes based on actual query patterns. Review query plans
for dashboards and reports. Use MongoDB transactions for multi-document
financial posting and other workflows that must succeed or fail
together; deploy on a MongoDB topology that supports transactions.

------------------------------------------------------------------------

## 8. Role-based access control (RBAC)

The BRD defines four access tiers and a default permission matrix.
Implement permissions at both module/action level and record scope.

### 8.1 Role tiers

  -------------------------------------------------------------------------
  Tier                                         Count Responsibility
  --------------------- ---------------------------- ----------------------
  Super Admin                              Exactly 1 Full system control,
                                                     role structure,
                                                     gateway keys, full
                                                     audit log, high-value
                                                     write-offs/refunds

  Admin                                    Exactly 3 Administration within
                                                     assigned area;
                                                     suggested split:
                                                     operations/projects,
                                                     finance, sales/CRM

  Department Manager              One per department Manage and approve
                                                     within department

  Staff                                     Multiple Work on own or
                                                     assigned records
                                                     according to
                                                     designation
  -------------------------------------------------------------------------

### 8.2 Permission actions

-   `view`
-   `create`
-   `edit`
-   `approve`
-   `delete` (only for eligible non-financial records)
-   `export`

A permission can be represented as a module/action list. Record scope is
evaluated separately.

### 8.3 Default permission guidance

Implement the detailed BRD permission matrix as seed/configuration data.
Important examples:

  -------------------------------------------------------------------------------
  Module            Super Admin       Admin             Department/Staff examples
  ----------------- ----------------- ----------------- -------------------------
  Leads and CRM     Full              Full              Sales Manager: approve;
                                                        Sales Executive: own

  Quotations        Full              Full              Sales Manager: approve;
                                                        Sales Executive: own

  Invoices          Full              Full              Finance Manager: approve;
                                                        Accountant: edit

  Payments and      Full              Full              Finance Manager: approve;
  gateway                                               Accountant: edit

  Ledgers and       Full              Full              Finance Manager: approve;
  journal                                               Accountant: edit

  Projects and      Full              Full              Project Manager: approve;
  budgets                                               Site Supervisor: own

  Site expenses     Full              Full              Finance/Project Manager:
                                                        approve; Site Supervisor:
                                                        own

  Purchase orders   Full              Full              Project Manager: approve;
                                                        Procurement: edit

  Inventory         Full              Full              Site
                                                        Supervisor/Procurement:
                                                        edit as assigned

  Payroll and HR    Full              Full              Finance: approve; HR:
                                                        edit

  Reports           Full              Full              Scoped by
                                                        role/team/ownership

  Users and roles   Full              Below Admin only  No access by default

  Audit log and     Full              View as           No access by default
  settings                            configured        
  -------------------------------------------------------------------------------

This table is a summary, not a replacement for the complete BRD matrix.
Seed the complete matrix from the approved business configuration.

### 8.4 Authorization algorithm

For every request: 1. Authenticate the user. 2. Load the user's active
role and permission configuration. 3. Check the requested module/action.
4. Apply data scope: all, department, assigned project, own/assigned
record. 5. Check ownership/assignment and any explicit grants. 6. For
approval actions, check approver authority, amount threshold and
maker-checker rule. 7. Deny by default if any check fails.

Never rely on frontend route guards alone.

------------------------------------------------------------------------

## 9. Approval workflows and auditability

### 9.1 Maker-checker

The creator of a payment, refund, manual journal or payroll run cannot
approve that same record. Use an `approvalRequests` collection with: -
Resource type and ID. - Requested action. - Requested by and
timestamp. - Assigned approver(s). - Amount and approval threshold
context. - Decision, reason and decision timestamp. - Current state.

### 9.2 Approval states

`DRAFT → PENDING_APPROVAL → APPROVED / REJECTED`

For approved financial operations, the posting service performs the
final posting. Approval alone should not create duplicate ledger
postings.

### 9.3 Audit events

Record: - Login and logout. - Failed authentication attempts. - Viewing
sensitive data. - Create, update and status changes. - Approval and
rejection. - Export and download of sensitive records. - Payment and
refund events. - Role and permission changes. - Configuration changes.

Audit records must be append-only at the application level. Restrict
database access so ordinary application users cannot update or delete
audit records. Consider external log archival for stronger tamper
resistance.

------------------------------------------------------------------------

## 10. External integrations

All integrations should be implemented behind provider-specific
adapters. The application must continue to support manual workflows if
an external provider is unavailable.

  -----------------------------------------------------------------------
  Integration             Purpose                 Technical approach
  ----------------------- ----------------------- -----------------------
  WhatsApp Business Cloud Messages, templates and Provider API + verified
  API                     lead capture            webhooks

  Instagram / Meta        DMs, comments and lead  Meta Graph APIs +
                          ads where approved      webhooks

  Cloud telephony         Incoming/missed calls,  Provider API + event
                          click-to-call and       webhooks
                          recordings              

  Payment gateway         UPI, cards and          Server-created orders +
                          netbanking              signed webhooks

  Email                   Quotations, invoices    SMTP/transactional
                          and alerts              provider

  SMS                     Optional reminders and  SMS provider
                          OTP                     

  Object storage          PDFs, receipts and      Private bucket + signed
                          project files           URLs

  Excel/PDF               Data migration and      Validated import/export
                          report export           jobs

  Tally                   Accounting export       Approved export
                                                  format/API where
                                                  available
  -----------------------------------------------------------------------

### 10.1 Integration reliability

-   Verify webhook signatures.
-   Store provider event IDs and process each event idempotently.
-   Acknowledge valid webhooks promptly and process lengthy tasks
    asynchronously.
-   Retry transient failures with bounded exponential backoff.
-   Keep failed events in a reviewable integration queue.
-   Log provider response codes without logging secrets or sensitive
    payloads.
-   Provide integration health status to administrators.

### 10.2 File handling

-   Store file metadata in MongoDB and file bytes in object storage.
-   Use private storage by default.
-   Generate short-lived signed URLs after permission checks.
-   Validate file type and size.
-   Scan uploads for malware where supported.
-   Keep document version history for agreements and project documents.
-   Do not expose raw storage credentials to the browser.

------------------------------------------------------------------------

## 11. Security and privacy requirements

1.  Enforce HTTPS in every deployed environment.
2.  Hash passwords using bcrypt or Argon2 with secure parameters.
3.  Use short-lived access tokens and securely managed refresh sessions.
4.  Store refresh tokens in secure, HttpOnly, SameSite cookies where the
    deployment architecture permits.
5.  Enable two-factor authentication for Super Admin, Admin and finance
    roles.
6.  Apply rate limits to login, password reset and public endpoints.
7.  Use Helmet, strict CORS allowlists and input validation.
8.  Protect against injection, XSS, CSRF (where cookie-based
    authentication is used), IDOR and mass-assignment vulnerabilities.
9.  Enforce authorization and record scoping on the server.
10. Encrypt secrets and sensitive fields; use managed key/secret storage
    in production.
11. Do not store card data.
12. Restrict salary, bank details and customer identity documents by
    explicit permission.
13. Maintain consent and opt-out records for messaging.
14. Handle personal data in line with applicable Indian data-protection
    requirements, including the DPDP framework.
15. Define retention, export and deletion workflows with
    legal/accounting retention obligations considered.
16. Maintain immutable or tamper-evident audit history for critical
    actions.
17. Perform dependency scanning, vulnerability testing and access
    reviews.

------------------------------------------------------------------------

## 12. Non-functional requirements

  -----------------------------------------------------------------------
  Area                                Requirement / target
  ----------------------------------- -----------------------------------
  Performance                         Normal pages should load in under 3
                                      seconds under agreed test
                                      conditions

  Reporting                           Reports covering one year of data
                                      should complete in under 15 seconds
                                      under agreed test conditions

  Availability                        Target 99.5% uptime during business
                                      hours

  Recovery                            Target recovery within 4 hours and
                                      maximum 24 hours of data loss, as
                                      stated in the BRD

  Backup                              Daily automatic backups; test
                                      restoration monthly

  Usability                           Responsive desktop, tablet and
                                      mobile-browser experience

  Scalability                         Initial design supports
                                      approximately 15--50 internal
                                      users; load-test before increasing
                                      capacity

  Auditability                        Critical actions traceable to user,
                                      timestamp and record

  Accessibility                       Keyboard-accessible controls,
                                      readable contrast and clear form
                                      errors

  Maintainability                     Modular code, documented APIs,
                                      automated tests and consistent
                                      linting

  Data portability                    Validated import/export for agreed
                                      records and accounting reports
  -----------------------------------------------------------------------

Performance and availability targets must be validated in the chosen
hosting environment. The project team should define test data volumes
and concurrency before acceptance testing.

------------------------------------------------------------------------

## 13. Error handling, logging and background jobs

### 13.1 Error handling

Use central error middleware and stable error codes. Common
categories: - `VALIDATION_ERROR` - `UNAUTHENTICATED` - `FORBIDDEN` -
`NOT_FOUND` - `CONFLICT` - `RATE_LIMITED` - `INTEGRATION_ERROR` -
`INTERNAL_ERROR`

Return actionable messages without exposing implementation details.

### 13.2 Logging

Use structured logs with: - Timestamp and severity. -
Request/correlation ID. - User ID where known. - Module/action. -
Outcome and duration. - Provider event/reference ID where applicable.

Do not log passwords, access tokens, refresh tokens, payment secrets,
card data or unnecessary personal information.

### 13.3 Background jobs

Use a queue/worker approach for: - Follow-up reminders. - Invoice
due/overdue reminders. - Quotation expiry reminders. - Email/WhatsApp
delivery. - PDF and report generation. - Payment status
reconciliation. - Gateway settlement matching. - Low-stock alerts. -
Document expiry alerts. - Scheduled exports.

Jobs must be retryable and idempotent. For a small first release, a
database-backed job collection or a simple worker can be used; adopt
Redis/BullMQ if queue volume and reliability requirements justify it.

------------------------------------------------------------------------

## 14. Testing strategy

### 14.1 Unit tests

Test: - GST and invoice calculations. - Discount and quotation
calculations. - Approval threshold logic. - Permission evaluation and
data scoping. - Lead conversion rules. - Payment state transitions. -
Double-entry balancing. - Stock movement calculations. - Financial-year
numbering.

### 14.2 API integration tests

Test: - Authentication and refresh. - Role-based access and forbidden
operations. - CRUD operations for each module. - Duplicate lead
handling. - Quotation approval and acceptance. - Invoice creation and
part payments. - Payment webhook signature and duplicate event
handling. - Journal creation, approval, posting and reversal. - Project
budget and inventory updates. - File upload permissions.

### 14.3 End-to-end tests

Test complete workflows: 1. Create lead → assign executive → add
follow-up → schedule site visit. 2. Convert lead → create quotation →
approve → send → accept. 3. Create project → add milestones → generate
invoice. 4. Pay invoice → verify webhook → update invoice → create
receipt and ledger posting. 5. Create purchase order → receive material
→ update stock → issue material to project. 6. Record site expense →
approve → post to project cost. 7. Verify owner dashboard and project
budget vs actual. 8. Verify a user cannot access another department's or
project's records.

### 14.4 Acceptance criteria

A module is ready for acceptance when: - Required workflows can be
completed through the UI and API. - Backend validation and permissions
are enforced. - Important actions are audited. - Errors and empty states
are handled. - Unit and integration tests pass. - Relevant reports
reconcile to underlying records. - Business owner or designated reviewer
signs off.

------------------------------------------------------------------------

## 15. Deployment and DevOps

### 15.1 Environments

Maintain separate: - `development` - `staging` - `production`

Use separate databases, credentials, storage buckets and payment gateway
modes for each environment. Never use real customer or payment data in
development without approved safeguards.

### 15.2 Deployment topology

-   React frontend served through a CDN or web server.
-   Express API deployed as a separate application.
-   MongoDB managed database or secured database cluster.
-   Private object storage for files.
-   Background worker for scheduled and asynchronous jobs.
-   HTTPS reverse proxy/load balancer.
-   Centralised logs, health checks and error monitoring.

An Indian cloud region is preferred by the BRD, subject to provider
availability, cost and compliance review.

### 15.3 CI/CD

On every pull request: 1. Install locked dependencies. 2. Run formatting
and lint checks. 3. Run unit and API tests. 4. Build frontend and
backend. 5. Run dependency/security checks.

On approved release: 1. Deploy to staging. 2. Run smoke tests and
migration checks. 3. Obtain release approval. 4. Deploy to production.
5. Verify health checks and monitor errors.

Use backward-compatible database changes where possible. Back up before
risky migrations.

### 15.4 Environment variables

Example names (values must be stored in secret management, not
committed):

``` env
NODE_ENV=
PORT=
MONGODB_URI=
ACCESS_TOKEN_SECRET=
REFRESH_TOKEN_SECRET=
FRONTEND_URL=
STORAGE_ENDPOINT=
STORAGE_BUCKET=
STORAGE_ACCESS_KEY=
STORAGE_SECRET_KEY=
PAYMENT_PROVIDER=
PAYMENT_KEY_ID=
PAYMENT_KEY_SECRET=
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_VERIFY_TOKEN=
EMAIL_HOST=
EMAIL_USER=
EMAIL_PASSWORD=
```

Commit an `.env.example` containing names and safe placeholders only.
Never commit a real `.env` file.

------------------------------------------------------------------------

## 16. Suggested repository structure

A single repository is recommended initially:

``` text
real-estate-crm-erp/
├── client/
│   ├── public/
│   └── src/
│       ├── app/
│       ├── assets/
│       ├── components/
│       │   ├── common/
│       │   ├── forms/
│       │   ├── tables/
│       │   └── layout/
│       ├── features/
│       │   ├── auth/
│       │   ├── dashboard/
│       │   ├── crm/
│       │   ├── customers/
│       │   ├── quotations/
│       │   ├── invoices/
│       │   ├── finance/
│       │   ├── projects/
│       │   ├── procurement/
│       │   ├── inventory/
│       │   ├── hr/
│       │   ├── reports/
│       │   └── settings/
│       ├── hooks/
│       ├── lib/
│       ├── routes/
│       └── main.tsx
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── crm/
│   │   │   ├── customers/
│   │   │   ├── quotations/
│   │   │   ├── invoices/
│   │   │   ├── finance/
│   │   │   ├── payments/
│   │   │   ├── projects/
│   │   │   ├── procurement/
│   │   │   ├── inventory/
│   │   │   ├── hr/
│   │   │   ├── reports/
│   │   │   ├── notifications/
│   │   │   └── audit/
│   │   ├── integrations/
│   │   ├── jobs/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   └── tests/
│
├── docs/
│   ├── TRD.md
│   ├── API.md
│   └── architecture/
├── .gitignore
├── README.md
└── package.json
```

Each backend module should normally contain:

``` text
module-name/
├── module.routes.ts
├── module.controller.ts
├── module.service.ts
├── module.model.ts
├── module.validation.ts
└── module.test.ts
```

Keep naming consistent if the team chooses JavaScript instead of
TypeScript.

------------------------------------------------------------------------

## 17. Phased implementation plan

The BRD describes a broad CRM and ERP platform. Implement it in
controlled phases, with working end-to-end flows at each milestone.

### Phase 0 --- Foundation

-   Confirm business rules and permission matrix.
-   Set up repository, React app and Express API.
-   Configure MongoDB and environments.
-   Establish UI shell, API conventions, validation and error handling.
-   Implement logging, seed data and CI checks.

**Deliverable:** running application foundation.

### Phase 1 --- Authentication and CRM

-   Login, user management and role permissions.
-   Department and project data scope.
-   Lead creation, assignment, pipeline and activity history.
-   Follow-ups, reminders and site visits.
-   Customer conversion.
-   Sales dashboard with sample/source analytics.

**Deliverable:** working lead-to-customer workflow.

### Phase 2 --- Quotations and projects

-   Item master and quotation templates.
-   Quotation builder, calculations, versioning and approval.
-   PDF generation and send workflow.
-   Project creation from accepted quotation.
-   Project budgets, stages and milestones.

**Deliverable:** lead-to-quotation-to-project workflow.

### Phase 3 --- Invoices and finance foundation

-   Invoice numbering and GST fields.
-   Customer receipts and offline payment recording.
-   Chart of accounts and journal engine.
-   Accounts receivable/payable.
-   Maker-checker approval.
-   Finance dashboard and core reports.

**Deliverable:** traceable invoice-to-accounting workflow.

### Phase 4 --- Payments and reconciliation

-   Payment gateway sandbox integration.
-   Signed webhook processing and idempotency.
-   Refund approval.
-   Bank statement import and matching.
-   Gateway settlement reconciliation.
-   Financial reports and export.

**Deliverable:** online collection and reconciliation workflow.

### Phase 5 --- Construction ERP

-   Vendors and contractors.
-   Purchase requests and purchase orders.
-   Vendor bills and payable tracking.
-   Inventory, site stores and stock movements.
-   Project expenses and budget vs actual.
-   Procurement and project dashboards.

**Deliverable:** project cost and material tracking.

### Phase 6 --- HR, integrations and customer portal

-   Employee records and approved payroll workflow.
-   WhatsApp/Instagram/telephony integrations, subject to API access.
-   Customer portal if included in release scope.
-   Advanced notifications and scheduled reports.
-   Data migration and Tally/Excel export refinements.

**Deliverable:** expanded operational platform.

### Phase 7 --- Hardening and production release

-   Security and permission audit.
-   Load/performance tests.
-   Backup restore drill.
-   UAT and defect resolution.
-   Production monitoring and operational handover.

**Deliverable:** production-ready release.

------------------------------------------------------------------------

## 18. Team development workflow

For a student or small development team, assign clear module ownership
while keeping shared contracts consistent.

Suggested responsibilities: - **Frontend:** application shell, reusable
components, module screens and API integration. - **Backend:** Express
architecture, authentication, business services and API contracts. -
**Database:** Mongoose schemas, indexes, seed scripts and data
integrity. - **Integration/QA:** payment/webhook sandbox, test
scenarios, API documentation and end-to-end validation.

Team rules: 1. Create feature branches; do not commit directly to the
main branch. 2. Open pull requests for review. 3. Agree on API contracts
before frontend/backend work proceeds in parallel. 4. Use shared enums
and validation rules for statuses. 5. Keep secrets out of Git. 6. Add
tests for every financial calculation and permission rule. 7. Do not
merge incomplete placeholder integrations as if they were
production-ready.

------------------------------------------------------------------------

## 19. Risks and technical considerations

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  Large scope for a single release    Deliver in phases; prioritise
                                      lead-to-cash and project-cost
                                      visibility

  Accounting errors                   Finance stakeholder approval of
                                      chart of accounts and posting
                                      rules; automated balancing tests

  Duplicate webhook events            Idempotency keys and provider event
                                      tracking

  Incorrect access to sensitive       Server-side RBAC, data scope and
  records                             negative permission tests

  Third-party API restrictions        Confirm provider eligibility and
                                      permissions early; maintain manual
                                      fallback

  Complex GST/TDS cases               Configurable rules and qualified
                                      accountant validation

  Inventory mismatch                  Append-only stock movement history
                                      and reconciliation

  Data loss                           Automated backups and tested
                                      restore process

  Unbounded reports / slow queries    Indexing, aggregation review,
                                      pagination and performance tests

  Team integration conflicts          Agreed schemas, API contracts,
                                      branch and PR workflow
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 20. Definition of done

The project can be considered ready for its agreed release when:

-   The approved release scope is implemented.
-   User roles and data restrictions match the approved permission
    matrix.
-   Critical CRM, quotation, invoice and finance workflows pass
    end-to-end tests.
-   Financial calculations and journal balancing pass automated tests
    and finance review.
-   Payment webhooks are signature-verified and idempotent in the
    selected provider's sandbox/production configuration.
-   Sensitive actions are audited.
-   No posted financial transaction can be silently deleted or altered.
-   Reports reconcile with underlying source records.
-   Backup and restore procedures are tested.
-   API and setup documentation are available.
-   Business stakeholders complete user acceptance testing.

------------------------------------------------------------------------

## 21. Items requiring business sign-off

The following decisions are not fully specified in the BRD and must not
be guessed during implementation:

1.  Exact legal entity, GST registrations, financial-year and invoice
    numbering configuration.
2.  Approved chart of accounts and journal posting rules.
3.  GST, TDS, retention and rounding rules for each applicable
    transaction type.
4.  Discount, payment, refund, write-off and payroll approval
    thresholds.
5.  Payment gateway selection, settlement rules and refund policy.
6.  WhatsApp, Instagram and telephony provider accounts and API
    permissions.
7.  Whether customer portal and digital signatures are required in the
    first release.
8.  HR attendance, leave and payroll calculation policies.
9.  Inventory valuation method and stock adjustment approval policy.
10. Data retention, customer data deletion and document access policy.
11. Hosting provider, Indian region, budget and operational ownership.
12. Data migration templates and source-system quality.

------------------------------------------------------------------------

## 22. Source alignment

This TRD is based on the supplied **"BRD - Integrated CRM and ERP for
Real Estate Construction Agency" (14 pages, version 0.1 draft for
review)**.

Key source areas translated into this technical design: - Pages 1--2:
business vision, objectives, scope and user groups. - Pages 3--5: roles,
permission matrix, data scoping, maker-checker and CRM lead sources. -
Pages 5--7: lead pipeline, follow-ups, quotation and invoice
requirements. - Pages 8--10: accounting, receivables/payables,
reconciliation, GST/TDS and payment gateway. - Pages 11--12:
construction ERP, inventory, recommended features and dashboards. -
Pages 13--14: non-functional requirements, integration, migration and
hosting.

Where the BRD leaves implementation details open, this document
identifies them as proposed technical decisions or items requiring
business sign-off. It does not treat future integrations or statutory
filing capabilities as already available.

------------------------------------------------------------------------

**End of Technical Requirements Document**
