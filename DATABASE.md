# Database Design Document
## Integrated CRM & ERP for a Real Estate Construction Agency

| Document field | Details |
|---|---|
| Document | Database Design / Data Dictionary |
| Version | 1.0 |
| Database | MongoDB |
| ODM | Mongoose |
| Companion documents | `PRD.md`, `TRD.md` |
| Source | BRD v0.1 draft and the project's MERN technical design |

> This is a logical data model for implementation. Exact field types, indexes and collection boundaries may be refined during coding, but changes must remain consistent with the PRD and TRD. Accounting/tax posting rules require business and accountant sign-off.

---

## 1. Database design principles

1. Use MongoDB collections for independently managed business entities.
2. Use MongoDB `ObjectId` references for relationships between collections.
3. Embed small, bounded value objects (such as address snapshots or line-item tax breakdowns) when they belong to one parent record and are normally read together.
4. Use separate collections for high-volume or independently searchable records: messages, activities, audit events, stock movements, payments and journal entries.
5. Store money as integer minor units (paise) where practical, or use MongoDB `Decimal128`; do not use JavaScript floating-point arithmetic for financial totals. Standardise one representation across the application.
6. Store timestamps in UTC; display them in the user's configured timezone.
7. Store currency explicitly; default business currency is INR per BRD assumption.
8. Preserve historical snapshots for issued quotations, invoices, purchase orders and posted accounting records so later master-data edits do not rewrite history.
9. Use soft deletion only for non-posted operational records where permitted. Posted financial records must not be hard-deleted.
10. Add `createdAt`, `updatedAt`, `createdBy`, `updatedBy` where relevant. Financial records also need approval/posting metadata.
11. Apply tenant/company scoping only if multi-company support is approved. Multi-company is marked Could in the BRD and must not be assumed in the first release.
12. Validate references and permissions in the service layer; MongoDB references alone do not enforce business integrity.

## 2. Naming conventions

- Collection names: plural, lowercase (e.g. `leads`, `invoices`, `journalentries`).
- Model names: singular PascalCase (e.g. `Lead`, `Invoice`, `JournalEntry`).
- Field names: `camelCase`.
- References: `<entity>Id`, e.g. `customerId`, `projectId`, `createdBy`.
- Enumerations: stable uppercase or documented string constants; never use display labels as database codes.
- Every external integration event should have a provider and provider reference/idempotency key.

## 3. Common fields

Recommended shared metadata:

```js
{
  _id: ObjectId,
  createdAt: Date,
  updatedAt: Date,
  createdBy: ObjectId, // ref: users
  updatedBy: ObjectId, // ref: users
  isArchived: Boolean  // only where archival is allowed
}
```

For approval-controlled records:

```js
{
  status: String,
  approvalStatus: "not_required" | "pending" | "approved" | "rejected",
  submittedForApprovalAt: Date,
  approvedAt: Date,
  approvedBy: ObjectId, // ref: users
  rejectedAt: Date,
  rejectedBy: ObjectId, // ref: users
  rejectionReason: String
}
```

For financial posting:

```js
{
  postingStatus: "unposted" | "posted" | "reversed",
  postedAt: Date,
  postedBy: ObjectId, // ref: users
  journalEntryId: ObjectId, // ref: journalentries
  reversalOfId: ObjectId,   // ref: source record or journal entry, as applicable
  reversalReason: String
}
```

Do not blindly add all common fields to every collection; use only those that make sense.

## 4. Core collections

### 4.1 Identity, roles and permissions

#### `users`
Purpose: login identity and staff account.

| Field | Type | Notes |
|---|---|---|
| `name` | String | Required |
| `email` | String | Normalised; unique where present |
| `phone` | String | Normalised; unique where business rules require |
| `passwordHash` | String | Never store plaintext |
| `roleId` | ObjectId | Ref `roles` |
| `departmentId` | ObjectId | Ref `departments` |
| `designationId` | ObjectId | Ref `designations` |
| `managerId` | ObjectId | Ref `users`, optional |
| `assignedProjectIds` | ObjectId[] | Project-level scope |
| `isActive` | Boolean | Disable access without deleting history |
| `twoFactorEnabled` | Boolean | Required for privileged/finance roles |
| `twoFactorSecretEncrypted` | String | Encrypted; never return in API |
| `lastLoginAt` | Date | Optional |
| `sessionVersion` | Number | Supports session/token invalidation |

