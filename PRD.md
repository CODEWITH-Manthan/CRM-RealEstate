# Product Requirements Document (PRD)
## Integrated CRM & ERP for a Real Estate Construction Agency

| Document field | Details |
|---|---|
| Document | Product Requirements Document |
| Version | 1.0 |
| Status | Initial product baseline; business review required |
| Product | Integrated CRM & ERP |
| Business domain | Real estate and construction |
| Primary users | Owner, admins, department managers, staff, customers, vendors and contractors |
| Geography / currency | India / INR (assumed by BRD) |
| Tax context | GST and applicable TDS |
| Source | BRD v0.1 draft for review |
| Technical companion | `TRD.md` |
| Data companion | `DATABASE.md` |

> **Product rule:** The approved BRD is the source of business scope. This PRD organizes its requirements into user-facing capabilities and acceptance criteria. Items marked “confirm” are decisions that the business must approve; they are not silently assumed.

---

## 1. Product vision

Build one responsive web application that follows a customer from the first enquiry through lead management, site visit, quotation, project execution, invoicing, collection and accounting. The same system must connect project operations, procurement, inventory, vendors, contractors and HR/payroll to finance.

The central product principle is **one reliable record for every business event**. Leads, customers, projects, invoices, receipts, vendor bills, expenses and ledger entries must be connected so authorised users can understand the status and profitability of each project.

## 2. Business problem

The agency currently receives enquiries through phone, WhatsApp and Instagram, while information is spread across personal chats and spreadsheets. Quotations and invoices are prepared manually. Payments, site expenses and vendor dues are difficult to match to projects, making it hard for the owner to see cash position and project profitability.

## 3. Product goals and success measures

Targets below are stated in the BRD and are subject to business confirmation.

| Goal | Success measure |
|---|---|
| Capture enquiries centrally | 100% of enquiries logged with a source |
| Respond to leads quickly | First response within 15 minutes during working hours |
| Produce quotations quickly | Template-based quotation in under 10 minutes |
| Invoice and collect efficiently | Invoice raised on milestone completion; payment link included with every invoice |
| Give finance visibility | Transactions visible with project, party, mode and status; daily cash/bank view |
| Control access | One Super Admin, three Admins, remaining access by designation and department |
| Understand project performance | Budget vs actual project cost updated as expenses are posted |

## 4. Users and stakeholders

| User group | Main needs |
|---|---|
| Owner / Director | Cash and bank position, collections, dues, project profit, approvals and full control |
| Super Admin | Full system administration, role structure, payment gateway configuration, audit visibility and high-value approvals |
| Admins (3) | Manage users below Admin; administer and approve within assigned business area |
| Department managers | Manage team records and approvals within Sales, Finance, Projects, Procurement or HR |
| Finance / Accounts | Invoices, receipts, payments, ledgers, reconciliation, GST/TDS reports |
| Sales / CRM | Leads, unified conversations, follow-ups, site visits and quotations |
| Project / Site team | Project budgets, milestones, material requests, progress and site expenses |
| Procurement / Stores | Purchase orders, vendor bills, stock and site transfers |
| HR | Employee and payroll workflows |
| Customers | View quotations, invoices and statements; pay online (portal is a “Should” item) |
| Vendors / Contractors | Receive orders and payment information; submit or view relevant bills/statements where enabled |

## 5. Scope and release boundaries

### 5.1 In scope

- CRM and lead management for calls, WhatsApp, Instagram, website/Facebook forms, walk-ins and referrals.
- Unified inbox, lead assignment, pipeline, reminders, call tracking and source analytics.
- Quotation templates, item master, costing, approvals, versioning, PDF generation and sending.
- Invoice creation, numbering, GST fields, milestone billing, payment links, receipts and statements.
- Finance and accounting: double-entry ledger, chart of accounts, journals, receivables, payables, cash/bank, reconciliation, GST/TDS reporting and financial statements.
- Payment gateway flows, webhooks, refunds and settlement reconciliation.
- Project management, budgets, stages, milestones and document storage.
- Procurement, vendors/contractors, purchase orders and vendor bills.
- Inventory and stores: stock receipt, issue, transfer, return, wastage and low-stock alerts.
- HR/payroll workflows.
- Role-based permissions, maker-checker approvals, audit trail, dashboards, notifications and exports.
- One-time data import for customers, vendors, items and opening balances, with validation report.