Indexes: unique normalised email; phone index where applicable; `{ roleId, departmentId, isActive }`.

#### `roles`
Purpose: named role such as Super Admin, Admin, Finance Manager, Accountant, Sales Manager, Sales Executive, Project Manager, Site Supervisor, Procurement and HR.

| Field | Type | Notes |
|---|---|---|
| `name` | String | Unique role name |
| `code` | String | Stable unique code |
| `tier` | String | `super_admin`, `admin`, `manager`, `staff`, or approved external tier |
| `isSystemRole` | Boolean | Protect built-in role definitions |
| `permissions` | Array | `{ module, actions: [view, create, edit, approve, delete, export] }` |
| `dataScope` | Object | Department, own/assigned records and project scope |
| `isActive` | Boolean | Retain old role references |

#### `departments`
Fields: `name`, `code`, `managerId`, `isActive`.

#### `designations`
Fields: `name`, `code`, `departmentId`, `defaultRoleId`, `isActive`.

#### `approvalpolicies`
Purpose: configurable maker-checker and amount thresholds.

Fields:
- `module` (payments/refunds/journals/payroll/quotations/purchase orders as approved)
- `action`
- `amountFrom`, `amountTo`, `currency`
- `requiredRoleIds` / `requiredTier`
- `requiresDifferentApprover` (true for maker-checker)
- `isActive`, effective dates

The exact thresholds and approver rules are business decisions; seed no arbitrary production limits.

### 4.2 CRM and communication

#### `leads`
Fields:
- Identity: `name`, `phone`, `email`, `city`
- Requirement: `budget`, `propertyType`, `constructionType`, `plotSize`, `timeline`
- Acquisition: `source`, `campaign`, `sourceReference`
- Pipeline: `stage`, `lostReason`, `score`, `tags`
- Ownership: `ownerId`, `departmentId`, `assignedAt`
- Duplicate control: `phoneNormalized` (last 10 digits), unique — one lead per phone number. Apply to an existing database with `npm run db:indexes` (dry run), then `npm run db:indexes -- --apply`.
- Follow-up: `nextFollowUpAt`, `lastContactedAt`
- Conversion: `convertedAt`, `customerId`, `projectId`, `quotationId`
- `notes`, `attachments[]`, `consent` snapshot

Suggested stages: `new`, `contacted`, `site_visit_scheduled`, `site_visit_done`, `quotation_sent`, `negotiation`, `booked`, `lost`.

Indexes: `{ phone: 1 }`, `{ ownerId: 1, stage: 1, nextFollowUpAt: 1 }`, `{ source: 1, createdAt: -1 }`, text/search index for name/email where supported. Use a normalised phone field for duplicate detection.

#### `leadactivities`
Purpose: timeline of calls, notes, follow-ups, site visits, stage changes and assignments.

Fields: `leadId`, `type`, `title`, `description`, `dueAt`, `completedAt`, `outcome`, `assignedTo`, `createdBy`, `metadata`.

Indexes: `{ leadId: 1, createdAt: -1 }`, `{ assignedTo: 1, dueAt: 1, completedAt: 1 }`.

#### `conversations`
Fields: `channel` (`whatsapp`, `instagram`, `phone`, `email`, etc.), `leadId`, `customerId`, `externalContactId`, `providerConversationId`, `assignedTo`, `status`, `lastMessageAt`, `optInStatus`.

#### `messages`
Fields: `conversationId`, `leadId`, `channel`, `direction`, `body`, `media[]`, `providerMessageId`, `deliveryStatus`, `sentAt`, `receivedAt`, `templateName`, `createdBy`, `rawProviderMetadata` (sanitised; avoid unnecessary personal data).

Indexes: `{ conversationId: 1, createdAt: -1 }`, `{ leadId: 1, createdAt: -1 }`, unique `{ channel: 1, providerMessageId: 1 }` with a partial filter on `providerMessageId` existing (a sparse compound index would still index rows that have `channel` but no provider id).

#### `calllogs`
Fields: `leadId`, `phone`, `providerCallId`, `direction`, `startedAt`, `durationSeconds`, `outcome`, `recordingStorageKey`, `recordingAccessPolicy`, `agentId`.

Recording access must be checked on every read/download request.

### 4.3 Customers and external parties

#### `customers`
Fields: `customerCode`, `name`, `phone`, `email`, `billingAddress`, `siteAddress`, `gstin`, `pan` (restricted), `contactPersons[]`, `sourceLeadId`, `status`, `notes`, `consentRecords[]`, `ownerId` and `departmentId` (data scope).

Indexes: `sourceLeadId` unique when set (a lead converts into at most one customer); `{ownerId, createdAt}` and `{departmentId, createdAt}` for scoped lists.

Store only identity information needed for business operations. Encrypt or tightly restrict sensitive identifiers.

#### `vendors`
Fields: `vendorCode`, `name`, `vendorType` (`vendor`, `contractor`, or both), `phone`, `email`, `address`, `gstin`, `pan` (restricted), `bankDetailsEncrypted`, `paymentTerms`, `tdsDefaults`, `retentionTerms`, `status`.

#### `employees`
Fields: `employeeCode`, `userId` (optional ref `users`), `name`, `departmentId`, `designationId`, `joiningDate`, `employmentStatus`, `contactDetails`, `bankDetailsEncrypted`, `salaryStructureId`, `documents[]`.

Salary and bank data must be protected by explicit field-level permissions.

### 4.4 Master data and configuration

#### `items`
Fields: `sku`, `name`, `description`, `category`, `itemType` (`material`, `labour`, `service`), `unit`, `defaultRate`, `defaultCost`, `taxCode`, `hsnSacCode`, `minimumStock`, `isActive`.

#### `quotationtemplates`
Fields: `name`, `constructionType`, `sections[]`, `defaultTerms`, `validityDays`, `isActive`.

#### `chartofaccounts`
Fields: `code`, `name`, `accountType`, `parentAccountId`, `normalBalance`, `isSystemAccount`, `isActive`. Account types must cover the accountant-approved construction chart (assets, liabilities, equity, income, direct project costs and overheads).

#### `taxcodes`
Fields: `code`, `taxType`, `rate`, `component` (CGST/SGST/IGST or applicable type), `hsnSacCode`, `effectiveFrom`, `effectiveTo`, `isActive`. Tax configuration must be accountant-approved and effective-dated.

#### `numberingsequences`
Fields: `documentType`, `financialYear`, `prefix`, `nextNumber`, `padding`, `isActive`. Use an atomic counter/transaction-safe allocation; never reuse issued numbers.

#### `financialperiods`
Fields: `financialYear`, `periodStart`, `periodEnd`, `status` (`open`, `locked`), `lockedAt`, `lockedBy`.

#### `companysettings`
Fields: `legalName`, `brandAssets`, `registeredAddress`, `gstRegistrations[]`, `financialYearStart`, `currency`, `timezone`, `invoiceTerms`, `notificationSettings`. One-company setup initially; multi-company is not assumed.

### 4.5 Quotations and billing

#### `quotations`
Fields:
- `quotationNumber`, `revisionNumber`, `rootQuotationId`
- `leadId`, `customerId`, `projectId`
- `templateId`, `constructionType`
- `sections[]`, `lineItems[]`
- `totals`: `subtotal`, `discountTotal`, `taxTotal`, `contingency`, `grandTotal`, `currency`
- `paymentSchedule[]`: `{ milestoneName, percentage, amount, sequence }`
- `internalCostTotal`, `internalMargin` (restricted; never include in customer DTO/PDF)
- `validUntil`, `terms`, `status`, approval metadata
- `sentAt`, `viewedAt`, `acceptedAt`, `rejectedAt`, `lostReason`
- `pdfStorageKey`, `customerSnapshot`, `companySnapshot`

Line item snapshot: `{ itemId, description, itemType, quantity, unit, rate, discount, taxCodeId, taxBreakdown, lineTotal, internalCost }`.

Indexes: `{ customerId: 1, createdAt: -1 }`, `{ leadId: 1, createdAt: -1 }`, `{ status: 1, validUntil: 1 }`, unique `{ quotationNumber: 1, revisionNumber: 1 }`.