### 5.2 Out of scope for first release

- Native iOS or Android applications.
- IoT or drone site monitoring.
- Full statutory payroll filing (PF/ESI returns).
- Direct GST portal filing.
- Property listing portal or buyer-facing website.
- Full banking-core functionality.

### 5.3 Priority definitions

- **Must:** required for the core product and financial control.
- **Should:** valuable capability; can be scheduled after core workflows.
- **Could:** optional enhancement subject to time and budget.

## 6. Functional requirements

### 6.1 Authentication, users and access control

**Requirements**
1. Support exactly one Super Admin and three Admin accounts as specified by the BRD; confirm whether this fixed count remains a production rule.
2. Support department managers and designation-based staff.
3. Permissions must be configurable per module and action: view, create, edit, approve, delete and export.
4. Super Admin alone can create/remove Admins, change role structure, configure payment gateway keys, view the full audit log and approve write-offs/refunds above the configured limit.
5. Super Admin cannot be deleted or demoted; a second Super Admin cannot be created.
6. Admins cannot edit one another or the Super Admin.
7. Data visibility must be scoped by department, record ownership/assignment and project assignment.
8. Two-factor authentication is mandatory for Super Admin, Admin and finance roles.
9. Sensitive bank details, salary and customer identity documents must be hidden unless explicitly permitted.
10. Login, sensitive-data views, edits and approvals must be audited.

**Acceptance criteria**
- A user cannot access a module or action outside their effective permissions, including through direct API calls.
- A staff user sees only their own/assigned records and authorised project data.
- A user who creates a payment, refund, journal entry or payroll run cannot approve that same record.
- Attempts to delete/demote the Super Admin or create another Super Admin are rejected.
- Privileged users are required to complete the configured second factor.

### 6.2 CRM and lead management

**Lead sources**
- Phone calls, WhatsApp, Instagram, website/Facebook forms, walk-ins and referrals are supported as specified.
- Property portal import is optional.

**Requirements**
1. Create one lead record for every enquiry and preserve source, owner, next follow-up date and conversation history.
2. Integrate an official WhatsApp Business Platform number. Replies should be possible inside the CRM.
3. Provide a unified inbox for WhatsApp and Instagram conversations alongside call logs, with filters for lead, owner and status.
4. Match new inbound phone numbers or Instagram users to existing leads where possible to prevent duplicates.
5. Support manual, round-robin or rule-based assignment by source, location or project type; managers can reassign.
6. Pipeline stages: New, Contacted, Site visit scheduled, Site visit done, Quotation sent, Negotiation, Booked (won), Lost.
7. Record follow-up tasks, reminders, overdue alerts and each executive’s daily follow-up list.
8. Support approved WhatsApp templates for greetings, site-visit reminders, quotation sent and payment reminders. Track opt-in.
9. Lead profile fields include name, phone, email, city, budget, property/construction type, plot size, timeline, source, campaign, notes and attachments.
10. Support basic lead scoring from budget, response and engagement, plus manual tags.
11. Convert a won lead into a customer, project and draft quotation/invoice while carrying over relevant information.
12. Track call duration, outcome and recording; restrict recording access by role.
13. Report leads, conversion rate and revenue by source/campaign.

**Acceptance criteria**
- A lead can be traced to its source and current owner.
- A follow-up can be assigned a due date and appears in the responsible user’s daily list.
- Duplicate inbound identifiers are matched or flagged for review rather than silently creating duplicate leads.
- A won lead conversion creates linked records without losing the original lead history.
- WhatsApp messages are sent only where required consent/opt-in is recorded.
- Users without call-recording permission cannot open or download recordings.

### 6.3 Quotations

**Requirements**
1. Provide reusable templates for residential, commercial, renovation and interiors work.
2. Maintain an item master for materials, labour and services, including unit, rate and tax.
3. Support line items with description, quantity, unit, rate, discount and tax; sections such as civil, electrical and finishing; optional items and alternatives.
4. Calculate subtotal, discount, GST (CGST/SGST or IGST according to applicable place-of-supply treatment), contingency and grand total in INR.
5. Maintain internal cost and margin per line, visible only to authorised roles; customer copy must not expose internal costing.
6. Support milestone payment schedules expressed as percentages.
7. Save revisions as v1, v2 and so on; preserve history and show the customer the latest approved version.
8. Require manager approval for discounts above a configurable threshold.
9. Generate branded PDF with company details, terms and validity date; send through WhatsApp or email.
10. Track Draft, Pending approval, Sent, Viewed, Accepted, Rejected and Expired.
11. Remind the owner before quotation expiry.
12. On acceptance, create the project, budget and milestone invoices in one controlled workflow.

**Acceptance criteria**
- Totals are calculated consistently from saved line items and tax settings.
- Customer-facing output never includes internal cost/margin fields.
- An above-threshold discount cannot be sent until approval is recorded.
- Editing a sent quotation creates a new revision; prior revisions remain available.
- Acceptance creates linked project/budget/milestone records without duplicating the quotation.

### 6.4 Invoices and customer statements

**Requirements**
1. Support tax invoice, proforma invoice, advance/milestone invoice, running-account (RA) bill, credit note, debit note and payment receipt.
2. Generate an unbroken financial-year series per invoice type (example format: `INV/2026-27/0001`). Numbers cannot be reused or deleted; cancellation requires a reason.
3. Store both parties’ GSTIN, HSN/SAC, place of supply, CGST/SGST/IGST split, reverse-charge flag, and applicable TDS/retention details.
4. Create invoices from quotations, milestones, purchase orders (vendor bills) or manually.
5. Include a payment link and UPI QR where gateway configuration supports it.
6. Generate PDF and send by WhatsApp/email; record delivery/view status.
7. Track Draft, Approved, Sent, Partly paid, Paid, Overdue and Cancelled.
8. Apply part-payments and advances to balances.
9. Send reminders before and after due date, with escalation to the account owner.
10. Support scheduled recurring/staged invoices.
11. Keep data structure ready for e-invoice IRN/QR integration if applicable; integration decision is pending.
12. Provide a customer/project statement showing invoices, payments, balance and next due amount.

**Acceptance criteria**
- Invoice numbers are unique and cannot be reused after cancellation.
- A posted invoice is linked to receivables and accounting entries.
- Part-payment changes the outstanding balance correctly.
- Customer statement totals reconcile to the underlying invoices and receipts.
- Cancellation and correction preserve the original record and reason.

### 6.5 Finance and accounting (core)