Prefer immutable revision records. A new revision references the root quotation and prior revision; do not overwrite a sent revision.

#### `invoices`
Fields:
- `invoiceNumber`, `invoiceType`, `financialYear`
- `customerId`, `vendorId` (vendor bill use), `projectId`, `quotationId`, `milestoneId`, `purchaseOrderId`
- `issueDate`, `dueDate`, `placeOfSupply`
- `partySnapshot`, `companySnapshot`
- `lineItems[]` with description, quantity, unit, rate, discount, tax/HSN/SAC and totals
- `gstDetails`: `gstin`, `reverseCharge`, `cgst`, `sgst`, `igst`, `otherTax`
- `tdsDetails`, `retentionDetails`
- `subtotal`, `discountTotal`, `taxTotal`, `grandTotal`, `amountPaid`, `balanceDue`, `currency`
- `status`, `approvalStatus`, `postingStatus`
- `sourceType`, `sourceId`
- `pdfStorageKey`, `paymentLink`, `upiQrStorageKey`
- `cancelledAt`, `cancelledBy`, `cancellationReason`

Invoice types: `tax_invoice`, `proforma`, `advance`, `milestone`, `ra_bill`, `credit_note`, `debit_note`, `payment_receipt`, `vendor_bill` (confirm final classification with accounting design).

Indexes: unique `{ invoiceNumber: 1 }`, partial on `invoiceNumber` being a string (drafts have no number until issued, so they must not collide); `{ customerId: 1, issueDate: -1 }`; `{ projectId: 1, status: 1 }`; `{ status: 1, dueDate: 1 }`.

#### `invoicepayments`
Fields: `invoiceId`, `transactionId` (ref `financialtransactions`), `amountAppliedPaise`, `appliedAt`, `appliedBy`. Indexes: `{ invoiceId: 1, appliedAt: -1 }`, unique `{ transactionId: 1, invoiceId: 1 }`. This supports multiple payments per invoice and one payment allocated across invoices if business rules permit.

#### `milestones`
Fields: `projectId`, `name`, `sequence`, `description`, `plannedDate`, `completedAt`, `completionPercentage`, `billablePercentage`, `billableAmount`, `status`, `invoiceId`.

#### `customerstatements`
Usually generate on demand from invoices and payment allocations. Persist only if a dated statement snapshot/audit requirement is confirmed.

### 4.6 Finance and accounting

#### `financialtransactions`
Purpose: unified transaction register for receipts, payments, refunds, transfers and expenses.

Fields: `transactionNumber`, `type`, `transactionDate`, `partyType`, `partyId`, `projectId`, `costHeadId`, `invoiceId`, `vendorBillId`, `amount`, `taxAmount`, `tdsAmount`, `netAmount`, `currency`, `mode`, `cashBankAccountId`, `gatewayProvider`, `gatewayReference`, `bankReference`, `chequeNumber`, `status`, `createdBy`, `approvedBy`, `attachments[]`, `journalEntryId`, `idempotencyKey`.

Transaction status should distinguish initiated, success, failed, pending, refunded and reconciled states as required by the workflow. Avoid conflating payment status with accounting posting status.

Indexes: unique sparse `{ transactionNumber: 1 }`, unique `{ gatewayProvider: 1, gatewayReference: 1 }` partial on `gatewayReference` existing, unique `{ gatewayProvider: 1, gatewayOrderId: 1 }` partial on `gatewayOrderId` existing, `{ invoiceId: 1, transactionDate: -1 }`, `{ projectId: 1, transactionDate: -1 }`, `{ partyType: 1, partyId: 1, transactionDate: -1 }`, `{ status: 1, transactionDate: -1 }`.

#### `journalentries`
Fields: `entryNumber`, `entryDate`, `financialPeriodId`, `sourceType`, `sourceId`, `description`, `projectId`, `departmentId`, `costHeadId`, `lines[]`, `totalDebit`, `totalCredit`, `status`, `approvalStatus`, `postedAt`, `postedBy`, `reversalOfId`, `reversalReason`.

Each line: `{ accountId, debit, credit, partyType, partyId, projectId, costHeadId, taxCodeId, narration }`.