**Requirements**
1. Maintain a double-entry general ledger and construction-oriented chart of accounts covering assets, liabilities, income, direct project costs and overheads.
2. Generate accounting entries from invoices, receipts, vendor bills, payments, payroll and stock movements.
3. Manual journal entries require approval.
4. Support financial years, period locking after month-end and opening-balance import.
5. Tag entries with project, department and cost head.
6. Provide a transaction view with date/time, unique ID, type, party, linked invoice/bill, project, cost head, amount, tax, TDS, net amount, currency, mode, gateway/bank/cheque references, status, creator, approver, last editor and attachments.
7. Filter/search transactions by date, project, party, mode, status, amount and user; export to Excel/PDF.
8. Highlight failed and pending payments until resolved.
9. Provide accounts receivable ageing (0–30, 31–60, 61–90, 90+ days) by customer and project.
10. Provide accounts payable with due dates, approval flow, part-payments and payment advice.
11. Show daily cash/bank balances, expected invoice inflows, expected bill outflows and a 30-day cash forecast.
12. Support petty cash/site cash books with imprest limits and expense claims with bill uploads.
13. Track customer advances and security deposits separately; track contractor retention until release.
14. Import bank statements (CSV/Excel or supported feed), automatically suggest matches and allow manual matching.
15. Reconcile gateway settlements, including fees and GST on fees.
16. Maintain cheque states: issued, deposited, cleared and bounced.
17. Provide GST output/input tax-credit reports, GSTR-1/GSTR-3B-ready reports and HSN summary.
18. Track TDS section, rate, challan and certificate for applicable vendor/contractor payments.
19. Export to Tally or standard Excel formats.
20. Provide trial balance, P&L, balance sheet, cash flow, day book, ledger statements, project budget vs actual, outstanding reports and GST/TDS summaries.
21. Do not delete posted transactions. Correct them through reversal entries with reasons.
22. Provide audit trail and alerts for unusual activity, including large cash payments and edits after period lock.

**Acceptance criteria**
- Every posted journal balances: total debits equal total credits.
- A source transaction and its generated journal entries can be navigated to one another.
- A user cannot approve their own payment, refund, journal or payroll record.
- A locked accounting period rejects unauthorised posting/editing.
- Posted financial records cannot be hard-deleted through UI or API.
- Project cost reports reflect posted expenses and stock costs, not unapproved drafts.
- Reports can be drilled down to underlying transactions.

> GST, TDS, retention, chart-of-accounts and posting rules require review by the agency’s accountant before production use. The product must not invent statutory calculations or tax treatment.

### 6.6 Payment gateway

**Requirements**
1. Integrate one PCI-DSS-compliant Indian payment gateway selected by the business (examples in BRD: Razorpay, Cashfree, PayU or similar).
2. Support UPI, cards, netbanking and wallets where the selected provider supports them; EMI is optional.
3. Accept payments through invoice links, customer portal, WhatsApp links and staff-recorded offline modes (cash, cheque, bank transfer).
4. Confirm payment status using signed gateway webhooks; browser redirects alone are not proof of payment.
5. Successful payments update invoice balance, create a receipt and post the approved accounting event.
6. Log failed and pending transactions and support status re-check.
7. Support full/partial refund requests, approval and accounting treatment.
8. Reconcile daily settlements, gateway fees and GST on fees.
9. Do not store card data. Encrypt gateway keys; only Super Admin can configure them.
10. Optional vendor/contractor payouts require maker-checker approval.

**Acceptance criteria**
- Invalid webhook signatures are rejected and logged.
- Duplicate webhook delivery does not create duplicate receipts or ledger postings.
- A payment is marked successful only after server-side verification.
- Refunds follow configured approval limits and retain a traceable link to the original payment.

### 6.7 Projects and construction operations

**Requirements**
- Project master includes client, site, type, start/end dates and linked quotation/customer.
- Maintain budget by cost head, stages, milestones and progress percentage.
- Store project documents such as drawings, permits and agreements.
- Show budget vs actual and alert at 80% and 100% of budget.
- Site/project staff access is limited to assigned projects.
- Support material requests and site expenses linked to projects.
- Recommended features: site daily progress report with photos, labour count, work done and issues; mobile-friendly site views; RERA/compliance tracker where applicable.

**Acceptance criteria**
- Every project has a customer and an identifiable owner/manager.
- Budget consumption can be traced to posted project costs.
- A user assigned to one project cannot access another project’s restricted records.
- Budget threshold alerts are generated at configured 80% and 100% levels.

### 6.8 Procurement, vendors and inventory

**Requirements**
- Maintain vendors and contractors, including relevant tax and payment details.
- Create purchase orders with items, quantities, rates, taxes, delivery details and approvals.
- Track vendor bills, due dates, part-payments, TDS and retention where applicable.
- Maintain item master and multiple site stores.
- Record stock-in, stock-out, inter-site transfer, issue to project, wastage and returns.
- Alert on minimum stock.
- Link stock movements and project issues to the accounting/costing workflow.
- Show open purchase orders, pending deliveries, low stock and vendor dues on the procurement dashboard.