Invariant: sum of debit lines equals sum of credit lines; each line must not have both debit and credit greater than zero. Posted entries are immutable; correction uses a reversal and replacement entry.

Indexes: unique `{ entryNumber: 1 }`, `{ entryDate: 1, status: 1 }`, `{ projectId: 1, entryDate: -1 }`, `{ sourceType: 1, sourceId: 1 }`.

#### `cashbankaccounts`
Fields: `name`, `accountType` (`cash`, `bank`, `gateway_clearing`), `bankName`, `accountNumberMasked`, `accountNumberEncrypted`, `openingBalance`, `currency`, `ledgerAccountId`, `isActive`.

#### `bankstatements`
Fields: `accountId`, `statementPeriod`, `openingBalance`, `closingBalance`, `sourceFileKey`, `importedBy`, `importedAt`, `status`.

#### `bankstatementlines`
Fields: `statementId`, `transactionDate`, `valueDate`, `description`, `reference`, `debit`, `credit`, `runningBalance`, `matchedTransactionId`, `matchStatus`, `matchConfidence`.

#### `reconciliations`
Fields: `accountId`, `periodStart`, `periodEnd`, `statementId`, `matchedLineIds[]`, `unmatchedLineIds[]`, `status`, `completedBy`, `completedAt`, `notes`.

#### `costheads`
Fields: `name`, `code`, `category`, `ledgerAccountId`, `isDirectCost`, `isActive`.

#### `expenseclaims`
Fields: `employeeId`, `projectId`, `costHeadId`, `expenseDate`, `amount`, `taxAmount`, `description`, `receiptStorageKeys[]`, `status`, approval metadata, `transactionId`, `journalEntryId`.

#### `tdsrecords`
Fields: `partyType`, `partyId`, `sourceTransactionId`, `section`, `rate`, `taxableAmount`, `tdsAmount`, `challanReference`, `challanDate`, `certificateReference`, `financialYear`, `status`.

#### `retentions`
Fields: `vendorId`, `projectId`, `sourceBillId`, `originalAmount`, `releasedAmount`, `balanceAmount`, `dueForReleaseAt`, `status`, `releaseTransactionIds[]`.

#### `paymentgatewayevents`
Fields: `provider`, `eventId`, `eventType`, `paymentReference`, `signatureVerified`, `receivedAt`, `processedAt`, `processingStatus`, `errorMessage`, `payloadDigest`. Store only the minimum safe payload needed for traceability; never store card data. Enforce event idempotency.

### 4.7 Projects, procurement and inventory

#### `projects`
Fields: `projectCode`, `name`, `customerId`, `leadId`, `quotationId`, `projectType`, `siteAddress`, `startDate`, `expectedEndDate`, `actualEndDate`, `projectManagerId`, `assignedUserIds[]`, `status`, `progressPercentage`, `budgetTotal`, `documentIds[]`.

Indexes: unique `{ projectCode: 1 }`, `{ customerId: 1, status: 1 }`, `{ projectManagerId: 1, status: 1 }`.

#### `projectbudgets`
Fields: `projectId`, `version`, `costHeads[]` (`costHeadId`, `budgetAmount`, `actualAmount`, `warningThresholds[]`), `totalBudget`, `approvedBy`, `approvedAt`, `status`. Preserve revisions when an approved budget changes.

#### `purchaseorders`
Fields: `poNumber`, `vendorId`, `projectId`, `storeId`, `orderDate`, `expectedDeliveryDate`, `lineItems[]`, `subtotal`, `taxTotal`, `grandTotal`, `status`, approval metadata, `terms`, `sourceRequestId`.

#### `goodsreceipts`
Fields: `receiptNumber`, `purchaseOrderId`, `vendorId`, `storeId`, `receivedAt`, `receivedBy`, `items[]` (`itemId`, `orderedQty`, `receivedQty`, `acceptedQty`, `rejectedQty`), `attachments[]`, `status`.

#### `vendorbills`
Fields: `billNumber`, `vendorId`, `purchaseOrderId`, `projectId`, `billDate`, `dueDate`, `lineItems[]`, tax/TDS/retention details, `totalAmount`, `balanceDue`, `status`, `invoiceId`, `journalEntryId`.

#### `stores`
Fields: `name`, `code`, `siteProjectId`, `address`, `storekeeperId`, `isActive`.

#### `stockbalances`
Fields: `itemId`, `storeId`, `quantityOnHand`, `quantityReserved`, `quantityAvailable`, `lastMovementAt`. Unique compound index `{ itemId: 1, storeId: 1 }`.

#### `stockmovements`
Fields: `movementNumber`, `itemId`, `movementType` (`stock_in`, `stock_out`, `transfer_out`, `transfer_in`, `project_issue`, `return`, `wastage`, `adjustment`), `quantity`, `unit`, `fromStoreId`, `toStoreId`, `projectId`, `purchaseOrderId`, `goodsReceiptId`, `unitCost`, `totalCost`, `reason`, `createdBy`, `approvedBy`, `journalEntryId`.

Do not edit stock balances directly from ordinary CRUD endpoints. Update stock through validated movement services and keep the movement ledger.

#### `materialrequests`
Fields: `requestNumber`, `projectId`, `requestedBy`, `requiredBy`, `items[]`, `purpose`, `status`, approval metadata, `purchaseOrderId`, `issuedMovementIds[]`.

### 4.8 HR, documents and notifications

#### `salarystructures`
Fields: `name`, `components[]`, `effectiveFrom`, `effectiveTo`, `isActive`. Access restricted to HR/authorised finance.

#### `payrollruns`
Fields: `period`, `employeeIds[]`, `employeeBreakdown[]`, `grossTotal`, `deductionTotal`, `netTotal`, `status`, approval metadata, `journalEntryId`, `paidAt`.

Payroll details are highly restricted. Do not expose full employee breakdowns to general reporting endpoints.

#### `documents`
Fields: `entityType`, `entityId`, `fileName`, `storageKey`, `mimeType`, `sizeBytes`, `version`, `category`, `uploadedBy`, `uploadedAt`, `expiresAt`, `accessPolicy`, `isArchived`.

#### `notifications`
Fields: `recipientUserId`, `type`, `title`, `body`, `channel`, `entityType`, `entityId`, `scheduledAt`, `sentAt`, `readAt`, `deliveryStatus`, `providerReference`.

#### `notificationpreferences`
Fields: `userId`, `eventType`, `inAppEnabled`, `emailEnabled`, `whatsappEnabled`.

### 4.9 Audit and background processing

#### `auditlogs`
Fields: `actorUserId`, `action`, `module`, `entityType`, `entityId`, `timestamp`, `ipAddress`, `userAgent`, `beforeSnapshot`, `afterSnapshot`, `reason`, `sensitiveAccess`, `requestId`.

Audit logs must be append-only from the application perspective. Do not provide update/delete routes. Restrict access to authorised roles. Avoid copying secrets, passwords, tokens or full sensitive identifiers into snapshots.

#### `idempotencykeys`
Fields: `key`, `scope`, `requestHash`, `responseReference`, `status`, `expiresAt`. Unique `{ key: 1, scope: 1 }`.

#### `backgroundjobs`
Fields: `jobType`, `payloadReference`, `status`, `attempts`, `runAt`, `startedAt`, `completedAt`, `lastError`.

## 5. Relationship overview

```text
Lead
 ├── LeadActivities
 ├── Conversations ── Messages
 ├── CallLogs
 └── Customer
      ├── Quotations ── Quotation revisions
      ├── Invoices ── InvoicePayments ── FinancialTransactions
      └── Projects
           ├── ProjectBudgets ── CostHeads
           ├── Milestones ── Invoices
           ├── MaterialRequests
           ├── Site Expenses / ExpenseClaims
           └── StockMovements

Vendor
 ├── PurchaseOrders ── GoodsReceipts
 ├── VendorBills ── FinancialTransactions
 └── TDSRecords / Retentions

FinancialTransactions ── JournalEntries ── ChartOfAccounts
BankStatements ── BankStatementLines ── Reconciliations

Users ── Roles ── Permissions
Users ── AuditLogs / Notifications / Approvals
```

## 6. Critical indexes and uniqueness