**Acceptance criteria**
- Stock cannot be silently changed; each change is represented by a movement record.
- Transfers create a matching issue from one store and receipt into another.
- Project material issues identify the receiving project.
- Vendor bills and payments remain traceable to vendor and project where relevant.

### 6.9 HR and payroll

**Requirements**
- Maintain employee records and payroll runs as required for internal HR/payroll workflows.
- Restrict salary and sensitive employee data to explicitly authorised roles.
- Apply maker-checker to payroll runs.
- Full statutory PF/ESI filing is out of scope for first release.

**Acceptance criteria**
- Users without HR/salary permission cannot view salary details.
- Payroll creator cannot approve the same payroll run.
- Payroll postings are traceable to the approved payroll run.

### 6.10 Dashboards, notifications and reports

**Role dashboards**
- **Owner:** cash/bank balance, collections this month, overdue receivables, payables due, project profit, lead funnel and top sources.
- **Finance:** pending approvals, unreconciled transactions, failed payments, GST/TDS due and ageing.
- **Sales:** new leads, follow-ups due, site visits, pending quotations, conversion by executive and source.
- **Project:** budget vs actual, milestone status, material requests, site expenses and delays.
- **Procurement/Stores:** open POs, pending deliveries, low stock and vendor dues.

**Notifications**
In-app, email and WhatsApp notifications for follow-ups, quotation viewed/accepted, invoice due/overdue, payment received/failed, pending approval, low stock and document expiry. Users can configure alert preferences.

**Reports**
- PDF and Excel export.
- Scheduled daily/weekly email reports to selected users.
- Dashboard figures must drill down to source records.

**Acceptance criteria**
- Dashboard values are permission-filtered.
- Clicking a dashboard metric opens the relevant filtered records.
- Scheduled reports are sent only to authorised recipients.

### 6.11 Documents, portal and optional features

- Document management with version history and expiry alerts: **Should**.
- Customer portal for quotations, invoices, statements and online payment: **Should**.
- RERA/compliance tracker where applicable: **Should**.
- Site daily progress report: **Should**.
- In-app/email/WhatsApp task and approval notifications: **Should**.
- Digital signature on quotations and agreements: **Could**.
- Multi-company/multi-branch: **Could**.

## 7. Non-functional requirements

| Area | Requirement |
|---|---|
| Security | HTTPS, encryption at rest, hashed passwords, privileged-user 2FA, common web-attack protection and regular vulnerability testing |
| Privacy | Consent record for WhatsApp; personal-data handling aligned with India’s DPDP Act; customer data export/deletion requests handled through controlled workflows |
| Availability | Target 99.5% uptime during business hours |
| Backup | Daily automatic backups; monthly restore test |
| Recovery | Recovery within 4 hours and no more than 24 hours of data loss (BRD targets; validate with hosting design) |
| Performance | Normal pages under 3 seconds; reports over one year of data under 15 seconds |
| Usability | Responsive web application; mobile-friendly site views |
| Integrations | Open APIs/webhooks for telephony, WhatsApp, Instagram, payment gateway, email and SMS |
| Migration | Import customers, vendors, items and opening balances with validation report |
| Hosting | Indian cloud region preferred for data residency |

## 8. Product workflows

### 8.1 Lead to project
Enquiry received → identify/create lead → assign owner → conversation and follow-ups → site visit → quotation preparation → discount approval if required → quotation sent → accepted → customer/project/budget/milestones created.

### 8.2 Project milestone to collection
Milestone becomes billable → invoice prepared → approval → invoice number assigned → PDF/payment link sent → customer pays online/offline → payment verified/recorded → receipt and accounting posting → reconciliation → customer statement updated.