At minimum, implement and test:
- Unique normalised user email (where present).
- Unique role code, department code and designation code.
- Unique project code.
- Unique invoice number.
- Unique quotation number + revision.
- Unique numbering sequence per document type and financial year.
- Unique provider event id and provider message id (sparse where appropriate).
- Unique stock balance per item/store.
- Unique idempotency key per scope.
- Query indexes for owner/stage/follow-up, customer/project invoice history, transaction date/status, vendor dues, project budget reports and message timelines.

Review indexes against real query patterns; avoid indexing every field.

## 7. Financial and inventory integrity rules

1. Use Decimal128 or integer paise consistently for every monetary amount. Define rounding rules centrally.
2. Calculate totals on the server; never trust client-supplied totals.
3. Validate that journal debits equal credits before posting.
4. Use MongoDB transactions for operations that must succeed or fail together, where the deployment topology supports transactions.
5. Use idempotency keys for gateway callbacks, payment creation and other retryable operations.
6. Posted invoices, receipts, payments and journals are not hard-deleted.
7. Corrections use cancellation/reversal/credit/debit records with reason and actor.
8. Invoice sequence allocation must be atomic and must not reuse a number.
9. Stock movement and stock balance updates must be atomic; prevent negative stock unless an authorised policy explicitly allows it.
10. Do not derive project profitability from drafts; use approved budgets and posted costs/revenue.
11. Store source references on generated journals so users can drill down.
12. Maintain historical party/item/tax snapshots on issued documents.

## 8. Security and privacy rules

- Hash passwords using a modern password hashing algorithm; never store plaintext.
- Encrypt gateway secrets, bank details, 2FA secrets and other sensitive fields at rest.
- Mask sensitive values in list APIs and logs.
- Enforce role, department, owner and project scoping in database query services.
- Apply field-level permissions for salary, bank data, customer ID documents, quotation margin and call recordings.
- Do not expose storage keys as public permanent URLs; use short-lived authorised downloads.
- Record sensitive-data access in `auditlogs`.
- Respect consent/opt-in state for messaging.
- Establish retention and deletion workflows with the business; preserve records that must remain for financial/audit reasons.

## 9. Suggested Mongoose model layout

```text
server/src/models/
  User.js
  Role.js
  Department.js
  Designation.js
  ApprovalPolicy.js
  Lead.js
  LeadActivity.js
  Conversation.js
  Message.js
  CallLog.js
  Customer.js
  Vendor.js
  Employee.js
  Item.js
  Quotation.js
  Invoice.js
  InvoicePayment.js
  Project.js
  ProjectBudget.js
  Milestone.js
  FinancialTransaction.js
  JournalEntry.js
  ChartOfAccount.js
  CashBankAccount.js
  BankStatement.js
  BankStatementLine.js
  Reconciliation.js
  CostHead.js
  ExpenseClaim.js
  TdsRecord.js
  Retention.js
  PaymentGatewayEvent.js
  PurchaseOrder.js
  GoodsReceipt.js
  VendorBill.js
  Store.js
  StockBalance.js
  StockMovement.js
  MaterialRequest.js
  PayrollRun.js
  Document.js
  Notification.js
  AuditLog.js
```

## 10. Migration and seed data

Migration must include a dry-run/validation report for:
- Customers.
- Vendors and contractors.
- Items and units.
- Opening balances.

Validation report should identify missing required fields, duplicate identifiers, invalid GSTIN/PAN formats where validation is applicable, invalid references and totals that do not reconcile. Do not silently discard rejected rows.

Seed only agreed system roles, departments, designations, chart-of-account templates and workflow statuses. Seed data must be environment-aware and must never create a production default password.

## 11. Unresolved data decisions

- Final chart of accounts and journal mappings.
- GST/TDS/retention calculation and posting rules.
- Financial-year boundaries and invoice series by document type.
- Approval limits and allowed approver roles.
- Whether one payment can be allocated across multiple invoices.
- Whether customer/vendor portal users are stored in `users` or a separate external identity collection.
- Whether multi-company/multi-branch support is required.
- Payroll component structure and data retention.
- Required document retention periods and customer data deletion process.
- Expected data volume and integration event retention.

These decisions must be recorded before implementing production financial behavior.