### 8.3 Purchase to project cost
Material requirement → purchase request/order → approval → goods received into store → stock movement recorded → material issued to project → vendor bill recorded → payment approved and paid → accounting/project cost updated.

### 8.4 Financial correction
Identify error → create reversal/credit/debit correction as permitted → provide reason and reference → approval where required → preserve original transaction and audit history.

## 9. Product-wide business rules

1. A financial event must not be posted twice.
2. Posted transactions are not deleted; corrections use reversals with reasons.
3. Financial approvals enforce maker-checker and amount thresholds.
4. Every financial record should carry relevant party, project, cost head and source-document references.
5. Internal cost/margin and sensitive personal/financial fields are permission-controlled.
6. Customer communication opt-in must be stored before applicable WhatsApp messaging.
7. External payment status is verified server-side.
8. Invoice numbering is unique, sequential within the configured series and non-reusable.
9. Draft, pending-approval and rejected records must not be included in posted financial totals.
10. All critical actions must be auditable.

## 10. Dependencies and external services

- Official WhatsApp Business Platform / Meta API access and approved templates.
- Instagram Business/Meta API access and permissions; availability/cost to be confirmed.
- Cloud telephony provider and call-recording permissions.
- Payment gateway merchant account and webhook configuration.
- Email/SMS providers.
- Object storage for documents, PDFs and call recordings.
- Accountant-approved chart of accounts, GST/TDS and posting rules.
- Existing data files for migration and mapping.

## 11. Open decisions requiring business sign-off

| Decision | Why it matters |
|---|---|
| Confirm one Super Admin and exactly three Admins | Determines account provisioning and role constraints |
| Final department/designation permission matrix | Determines data visibility and approval rights |
| Approval thresholds for payments, refunds, journals, payroll and discounts | Prevents hard-coded assumptions |
| Legal entities, GST registrations and financial-year rules | Determines invoice series and tax handling |
| Chart of accounts and automatic journal mapping | Required for trustworthy accounting |
| GST/TDS/retention rules and accountant review | Statutory correctness |
| Payment gateway provider and refund policy | Integration and settlement flow |
| WhatsApp, Instagram and telephony providers | API availability, cost and permissions |
| Whether customer/vendor portal is in first release | Scope and authentication design |
| Payroll components and approval process | HR and finance behavior |
| Hosting provider, Indian region and retention periods | Security, residency and recovery |
| Migration templates and opening-balance validation | Data quality |
| Whether multi-company/multi-branch is needed | Data partitioning and reporting |

## 12. Release approach

The following is a suggested dependency-based sequence, not a date commitment:

1. **Foundation:** authentication, users/roles, audit, master data, project/customer/vendor basics.
2. **CRM:** leads, pipeline, follow-ups, inbox integration foundations and quotation workflows.
3. **Billing:** accepted quotations, milestones, invoices, PDF and customer statements.
4. **Finance core:** chart of accounts, journals, receipts/payments, receivables/payables, approvals and financial reports.
5. **Payment and reconciliation:** gateway, webhooks, refunds, settlement and bank statement matching.
6. **Construction operations:** projects, procurement, inventory, vendor bills and site expenses.
7. **HR and enhancements:** payroll, customer portal, document expiry, DPR, RERA tracker and scheduled reports.
8. **Hardening and launch:** migration, security review, backup restore test, UAT and production readiness.

## 13. Definition of product acceptance

The product is ready for business acceptance when:
- All Must-have workflows are implemented and pass agreed UAT scenarios.
- Access control is enforced in both UI and API.
- Financial postings balance and are traceable to source records.
- Maker-checker, approval thresholds, period locks and immutable transaction behavior work.
- Invoice numbering, payment verification and reconciliation pass test cases.
- Project costs and budget-vs-actual reports reconcile to posted transactions.
- Required exports, migration validation, backups and restore tests are demonstrated.
- Business owner and finance/accounting representative sign off on tax/accounting behavior.
