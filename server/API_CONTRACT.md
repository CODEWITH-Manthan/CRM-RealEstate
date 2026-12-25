# BuildCore API Contract (Prototype)

| Field | Value |
|---|---|
| Status | Draft v0.1 — prototype contract for the frontend to replace `client/src/lib/previewData.ts` and `previewModulesData.ts` |
| Base path | `/api/v1` |
| Sources | `TRD.md` §5–§9, `DATABASE.md` §4, `PRD.md` §6, existing code in `server/src` |
| Owner | Backend |

Every endpoint carries a tag:

- **`existing`**: already implemented in `server/src`.
- **`prototype`**: will be built in steps 3–10 of the backend plan.
- **`deferred`**: the name is reserved and the shape is sketched, but it is not built in the prototype. It returns `501`.

> **Placeholder business rules.** Some numbers and formats here are prototype placeholders. They need accountant or business sign-off before production (`TRD.md` §21, `DATABASE.md` §11). Each one is marked **[PLACEHOLDER]**.

---

## 1. Conventions

### 1.1 Response envelope (TRD §5.1)

Success:

```json
{ "success": true, "message": "Leads fetched", "data": { }, "meta": null }
```

List endpoints return `data` as an array, with pagination in `meta`:

```json
{ "success": true, "message": "Leads fetched", "data": [ ], "meta": { "page": 1, "limit": 20, "total": 134, "totalPages": 7 } }
```

Error. The `code` field is an addition to TRD §5.1. The client's `ApiError` already reads it.

```json
{ "success": false, "code": "VALIDATION_ERROR", "message": "Validation failed", "errors": [ { "field": "phone", "message": "Required" } ] }
```

| HTTP | `code` | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Zod validation failed. `errors[]` lists each failing field. |
| 401 | `UNAUTHENTICATED` | Token is missing, invalid or expired. Call `/auth/refresh`, then retry. |
| 403 | `FORBIDDEN` | The user lacks the module or action permission, or the record is outside their scope. |
| 403 | `MAKER_CHECKER_VIOLATION` | A user tried to approve a record they created. |
| 404 | `NOT_FOUND` | The record does not exist or is outside the user's scope. |
| 409 | `CONFLICT` | Duplicate, invalid state transition, or already processed. |
| 409 | `PERIOD_LOCKED` | The posting date falls in a locked financial period. |
| 422 | `UNBALANCED_JOURNAL` | Journal debits ≠ credits. |
| 429 | `RATE_LIMITED` | Too many auth attempts. |
| 501 | `INTEGRATION_ERROR` | The endpoint is `deferred`, or its provider is not configured. |

### 1.2 Authentication

- `Authorization: Bearer <accessToken>` on every protected route. The token lasts 15 minutes by default.
- The refresh token is an httpOnly cookie scoped to `/api/v1/auth`. `POST /auth/refresh` returns a new access token. The client must send `credentials: 'include'`, which `apiRequest` already does.
- Permissions are checked on the server for every request: **module + action, then data scope**. Hiding UI elements is cosmetic.

### 1.3 List queries (TRD §5.3)

| Param | Type | Default | Notes |
|---|---|---|---|
| `page` | int ≥ 1 | 1 | |
| `limit` | int 1–100 | 20 | |
| `search` | string | — | Case-insensitive match on the module's name, code or phone fields. |
| `sortBy` | string | `createdAt` | Allow-listed per endpoint. |
| `sortOrder` | `asc` \| `desc` | `desc` | |
| `from`, `to` | ISO date | — | Date-range filter on the endpoint's main date. |

Module-specific filters are listed with each endpoint.

### 1.4 Data representation (decision D1: raw values)

The API returns **raw values**. The frontend formats them for display.

| Kind | Format | Example | Frontend helper |
|---|---|---|---|
| Money | integer **paise**, field ends in `Paise` | `16400000000` = ₹1.64 Cr | `formatINRFromPaise(p)`, or `formatINRCompact(p / 100)` for lakh/crore display |
| Quantity | integer **milli-units**, field ends in `Milli` | `14200000` = 14,200 | `qty / 1000` |
| Rate / percentage of money | integer **basis points**, field ends in `Bps` | `1800` = 18% | `bps / 100` |
| Non-money percentage (progress, conversion) | number, 1 decimal | `24.8` | as-is |
| Date/time | ISO-8601 UTC string | `2026-12-21T05:00:00.000Z` | `formatDisplayDate(iso)`; display timezone is `Asia/Kolkata` |
| Enum | lowercase code | `site_visit_scheduled` | label map in §13 |
| Identity | `id` (Mongo ObjectId string) for API calls, plus a human code for display | `id: "6765…"`, `leadCode: "LD-0042"` | |
| References | embedded summary `{ id, name, code? }` | `owner: { id, name }` | |

The browser never sends totals, tax amounts, approval status, `createdBy` or posting status. The server ignores or rejects them and recalculates.

### 1.5 Idempotency

Endpoints that create money records accept an `Idempotency-Key` header: a client-generated UUID, unique per user action. A retry with the same key and the same body returns the original result. The same key with a different body returns `409 CONFLICT`. Required on:
`POST /payments/create-order`, `POST /invoices/:id/record-payment`, `POST /finance/expenses`, `POST /finance/journals`.

### 1.6 Document numbering (decision D3) [PLACEHOLDER]

Numbers come from `numberingsequences` through an atomic `$inc`, inside the same transaction as the document. They are never reused. The financial year runs **April–March** and is written `2026-27`.

| Document | Format | Allocated when |
|---|---|---|
| Lead | `LD-0001` | on create |
| Customer | `CUS-0001` | on create or convert |
| Project | `PRJ-0001` | on quotation accept |
| Quotation | `QT/2026-27/0001`, plus `revisionNumber` (v1, v2…) | on create. Revisions keep the root number. |
| Invoice | `INV/2026-27/0001` | **on approve/issue only**. Drafts have `invoiceNumber: null`, so cancelled drafts never leave gaps. |
| Receipt / payment transaction | `RCPT/2026-27/0001`, `PAY/2026-27/0001` | on create |
| Journal entry | `JV/2026-27/0001` | on posting |

---

## 2. Auth and current user

| Method | Path | Permission | Tag |
|---|---|---|---|
| POST | `/auth/login` | public, rate-limited | existing |
| POST | `/auth/refresh` | refresh cookie | existing |
| POST | `/auth/logout` | authenticated | existing |
| POST | `/auth/forgot-password` | public | existing (no email is sent) |
| POST | `/auth/2fa/verify` | authenticated | deferred |
| GET | `/users/me` | authenticated | existing, **response extended** |
| GET | `/users` | `roles.view` | existing |
| GET | `/roles` | `roles.view` | existing |
| GET | `/roles/matrix` | `roles.view` | prototype |
| PATCH | `/roles/:id` | Super Admin | deferred |

**Replaces:** the role switcher in `AuthContext.tsx` (localStorage `buildcore-role`), `PREVIEW_USERS`, `PREVIEW_MATRIX_ROWS`, `MATRIX_ROLES`.

### `POST /auth/login`

```ts
// request
{ email: string; password: string }
// response.data
{ accessToken: string; user: CurrentUser }
```

Demo users exist only outside production. There is one per role code in §2.1. Every demo user's password comes from the `DEMO_PASSWORD` environment variable.

Demo emails are the role code at the reserved `.test` domain, for example `sales_exec@buildcore.test` or `super_admin@buildcore.test`. Create or refresh them with `npm run seed:access` (development only; it refuses to run when `NODE_ENV=production`). Re-running it resets the demo passwords and signs demo users out.

### `CurrentUser` (returned by `/users/me` and by login/refresh)

```ts
interface CurrentUser {
  id: string;
  name: string;
  email: string;
  designation?: string;
  departmentId?: string;
  assignedProjectIds: string[];
  isActive: boolean;
  twoFactorEnabled: boolean;
  role: {
    id: string;
    code: RoleCode;             // matches client RoleId (§2.1)
    name: string;               // e.g. "Finance Manager"
    tier: 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'STAFF';
    dataScope: 'ALL' | 'DEPARTMENT' | 'PROJECT' | 'OWN';
    permissions: Array<{ module: ServerModule; actions: Array<'view'|'create'|'edit'|'approve'|'delete'|'export'> }>;
  };
  // NEW (decision D2): derived for the existing AuthContext API, keyed by CLIENT module keys
  moduleLevels: Record<ClientModule, 'Full' | 'Approve' | 'Edit' | 'Own' | 'View' | 'No Access'>;
  navModules: ClientModule[];   // client modules this user may open (replaces RoleProfile.modules)
}
```

`AuthContext` can keep its interface: `getPermission(m) = moduleLevels[m]` and `canAccessModule(m) = navModules.includes(m)`.

### 2.1 Role codes (= client `RoleId`)

`super_admin`, `admin_ops`, `admin_fin`, `admin_sales`, `sales_mgr`, `fin_mgr`, `proj_mgr`, `proc_mgr`, `hr_mgr`, `accountant`, `sales_exec`, `site_sup`, `storekeeper`, `hr_staff`.

The seed creates one role per code. Permissions follow the BRD matrix summarised in TRD §8.3 and `PREVIEW_MATRIX_ROWS`. Admin limits follow `MAX_SUPER_ADMINS = 1` and `MAX_ADMINS = 3`.

### 2.2 Client module ↔ server module

| Client key (`NAV_GROUPS`) | Server module (`MODULES`) |
|---|---|
| `dashboard` | `dashboard` |
| `leads`, `calendar` | `leads` |
| `customers` | `customers` |
| `quotations` | `quotations` |
| `projects`, `daily-progress` | `projects` |
| `procurement`, `vendors` | `procurement` |
| `inventory` | `inventory` |
| `invoices` | `invoices` |
| `payments` | `payments` |
| `expenses` | `expenses` |
| `accounting` | `accounting` |
| `hr` | `hr` |
| `reports` | `reports` |
| `roles` | `roles` (+ `audit`, `settings`) |

### 2.3 How `moduleLevels` is derived

The server works this out from the role's actions and data scope:

1. No `view` → `No Access`.
2. All six actions → `Full`.
3. Has `approve` → `Approve`.
4. Has `create` or `edit`, with data scope `OWN` → `Own`.
5. Has `create` or `edit` → `Edit`.
6. Otherwise → `View`.

### `GET /roles/matrix` (Roles & Permissions screen)

```ts
{ roles: Array<{ code: RoleCode; name: string }>;
  rows: Array<{ module: ServerModule; label: string; levels: PermLevel[] /* same order as roles */ }> }
```

`GET /users` row: `{ id, name, email, designation, department: { id, name } | null, role: { id, code, name, tier }, isActive }`. Password hashes and 2FA secrets are never returned.

---

## 3. Dashboard (`/dashboard`)

**Replaces:** the hard-coded KPI cards, `REVENUE_SERIES`, `PIPELINE` and the `PREVIEW_LEADS` table.

| Method | Path | Permission | Tag |
|---|---|---|---|
| GET | `/dashboard/owner?period=monthly\|weekly\|yearly` | `dashboard.view` | prototype |
| GET | `/dashboard/sales` · `/finance` · `/projects` · `/procurement` | `dashboard.view` | deferred |

Every figure is filtered by the caller's data scope. Revenue and collections use **posted** journal entries only. Drafts and pending items are excluded (PRD §9.9).

```ts
interface OwnerDashboard {
  asOf: string;                         // ISO
  kpis: {
    totalLeads:         { value: number;  deltaPct: number | null };  // leads created all-time; delta = this month vs last month's new leads
    activeDeals:        { value: number;  deltaPct: number | null };  // leads in quotation_sent | negotiation
    conversionRate:     { valuePct: number; deltaPct: number | null }; // booked / total leads × 100 (1 decimal)
    revenueThisMonth:   { valuePaise: number; deltaPct: number | null }; // posted contract revenue (ex-GST) this calendar month
    outstanding:        { valuePaise: number; overdueInvoiceCount: number }; // sum balanceDuePaise of issued, uncancelled invoices
    activeProjects:     { value: number; onScheduleCount: number };    // status active; on schedule = no milestone past plannedDate
  };
  revenueSeries: Array<{ label: string; currentPaise: number; previousPaise: number }>;
  // monthly: last 6 months vs same months a year earlier; weekly: last 4 weeks vs the 4 before; yearly: last 5 FYs vs the FY before each
  pipeline: Array<{ stage: LeadStage; count: number; pct: number }>;  // pct relative to `new` count; excludes `lost`
  recentLeads: LeadListItem[];          // 5 newest, same DTO as §4
}
```

Chart: the preview plots ₹ Lakhs, so plot `currentPaise / 1e7`.

---

## 4. Leads (`/leads`)

**Replaces:** `PREVIEW_LEADS`.

**Rules (step B):**
- `LeadSource` = `phone` | `whatsapp` | `instagram` | `website` | `facebook` | `walk_in` | `referral` | `partner` | `google_ads` | `property_portal`.
- One lead per phone number (last 10 digits). A duplicate returns `409` with `errors: [{ field: 'phone', message: 'Duplicate of LD-0042' }]`.
- A lead or customer outside the caller's data scope returns `404`, as if it did not exist.
- Request bodies are strict: unknown fields return `400`.
- Managers assign within their own department, to active users who can create or edit leads; roles with `ALL` scope can assign to anyone.

| Method | Path | Permission | Tag |
|---|---|---|---|
| GET | `/leads` | `leads.view` (scope: own / department) | existing (list), prototype (filters + DTO) |
| POST | `/leads` | `leads.create` | prototype |
| GET | `/leads/:id` | `leads.view` | prototype |
| PATCH | `/leads/:id` | `leads.edit` | prototype |
| PATCH | `/leads/:id/stage` | `leads.edit` | prototype |
| POST | `/leads/:id/assign` | `leads.approve` (managers) | prototype |
| GET | `/leads/assignees` | `leads.approve` | prototype: users the caller may assign leads to, `[{ id, name, designation? }]` |
| GET | `/leads/:id/activities` | `leads.view` | prototype |
| POST | `/leads/:id/activities` | `leads.edit` | prototype |
| POST | `/leads/:id/follow-ups` | `leads.edit` | prototype |
| POST | `/leads/:id/convert` | `leads.edit` + `customers.create` | prototype |
| GET | `/lead-sources/analytics` | `reports.view` | prototype |
| POST | `/leads/:id/site-visits` | `leads.edit` | prototype (alias of follow-ups with `type: site_visit`) |

**List filters:** `stage`, `source`, `ownerId`, `followUpFrom`, `followUpTo`, `search` (name, phone, leadCode).

```ts
type LeadStage = 'new'|'contacted'|'site_visit_scheduled'|'site_visit_done'|'quotation_sent'|'negotiation'|'booked'|'lost';
type LeadSource = 'phone'|'whatsapp'|'instagram'|'website'|'facebook'|'walk_in'|'referral'|'partner'|'google_ads'|'property_portal';

interface LeadListItem {
  id: string;
  leadCode: string;              // "LD-0042"
  name: string;
  phone: string;
  email?: string;
  city?: string;
  propertyType?: string;         // "Warehouse Shed"
  constructionType?: string;     // "residential" | "commercial" | "renovation" | "interiors" | "industrial"
  plotSize?: string;             // free text, e.g. "22,000 sqft"
  budgetPaise?: number;
  source: LeadSource;
  campaign?: string;
  stage: LeadStage;
  score: number;                 // 0–100
  tags: string[];
  owner: { id: string; name: string } | null;
  nextFollowUpAt?: string;
  lastContactedAt?: string;
  customerId?: string;           // set after convert
  createdAt: string;
}

interface LeadDetail extends LeadListItem {
  timeline?: string;
  notes?: string;
  lostReason?: string;
  consent: { whatsappOptIn: boolean; recordedAt?: string; source?: string };
  quotationIds: string[];
  projectId?: string;
  recentActivities: LeadActivity[];   // last 20
}
```

| Preview field (`PREVIEW_LEADS`) | API field |
|---|---|
| `id` | `leadCode` (use `id` for API calls) |
| `customer` | `name` |
| `phone` | `phone` |
| `requirement` | `` `${propertyType} • ${plotSize}` `` |
| `source` | `source` → label |
| `owner` | `owner.name` |
| `stage` | `stage` → label (§13) |
| `followUp` | `formatDisplayDate(nextFollowUpAt)` |
| `value` | `formatINRCompact(budgetPaise / 100)` |

### `POST /leads`

```ts
{ name: string; phone: string; email?: string; city?: string;
  budgetPaise?: number; propertyType?: string; constructionType?: string; plotSize?: string; timeline?: string;
  source: LeadSource; campaign?: string; notes?: string; tags?: string[];
  ownerId?: string;                  // ignored unless caller has leads.approve; defaults to caller
  consent?: { whatsappOptIn: boolean; source?: string } }
```

- **Duplicates.** The server normalises the phone number to its last 10 digits. If another lead already has it, the request returns `409 CONFLICT` with `errors: [{ field: 'phone', message: 'Duplicate of LD-0042' }]` and no record is created (PRD §6.2: match or flag).
- **Response:** `LeadDetail`, with status 201.

### `PATCH /leads/:id/stage`

```ts
{ stage: LeadStage; lostReason?: string /* required when stage = 'lost' */; note?: string }
```

Writes a `stage_change` activity, so stage history is kept. `booked` cannot be set here (`409`): only accepting a quotation books a lead (§6). Moving a `lost` lead to another stage reopens it and clears `lostReason`.

### `POST /leads/:id/assign`

```ts
{ ownerId: string; note?: string }
```

Writes an `assignment` activity.

### Activities

```ts
type ActivityType = 'call'|'note'|'whatsapp'|'email'|'site_visit'|'follow_up'|'stage_change'|'assignment';
interface LeadActivity {
  id: string; leadId: string; type: ActivityType; title: string; description?: string;
  dueAt?: string; completedAt?: string; outcome?: string;
  assignedTo?: { id: string; name: string }; createdBy: { id: string; name: string }; createdAt: string;
}
// POST /leads/:id/activities  (stage_change / assignment are system-only)
{ type: 'call'|'note'|'whatsapp'|'email'; title: string; description?: string; outcome?: string }
```

### `POST /leads/:id/convert`

This creates the customer. The lead stays in the pipeline.

```ts
// request
{ billingAddress?: string; siteAddress?: string; city?: string;
  stateCode: string;   // 2-digit GST state code, e.g. "27" (Maharashtra) — drives CGST/SGST vs IGST
  gstin?: string;      // if present, its first 2 digits must equal stateCode
  contactName?: string }
// response.data
{ lead: LeadDetail; customer: CustomerDetail }
```

The call is idempotent. If the lead is already converted, it returns the existing customer with status 200.

### `GET /lead-sources/analytics?from&to`

Used by the Reports screen (`SOURCES`, `EXECS`).

```ts
{ bySource: Array<{ source: LeadSource; leads: number; booked: number; conversionPct: number; bookedValuePaise: number }>;
  byOwner:  Array<{ owner: { id: string; name: string }; leads: number; booked: number; conversionPct: number; bookedValuePaise: number }> }
```

---

## 5. Calendar and follow-ups (`/calendar`)

**Replaces:** `PREVIEW_FOLLOW_UPS`.

| Method | Path | Permission | Tag |
|---|---|---|---|
| GET | `/follow-ups?from&to&ownerId&status` | `leads.view` (scope: own unless manager) | prototype |
| POST | `/leads/:id/follow-ups` | `leads.edit` | prototype |
| PATCH | `/follow-ups/:id/complete` | `leads.edit` | prototype |

```ts
type FollowUpType = 'follow_up_call'|'site_visit'|'whatsapp_template'|'quotation_expiry';
type FollowUpStatus = 'overdue'|'due_today'|'scheduled'|'completed';   // derived on read
interface FollowUp {
  id: string;
  leadId: string; leadCode: string; leadName: string;
  type: FollowUpType;
  dueAt: string;
  owner: { id: string; name: string };
  status: FollowUpStatus;
  note?: string;
  source: 'activity' | 'quotation';   // 'quotation' = derived expiry reminder (read-only, 3 days before validUntil)
}
// POST /leads/:id/follow-ups
{ type: 'follow_up_call'|'site_visit'|'whatsapp_template'; dueAt: string; note?: string; assignedTo?: string }
// PATCH /follow-ups/:id/complete
{ outcome?: string }
```

| Preview field | API field |
|---|---|
| `dueDate`, `dueTime`, `daySlot` | derived from `dueAt` in IST |
| `leadName`, `leadId` | `leadName`, `leadCode` |
| `owner` | `owner.name` |
| `status`, `type` | label map (§13) |

**UI change needed:** the "Schedule Follow-up" modal takes free text for the lead name. It needs a lead picker instead (`GET /leads?search=`), because a follow-up must belong to a lead.

---

## 6. Customers (`/customers`)

**Replaces:** `PREVIEW_CUSTOMERS`.

| Method | Path | Permission | Tag |
|---|---|---|---|
| GET | `/customers` | `customers.view` | existing (list), prototype (DTO) |
| POST | `/customers` | `customers.create` | prototype |
| GET | `/customers/:id` | `customers.view` | prototype |
| PATCH | `/customers/:id` | `customers.edit` | prototype |
| GET | `/customers/:id/statement` | `customers.view` + `invoices.view` | prototype |
| GET | `/customers/:id/projects` | `customers.view` | prototype |

```ts
interface CustomerListItem {
  id: string; customerCode: string; name: string;
  contactName?: string; phone: string; email?: string;
  city?: string; stateCode: string; gstin?: string;
  activeProjectCount: number;
  billedPaise: number;     // sum grandTotal of issued, uncancelled invoices
  paidPaise: number;       // sum of posted receipts applied
  status: 'active' | 'inactive';
}
interface CustomerDetail extends CustomerListItem {
  billingAddress?: string; siteAddress?: string; notes?: string; sourceLeadId?: string;
  projects: Array<{ id: string; projectCode: string; name: string; status: ProjectStatus; progressPercentage: number; contractValuePaise: number }>;
  documents: [];           // deferred: document storage not in prototype
}
interface CustomerStatement {
  customer: { id: string; name: string; customerCode: string };
  lines: Array<{ date: string; type: 'invoice'|'receipt'|'cancellation'; reference: string; debitPaise: number; creditPaise: number; balancePaise: number }>;
  totals: { invoicedPaise: number; receivedPaise: number; balancePaise: number; nextDue?: { invoiceNumber: string; dueDate: string; amountPaise: number } };
}
```

PAN is never returned. Its field is `select: false`.

| Preview field | API field |
|---|---|
| `code` | `customerCode` |
| `initials`, `shortName` | derived from `name` on the client |
| `city` | `city` (+ state from `stateCode`) |
| `contact` | `contactName` |
| `projectsSummary` | `activeProjectCount` + `billedPaise` |
| `totalPaid` | `paidPaise` |
| `badge` | **no backing field.** Drop it or derive it on the client from `billedPaise`. |
| `projects[].meta` | `progressPercentage` + `contractValuePaise` |
| `documents` | empty (deferred) |

---

## 7. Quotations (`/quotations`)

**Replaces:** `PREVIEW_QUOTATIONS` and the KPI cards.

| Method | Path | Permission | Tag |
|---|---|---|---|
| GET | `/quotations` | `quotations.view` | existing (list), prototype (DTO) |
| GET | `/quotations/summary` | `quotations.view` | prototype |
| POST | `/quotations` | `quotations.create` | prototype |
| GET | `/quotations/:id` | `quotations.view` | prototype |
| PATCH | `/quotations/:id` | `quotations.edit` (draft only) | prototype |
| POST | `/quotations/:id/versions` | `quotations.edit` | prototype |
| POST | `/quotations/:id/submit-approval` | `quotations.edit` | prototype |
| POST | `/quotations/:id/approve` | `quotations.approve` (maker-checker) | prototype |
| POST | `/quotations/:id/send` | `quotations.edit` | prototype (WhatsApp/email via mock adapter) |
| POST | `/quotations/:id/accept` | `quotations.approve` | prototype |
| POST | `/quotations/:id/reject` | `quotations.edit` | prototype |
| GET | `/quotations/:id/pdf` | `quotations.view` | deferred |
| GET | `/inventory/items` | `quotations.view` or `inventory.view` | prototype (item picker for the builder) |

**List filters:** `status`, `customerId`, `leadId`, `latestOnly` (default `true`).

### 7.1 GST calculation [PLACEHOLDER]

All maths is done in integer paise and rounded half-up per line.

```
line.grossPaise    = round(quantityMilli × ratePaise / 1000)
line.taxablePaise  = grossPaise − discountPaise
line.taxRateBps    = item.taxRateBps ?? 1800          // 18% placeholder
line.taxPaise      = round(taxablePaise × taxRateBps / 10000)
supplyType         = customer.stateCode === COMPANY_STATE_CODE ? 'intra_state' : 'inter_state'
intra_state:  cgst = floor(Σ taxPaise / 2), sgst = Σ taxPaise − cgst, igst = 0
inter_state:  igst = Σ taxPaise, cgst = sgst = 0
grandTotal         = Σ taxable + Σ tax + contingencyPaise
```

- Optional lines (`isOptional: true`) are shown but left out of the totals.
- Contingency is untaxed and defaults to 0. Its tax treatment is an open decision (§15).
- `COMPANY_STATE_CODE` is a new environment variable [PLACEHOLDER].

### 7.2 DTOs

```ts
type QuotationStatus = 'draft'|'pending_approval'|'sent'|'viewed'|'accepted'|'rejected'|'expired';
interface QuotationLine {
  id: string;
  section: string;                // "civil" | "mep" | "structure" | "finishing" | free text
  itemId?: string;
  description: string;
  itemType: 'material'|'labour'|'service';
  quantityMilli: number; unit: string; ratePaise: number; discountPaise: number;
  taxRateBps: number; taxablePaise: number; taxPaise: number; lineTotalPaise: number;
  isOptional: boolean;
  internalCostPaise?: number;     // ONLY returned when caller has quotations.approve (field-level restriction)
}
interface QuotationTotals {
  subtotalPaise: number; discountTotalPaise: number; taxablePaise: number;
  cgstPaise: number; sgstPaise: number; igstPaise: number; taxTotalPaise: number;
  contingencyPaise: number; grandTotalPaise: number; currency: 'INR';
}
interface QuotationListItem {
  id: string; quotationNumber: string; revisionNumber: number; isLatestRevision: boolean;
  title: string; constructionType?: string;
  customer: { id: string; name: string }; lead?: { id: string; leadCode: string };
  grandTotalPaise: number; status: QuotationStatus;
  approvalStatus: 'not_required'|'pending'|'approved'|'rejected';
  validUntil?: string; sentAt?: string; acceptedAt?: string; createdAt: string;
}
interface QuotationDetail extends QuotationListItem {
  supplyType: 'intra_state'|'inter_state';
  lines: QuotationLine[];
  totals: QuotationTotals;
  paymentSchedule: Array<{ sequence: number; milestoneName: string; percentageBps: number; amountPaise: number }>;
  terms?: string;
  revisions: Array<{ id: string; revisionNumber: number; status: QuotationStatus; createdAt: string }>;
  internalCostTotalPaise?: number; internalMarginPaise?: number;   // restricted, as above
  projectId?: string;
}
interface QuotationSummary {
  activeDealsValuePaise: number;    // latest revisions in sent | viewed | pending_approval
  sentCount: number; pendingApprovalCount: number;
  acceptedThisMonthValuePaise: number;
}
```

### `POST /quotations` and `PATCH /quotations/:id` (draft only)

```ts
{ customerId: string; leadId?: string; title: string; constructionType?: string;
  validUntil: string; terms?: string; contingencyPaise?: number;
  lines: Array<{ section: string; itemId?: string; description: string; itemType: 'material'|'labour'|'service';
                 quantityMilli: number; unit: string; ratePaise: number; discountPaise?: number;
                 internalCostPaise?: number; isOptional?: boolean }>;
  paymentSchedule: Array<{ sequence: number; milestoneName: string; percentageBps: number }> } // Σ percentageBps must = 10000
```

The client never sends tax rates or totals. Milestone `amountPaise` is calculated by the server: `grandTotal × bps / 10000`, with the last milestone absorbing the rounding remainder, so the schedule adds up exactly.

### Workflow rules

- **Versions.** `PATCH` works only while `status = draft`. To change a sent quotation, `POST /:id/versions` copies it into a new draft revision. The previous revision stays as it is, with `isLatestRevision: false` (PRD §6.3).
- **Discount approval.** `submit-approval` moves the quotation to `pending_approval`. `approve` (body `{ note?: string }`) requires a different user from the creator and sets `approvalStatus: 'approved'`. `send` is blocked while approval is pending. Whether approval is required depends on an active `approvalpolicies` threshold. **None is seeded until you decide one** (§15).
- **`POST /:id/send`** (body `{ channel: 'whatsapp' | 'email' }`): sets `status: 'sent'` and `sentAt`. If the lead's stage is earlier than `quotation_sent`, the lead moves to `quotation_sent`. The message goes through the mock messaging adapter (§11).
- **`POST /:id/accept`**: one MongoDB transaction that:
  1. sets the quotation to `accepted`;
  2. creates a **Project** (`contractValuePaise = grandTotal`);
  3. creates one **Milestone** per payment-schedule row;
  4. creates one **draft milestone invoice** per milestone, with tax split in proportion and the remainder on the last one;
  5. moves the lead to `booked`.

  ```ts
  // request
  { projectName?: string; startDate: string; expectedEndDate?: string; projectManagerId?: string; siteAddress?: string }
  // response.data
  { quotation: QuotationDetail; project: ProjectDetail; invoices: InvoiceListItem[] }
  ```

  Accepting a quotation that is already accepted returns `409`. No journal entry is posted here. Revenue is recognised only when an invoice is issued (§9).
- **`POST /:id/reject`** (body `{ reason: string }`): sets `status: 'rejected'`.

| Preview field | API field |
|---|---|
| `id` | `` `${quotationNumber} v${revisionNumber}` `` |
| `title` | `title` (or `customer.name — title`) |
| `type` | `constructionType` |
| `amount` | `grandTotalPaise` |
| `status` | label from `status` + `approvalStatus` (§13). "Approved" = `draft` with `approvalStatus: 'approved'`. |
| `lines[].desc/cat/qty/rate/total` | `description` / `section` / `quantityMilli`+`unit` / `ratePaise` / `lineTotalPaise` |

---

## 8. Projects (`/projects`)

**Replaces:** the hard-coded KPIs, the project card and `MILESTONES`.

| Method | Path | Permission | Tag |
|---|---|---|---|
| GET | `/projects` | `projects.view` (scope: assigned projects / PM) | existing (list), prototype (DTO) |
| GET | `/projects/summary` | `projects.view` | prototype |
| POST | `/projects` | `projects.create` | prototype (manual project without a quotation) |
| GET | `/projects/:id` | `projects.view` | prototype |
| PATCH | `/projects/:id` | `projects.edit` | prototype |
| POST | `/projects/:id/milestones` | `projects.edit` | prototype |
| PATCH | `/projects/:id/milestones/:milestoneId` | `projects.edit` | prototype |
| GET | `/projects/:id/budget-vs-actual` | `projects.view` | prototype |
| POST | `/projects/:id/expenses` | `expenses.create` | prototype (alias of `POST /finance/expenses` with `projectId`) |
| POST | `/projects/:id/documents` | `projects.edit` | deferred |
| GET/POST | `/projects/:id/daily-reports` | `projects.view` / `projects.edit` | deferred (Daily Progress screen) |

```ts
type ProjectStatus = 'planned'|'active'|'on_hold'|'completed'|'cancelled';
type MilestoneStatus = 'upcoming'|'in_progress'|'completed';
interface ProjectListItem {
  id: string; projectCode: string; name: string;
  customer: { id: string; name: string };
  projectType?: string; status: ProjectStatus;
  health: 'on_track' | 'delayed';          // delayed = an unfinished milestone is past plannedDate
  progressPercentage: number;
  projectManager?: { id: string; name: string };
  startDate?: string; expectedEndDate?: string;
  contractValuePaise: number;
  budgetTotalPaise: number;
  actualCostPaise: number;                 // posted direct costs tagged to this project
  billedPaise: number; collectedPaise: number;
}
interface Milestone {
  id: string; sequence: number; name: string; description?: string;
  plannedDate?: string; completedAt?: string; completionPercentage: number;
  billablePercentageBps: number; billableAmountPaise: number;
  status: MilestoneStatus;
  invoice?: { id: string; invoiceNumber: string | null; status: InvoiceStatus };
}
interface ProjectDetail extends ProjectListItem {
  siteAddress?: string; quotationId?: string; leadId?: string;
  assignedUsers: Array<{ id: string; name: string }>;
  milestones: Milestone[];
}
interface ProjectSummary {
  activeCount: number; totalBudgetPaise: number; actualCostPaise: number;
  openMaterialRequests: number | null;     // null until material requests exist (deferred)
}
interface BudgetVsActual {
  budgetTotalPaise: number; actualCostPaise: number; utilisationPct: number;
  alert: 'none' | 'warning_80' | 'exceeded_100';
  byCostHead: Array<{ costHead: { id: string; code: string; name: string }; budgetPaise: number; actualPaise: number }>;
}
// PATCH /projects/:id/milestones/:milestoneId
{ status?: MilestoneStatus; completionPercentage?: number; plannedDate?: string }
```

Completing a milestone **does not** issue its invoice. Finance issues the draft invoice through `POST /invoices/:id/approve`.

| Preview field | API field |
|---|---|
| "On Track" badge | `health` |
| `Completion 74%` | `progressPercentage` |
| `Budget vs Actual ₹95.2L / ₹1.40Cr` | `actualCostPaise` / `budgetTotalPaise` |
| `MILESTONES[].meta` "Cost: ₹28.4L" | **no per-milestone cost.** Show `billableAmountPaise` or `completedAt` instead. |

---

## 9. Invoices (`/invoices`)

**Replaces:** `PREVIEW_INVOICES` and the KPI cards.

| Method | Path | Permission | Tag |
|---|---|---|---|
| GET | `/invoices` | `invoices.view` | existing (list), prototype (DTO, filters) |
| GET | `/invoices/summary` | `invoices.view` | prototype |
| GET | `/invoices/numbering-preview?type=` | `invoices.view` | prototype (peek; does not allocate) |
| POST | `/invoices` | `invoices.create` | prototype (manual draft) |
| GET | `/invoices/:id` | `invoices.view` | prototype |
| PATCH | `/invoices/:id` | `invoices.edit` (draft only) | prototype |
| POST | `/invoices/:id/approve` | `invoices.approve` | prototype (**issues:** number + AR journal) |
| POST | `/invoices/:id/send` | `invoices.edit` | prototype (mock email/WhatsApp) |
| POST | `/invoices/:id/cancel` | `invoices.approve` | prototype |
| POST | `/invoices/:id/record-payment` | `payments.create` | prototype (offline receipt; maker-checker) |
| GET | `/invoices/:id/pdf` | `invoices.view` | deferred |

**List filters:** `status`, `displayStatus` (adds `overdue`), `customerId`, `projectId`, `from`/`to` (issue date).

```ts
type InvoiceStatus = 'draft'|'approved'|'sent'|'partly_paid'|'paid'|'overdue'|'cancelled';
interface InvoiceListItem {
  id: string;
  invoiceNumber: string | null;          // null while draft
  invoiceType: 'tax_invoice'|'proforma'|'advance'|'milestone'|'ra_bill'|'credit_note'|'debit_note';
  financialYear?: string;
  customer: { id: string; name: string };
  project?: { id: string; projectCode: string; name: string };
  milestone?: { id: string; name: string };
  issueDate?: string; dueDate: string;
  grandTotalPaise: number; amountPaidPaise: number; balanceDuePaise: number;
  status: InvoiceStatus;                 // stored lifecycle status
  displayStatus: InvoiceStatus;          // = 'overdue' when status ∈ {approved, sent, partly_paid} and dueDate < today (decision D4)
  postingStatus: 'unposted'|'posted'|'reversed';
}
interface InvoiceDetail extends InvoiceListItem {
  placeOfSupply: string;                 // state code
  supplyType: 'intra_state'|'inter_state';
  partySnapshot: { name: string; gstin?: string; billingAddress?: string; stateCode: string };
  lineItems: Array<{ description: string; hsnSac?: string; quantityMilli: number; unit: string; ratePaise: number;
                     discountPaise: number; taxRateBps: number; taxablePaise: number; taxPaise: number; lineTotalPaise: number }>;
  subtotalPaise: number; discountTotalPaise: number; taxablePaise: number;
  gstDetails: { gstin?: string; reverseCharge: boolean; cgstPaise: number; sgstPaise: number; igstPaise: number };
  taxTotalPaise: number;
  tdsPaise: number; retentionPaise: number;   // stored only; NOT calculated [PLACEHOLDER]
  quotationId?: string; journalEntryId?: string;
  payments: Array<{ transactionId: string; transactionNumber: string; date: string; mode: string; amountAppliedPaise: number; status: TransactionStatus }>;
  cancelledAt?: string; cancellationReason?: string;
  createdBy: { id: string; name: string }; approvedBy?: { id: string; name: string };
}
interface InvoiceSummary {   // current financial year, caller scope
  totalInvoicedPaise: number; collectedPaise: number; pendingPaise: number; overduePaise: number;
}
```

### Workflow and accounting

> **Accounting note.** Double entry means every event changes at least two accounts by the same amount. Debits (Dr) increase assets and expenses. Credits (Cr) increase liabilities, income and equity.

**`POST /:id/approve`** (body `{}`) issues the invoice. In one transaction it:

1. allocates `INV/FY/####`;
2. sets `issueDate`, `status: 'approved'` and `postingStatus: 'posted'`;
3. posts this entry:

```
Dr  Accounts Receivable           grandTotal     (the customer now owes us)
    Cr  Contract Revenue              taxable    (we earned it)
    Cr  Output CGST / SGST or IGST    tax        (GST we owe the government, not our income)
```

**`POST /:id/cancel`** (body `{ reason: string }`, required):

- A **draft** is marked `cancelled`. It never had a number.
- An **issued** invoice with `amountPaidPaise === 0` gets a **reversal entry**: the same lines with debit and credit swapped, linked by `reversalOfId`. The original stays and becomes `postingStatus: 'reversed'`, `status: 'cancelled'`.
- If any amount has been paid, the request returns `409`. Correcting a paid invoice needs a refund or credit note, which is out of scope for the prototype.

**`POST /:id/record-payment`** (offline receipt) records the payment but **does not post it yet**:

```ts
{ amountPaise: number;                    // ≤ balanceDuePaise
  mode: 'cash'|'cheque'|'bank_transfer'|'upi_offline';
  transactionDate: string; bankReference?: string; chequeNumber?: string; note?: string }
```

It creates a `FinancialTransaction` of type `receipt` with `status: 'pending'` and `approvalStatus: 'pending'`. A **different** user with `payments.approve` must call `POST /finance/transactions/:id/approve` (§10). Only then is it posted and applied to the invoice.

Invoice status after a payment is applied: `partly_paid` while `balanceDuePaise > 0`, then `paid`.

| Preview field | API field |
|---|---|
| `id` | `invoiceNumber ?? 'Draft'` |
| `customer`, `project` | `customer.name`, `project.name` |
| `due` | `dueDate` |
| `amount` / `paid` / `balance` | `grandTotalPaise` / `amountPaidPaise` / `balanceDuePaise` |
| `status` | `displayStatus` → label |

---

## 10. Finance & accounting (`/finance`)

**Replaces:** the hard-coded KPIs, `PROFITABILITY` and `LEDGER_TXNS` in `FinancePage.tsx`.

| Method | Path | Permission | Tag |
|---|---|---|---|
| GET | `/finance/summary` | `accounting.view` | prototype |
| GET | `/finance/transactions` | `accounting.view` or `payments.view` | existing (list), prototype (DTO, filters) |
| GET | `/finance/transactions/:id` | same | prototype |
| POST | `/finance/transactions/:id/approve` | `payments.approve` (maker-checker) | prototype |
| POST | `/finance/transactions/:id/reject` | `payments.approve` | prototype |
| POST | `/finance/expenses` | `expenses.create` | prototype (decision D5) |
| GET | `/finance/chart-of-accounts?withBalances=true` | `accounting.view` | prototype |
| GET | `/finance/cost-heads` | `accounting.view` or `expenses.create` | prototype |
| GET | `/finance/ledger?accountId&from&to` | `accounting.view` | prototype |
| GET | `/finance/journals` | `accounting.view` | existing (list), prototype (DTO) |
| GET | `/finance/journals/:id` | `accounting.view` | prototype |
| POST | `/finance/journals` | `accounting.create` | prototype (manual journal → pending approval) |
| POST | `/finance/journals/:id/approve` | `accounting.approve` (maker-checker) | prototype |
| POST | `/finance/journals/:id/reject` | `accounting.approve` | prototype |
| POST | `/finance/journals/:id/reverse` | `accounting.approve` | prototype |
| GET | `/finance/receivables` | `accounting.view` | prototype (ageing) |
| GET | `/finance/reports/trial-balance?asOf` | `accounting.view` | prototype |
| GET | `/finance/reports/project-profitability` | `accounting.view` | prototype |
| GET | `/finance/payables` | `accounting.view` | deferred (no vendor bills yet) |
| POST | `/finance/receipts` | `payments.create` | deferred (unapplied receipts / advances) |
| POST | `/finance/payments` | `payments.create` | deferred (vendor payouts) |
| GET | `/finance/reports/profit-loss` · `/balance-sheet` · `/cash-flow` | `accounting.view` | deferred |
| POST | `/finance/bank-statements/import`, `/finance/reconciliation/match` | `accounting.edit` | deferred |

### `GET /finance/summary`

```ts
{ cashBankPaise: number;          // ledger balance of Cash + Bank + Gateway Clearing accounts
  cashBankAccounts: Array<{ code: string; name: string; balancePaise: number }>;
  receivablesPaise: number; openInvoiceCount: number;
  payablesPaise: number;          // AP ledger balance (0 until vendor bills exist)
  netProjectMarginPct: number | null;   // Σ(revenue − direct cost) / Σ revenue over projects with posted revenue
  pendingApprovals: { transactions: number; journals: number } }
```

### Transactions (PRD §6.5 #6 transaction view)

```ts
type TransactionStatus = 'initiated'|'pending'|'success'|'failed'|'refunded'|'reconciled';
interface TransactionItem {
  id: string; transactionNumber: string;
  type: 'receipt'|'payment'|'refund'|'transfer'|'expense';
  transactionDate: string;
  party?: { type: 'customer'|'vendor'|'employee'; id: string; name: string };
  invoice?: { id: string; invoiceNumber: string };
  project?: { id: string; projectCode: string; name: string };
  costHead?: { id: string; code: string; name: string };
  amountPaise: number; taxAmountPaise: number; tdsAmountPaise: number; netAmountPaise: number; currency: 'INR';
  mode: string;                   // cash | cheque | bank_transfer | upi_offline | gateway
  gatewayProvider?: string; gatewayReference?: string; bankReference?: string; chequeNumber?: string;
  status: TransactionStatus;
  approvalStatus: 'not_required'|'pending'|'approved'|'rejected';
  journalEntry?: { id: string; entryNumber: string };   // drill-down to the ledger (PRD §6.5 acceptance)
  createdBy: { id: string; name: string }; approvedBy?: { id: string; name: string };
  description?: string; createdAt: string;
}
```

- **Filters:** `type`, `status`, `approvalStatus`, `mode`, `projectId`, `partyId`, `invoiceId`, `createdBy`, `minAmountPaise`, `maxAmountPaise`, `from`, `to`.
- **Recent ledger transactions** panel: `GET /finance/transactions?status=success&limit=3`. Show receipts as positive amounts and expenses as negative.

**`POST /finance/transactions/:id/approve`** (body `{ note?: string }`): the approver must not be the creator (`MAKER_CHECKER_VIOLATION`). In one transaction it posts the journal, sets `status: 'success'`, and for receipts writes an `InvoicePayment` and updates the invoice balance and status.

**`POST /finance/transactions/:id/reject`** (body `{ reason: string }`): sets `status: 'failed'`, `approvalStatus: 'rejected'`. Nothing is posted.

### `POST /finance/expenses` (decision D5)

This gives project profitability real cost figures.

```ts
{ transactionDate: string; projectId: string; costHeadId: string; vendorId?: string;
  amountPaise: number;            // taxable value
  inputTaxPaise?: number;         // GST on the bill, if claimable [PLACEHOLDER]
  mode: 'cash'|'cheque'|'bank_transfer'; bankReference?: string; description: string }
```

The expense is created with status `pending`. Once a different user approves it, this is posted:

```
Dr  Direct Cost – <cost head>     amount        (project cost goes up)
Dr  Input GST Credit              inputTax      (GST we can claim back — an asset)
    Cr  Bank / Cash                   amount + inputTax   (money left the bank)
```

### Journals

```ts
interface JournalEntryDto {
  id: string; entryNumber: string | null; entryDate: string;
  sourceType: 'invoice'|'invoice_cancellation'|'receipt'|'gateway_receipt'|'expense'|'manual'|'reversal'|'opening_balance';
  sourceId?: string;              // drill-down to the source document
  description: string;
  project?: { id: string; projectCode: string };
  lines: Array<{ account: { id: string; code: string; name: string }; debitPaise: number; creditPaise: number;
                 party?: { type: string; id: string; name: string }; projectId?: string; costHeadId?: string; narration?: string }>;
  totalDebitPaise: number; totalCreditPaise: number;
  status: 'DRAFT'|'PENDING_APPROVAL'|'POSTED'|'REVERSED';
  approvalStatus: 'not_required'|'pending'|'approved'|'rejected';
  reversalOf?: { id: string; entryNumber: string }; reversalReason?: string;
  createdBy: { id: string; name: string }; approvedBy?: { id: string; name: string }; postedAt?: string;
}
// POST /finance/journals  (manual; created directly as PENDING_APPROVAL; Idempotency-Key required)
{ entryDate: string; description: string; projectId?: string;
  lines: Array<{ accountId: string; debitPaise: number; creditPaise: number; projectId?: string; costHeadId?: string; narration?: string }> }
// → 422 UNBALANCED_JOURNAL if Σdebit ≠ Σcredit, or a line has both debit and credit > 0, or fewer than 2 lines
// POST /finance/journals/:id/approve   { note?: string }   → maker-checker, then POSTED with JV number
// POST /finance/journals/:id/reverse   { reason: string }  → new POSTED reversal entry; original → REVERSED
```

Journal statuses are uppercase because the existing code uses them. Every other enum in this API is lowercase.

### Reports

```ts
// GET /finance/receivables?asOf   — ageing on dueDate (PRD §6.5 #9)
{ asOf: string;
  totals: { currentPaise: number; d0_30Paise: number; d31_60Paise: number; d61_90Paise: number; d90PlusPaise: number; totalPaise: number };
  byCustomer: Array<{ customer: { id: string; name: string }; currentPaise: number; d0_30Paise: number; d31_60Paise: number; d61_90Paise: number; d90PlusPaise: number; totalPaise: number }> }
// GET /finance/reports/trial-balance?asOf
{ asOf: string; rows: Array<{ account: { id: string; code: string; name: string; accountType: string }; debitPaise: number; creditPaise: number }>;
  totals: { debitPaise: number; creditPaise: number }; balanced: boolean }
// GET /finance/reports/project-profitability?financialYear=2026-27
{ rows: Array<{ project: { id: string; projectCode: string; name: string }; revenuePaise: number; directCostPaise: number; grossProfitPaise: number; marginPct: number | null }> }
```

| Preview (`FinancePage`) | API |
|---|---|
| Cash & Bank Balance | `summary.cashBankPaise` (sub-label from `cashBankAccounts`) |
| Accounts Receivable | `summary.receivablesPaise`, `openInvoiceCount` |
| Accounts Payable | `summary.payablesPaise` |
| Net Project Margin | `summary.netProjectMarginPct` |
| `PROFITABILITY[]` billed / cost / profit / margin | `project-profitability.rows[]` revenue / directCost / grossProfit / marginPct |
| `LEDGER_TXNS[]` | `GET /finance/transactions?limit=3` |
| "Record Journal" button | `POST /finance/journals` |

---

## 11. Online payments and integrations

| Method | Path | Permission | Tag |
|---|---|---|---|
| POST | `/payments/create-order` | `payments.create`, or the invoice's customer (portal deferred) | prototype |
| GET | `/payments/:id` | `payments.view` | prototype |
| POST | `/payments/:id/refund` | `payments.create` (then approval) | prototype (stretch) |
| GET | `/payments/settlements`, POST `/payments/settlements/reconcile` | `payments.view` / `accounting.edit` | deferred |
| POST | `/webhooks/payment-gateway` | **no JWT; signature-verified** | existing (501), prototype (mock provider) |
| GET | `/mock-gateway/checkout/:orderId` | none; **dev only** | prototype |
| POST | `/mock-gateway/checkout/:orderId/complete` | none; **dev only** | prototype |
| POST | `/webhooks/whatsapp` | signature-verified | existing (501), prototype (mock provider) |
| GET | `/leads/:id/messages` | `leads.view` | prototype |
| POST | `/leads/:id/messages` | `leads.edit` | prototype |
| POST | `/webhooks/instagram`, `/webhooks/telephony` | signature-verified | deferred |

### Gateway flow (`PAYMENT_PROVIDER=mock`)

```
1. Frontend  POST /payments/create-order  { invoiceId, amountPaise }   (+ Idempotency-Key)
             → FinancialTransaction(type=receipt, mode=gateway, status=initiated, gatewayOrderId)
             ← { paymentId, orderId, amountPaise, checkoutUrl: "/api/v1/mock-gateway/checkout/<orderId>" }
2. Browser   opens checkoutUrl → fake checkout page with [Pay] and [Fail] buttons
3. [Pay]     POST /mock-gateway/checkout/:orderId/complete { outcome: 'success' }
             → the mock *provider* builds an event { eventId, type: 'payment.captured', orderId, gatewayPaymentId, amountPaise }
               signs the raw JSON with HMAC-SHA256(PAYMENT_WEBHOOK_SECRET)
               and POSTs it server-to-server to /webhooks/payment-gateway with header X-Mock-Signature
             → browser is redirected to FRONTEND_URL/invoices?payment=<paymentId>   (NOT proof of payment)
4. Webhook   verify signature on the raw body (invalid → 401, logged as PaymentGatewayEvent signatureVerified=false)
             store PaymentGatewayEvent (unique provider+eventId; duplicate → 200 no-op)
             in one transaction: txn status=success, unique (gatewayProvider, gatewayReference),
             post journal, write InvoicePayment, update invoice balance/status
5. Frontend  polls GET /payments/:paymentId until status ∈ {success, failed}
```

Gateway receipts need no human approver. The proof is the signed, server-verified event (PRD §6.6). Accounting entry [PLACEHOLDER]:

```
Dr  Payment Gateway Clearing      amount    (money is with the gateway, not yet in our bank)
    Cr  Accounts Receivable           amount    (customer owes less)
```

Settlement (`Dr Bank, Dr Gateway Charges, Cr Gateway Clearing`) is deferred.

For comparison, an offline receipt approved in §10 posts `Dr Bank/Cash, Cr Accounts Receivable`.

```ts
// GET /payments/:id
{ id: string; transactionNumber: string; invoiceId: string; amountPaise: number;
  status: TransactionStatus; gatewayProvider: 'mock'; gatewayOrderId: string; gatewayReference?: string;
  failureReason?: string; createdAt: string; updatedAt: string }
```

### WhatsApp (`WHATSAPP_PROVIDER=mock`)

- **Outbound:** `POST /leads/:id/messages` with body `{ templateName: string; body?: string }`. It returns `409` if `consent.whatsappOptIn` is false (PRD §6.2). The mock stores the message as `deliveryStatus: 'sent'`. Delivery is never assumed.
- **Inbound:** `POST /webhooks/whatsapp` (mock-signed) matches a lead on the normalised phone number, or creates one with `source: 'whatsapp'`.

```ts
// GET /leads/:id/messages
Array<{ id: string; direction: 'inbound'|'outbound'; channel: 'whatsapp'; body: string; templateName?: string;
        deliveryStatus: 'queued'|'sent'|'delivered'|'read'|'failed'; providerMessageId: string; createdAt: string }>
```

### Development-only guard

Every `mock` adapter and the `/mock-gateway/*` routes **refuse to start or respond when `NODE_ENV=production`**. The server fails at boot if `PAYMENT_PROVIDER=mock` is set in production.

---

## 12. Inventory, vendors, procurement (read-only in prototype)

| Method | Path | Permission | Tag |
|---|---|---|---|
| GET | `/inventory/items` | `inventory.view` / `quotations.view` | prototype |
| GET | `/inventory/stores` | `inventory.view` | prototype |
| GET | `/inventory/stock-balances?storeId&lowStock=true` | `inventory.view` | existing (`GET /inventory`), prototype (moved + DTO) |
| GET | `/inventory/movements` | `inventory.view` | prototype |
| GET | `/inventory/low-stock` | `inventory.view` | prototype |
| POST | `/inventory/items`, `/stock-in`, `/stock-out`, `/transfers`, `/project-issues`, `/returns` | `inventory.edit` | deferred |
| GET/POST | `/inventory/material-requests` | `inventory.view` / `projects.edit` | deferred |
| GET | `/vendors`, `/vendors/:id` | `procurement.view` | existing (list), prototype (DTO) |
| POST/PATCH | `/vendors`, `/vendors/:id` | `procurement.edit` | deferred |
| GET | `/vendors/:id/statement`, `/purchase-orders*`, `/vendor-bills` | `procurement.*` | deferred |

```ts
interface Item { id: string; sku: string; name: string; category?: string; itemType: 'material'|'labour'|'service';
                 unit: string; defaultRatePaise?: number; taxRateBps: number; hsnSacCode?: string; minimumStockMilli?: number; isActive: boolean }
interface StockBalanceItem { id: string; item: { id: string; sku: string; name: string; category?: string; unit: string };
  store: { id: string; name: string };
  onHandMilli: number; reservedMilli: number; availableMilli: number; minimumStockMilli: number;
  stockStatus: 'adequate'|'low_stock'|'critical' }   // [PLACEHOLDER] low: available < minimum; critical: available < 50% of minimum
interface StockMovementItem { id: string; movementNumber: string; movementType: StockMovementType;
  item: { id: string; name: string; unit: string }; quantityMilli: number;
  fromStore?: { id: string; name: string }; toStore?: { id: string; name: string }; project?: { id: string; projectCode: string };
  unitCostPaise?: number; createdAt: string; createdBy: { id: string; name: string } }
interface VendorListItem { id: string; vendorCode: string; name: string; vendorType: 'vendor'|'contractor'|'both';
  gstin?: string; city?: string; phone?: string; email?: string; paymentTerms?: string;
  bankMasked?: string;            // last 4 digits only; full details never returned
  payableDuePaise: number;        // 0 until vendor bills exist
  retentionHeldPaise: number;     // 0 until retention exists
  status: 'active'|'inactive' }
```

---

## 13. Display label maps (decision D1)

Labels match the current preview strings. The frontend should keep these in one shared module.

| Enum | Code → label |
|---|---|
| Lead stage | `new` New · `contacted` Contacted · `site_visit_scheduled` Site Visit Scheduled · `site_visit_done` Site Visit Done · `quotation_sent` Quotation Sent · `negotiation` Negotiation · `booked` Booked · `lost` Lost |
| Kanban column | "Site Visit" = `site_visit_scheduled` + `site_visit_done` |
| Lead source | `phone` Phone · `whatsapp` WhatsApp · `instagram` Instagram · `website` Website · `facebook` Facebook · `walk_in` Walk-in · `referral` Referral · `partner` Partner · `google_ads` Google Ads · `property_portal` Property Portal |
| Follow-up type | `follow_up_call` Follow-up Call · `site_visit` Site Visit · `whatsapp_template` WhatsApp Template · `quotation_expiry` Quotation Expiry |
| Follow-up status | `overdue` Overdue · `due_today` Due Today · `scheduled` Scheduled · `completed` Completed |
| Quotation status | `draft` Draft (or **Approved** when `approvalStatus = approved`) · `pending_approval` Pending Review · `sent` Sent to Client · `viewed` Viewed · `accepted` Accepted · `rejected` Rejected · `expired` Expired |
| Invoice status | `draft` Draft · `approved` Issued · `sent` Sent · `partly_paid` Partially Paid · `paid` Paid · `overdue` Overdue · `cancelled` Cancelled |
| Transaction status | `initiated` Initiated · `pending` Pending Approval · `success` Success · `failed` Failed · `refunded` Refunded · `reconciled` Reconciled |
| Project status / health | `planned` Planned · `active` Active · `on_hold` On Hold · `completed` Completed · `cancelled` Cancelled / `on_track` On Track · `delayed` Delayed |
| Milestone status | `upcoming` Upcoming · `in_progress` In Progress · `completed` Completed |
| Stock status | `adequate` Adequate · `low_stock` Low Stock · `critical` Critical |

---

## 14. Not in the prototype

These are documented so the frontend can keep its preview data on these screens for now.

| Screen | Intended endpoints | Status |
|---|---|---|
| Payroll & HR | `/hr/employees*`, `/hr/payroll*` (TRD §6.12) | deferred. Payroll rules are an open decision (TRD §21 #8). |
| Daily Progress (DPR) | `/projects/:id/daily-reports` | deferred |
| Procurement & POs | `/purchase-orders*`, `/vendor-bills` | deferred |
| Report exports (PDF/Excel) | `/reports/:reportName?format=` | deferred |
| Quotation / invoice PDF | `/quotations/:id/pdf`, `/invoices/:id/pdf` | deferred |
| Notifications | `/notifications*` | deferred |

---

## 15. Open decisions affecting this contract

Prototype defaults are shown in brackets.

1. **GST:** company state and GSTIN, rate per item, rounding, whether contingency is taxed. [18% per line, half-up per line, contingency untaxed, `COMPANY_STATE_CODE` env var]
2. **Chart of accounts and posting rules** (DATABASE §11). [The about 15-account placeholder in Appendix B]
3. **Numbering series and financial year** (TRD §21 #1). [§1.6]
4. **Approval thresholds** for quotation discounts, payments and journals (PRD §11). [Maker-checker is always on for receipts, expenses and manual journals. **No discount threshold is seeded.** A demo threshold needs your decision.]
5. **Allocating one payment across several invoices** (DATABASE §11). [Not supported: one transaction applies to one invoice.]
6. **TDS and retention** calculation. [Fields are stored, never calculated.]
7. **Lead conversion timing.** [`/convert` creates the customer before quoting; `booked` is set on quotation accept.]

---

## Appendix A — End-to-end demo sequence

| # | Call | Actor (demo role) | Ledger effect |
|---|---|---|---|
| 1 | `POST /auth/login` | `sales_exec` | — |
| 2 | `POST /leads` | `sales_exec` | — |
| 3 | `POST /leads/:id/follow-ups`, `PATCH /leads/:id/stage` | `sales_exec` | — |
| 4 | `POST /leads/:id/convert` | `sales_exec` | — |
| 5 | `POST /quotations` (GST calculated) | `sales_exec` | — |
| 6 | `POST /quotations/:id/submit-approval` → `approve` | `sales_exec` → `sales_mgr` | — |
| 7 | `POST /quotations/:id/send` → `accept` | `sales_mgr` | — (creates project, milestones and draft invoices) |
| 8 | `POST /invoices/:id/approve` | `fin_mgr` | Dr AR / Cr Revenue, Cr Output GST |
| 9a | `POST /payments/create-order` → mock Pay → webhook | `accountant` + mock gateway | Dr Gateway Clearing / Cr AR |
| 9b | or `POST /invoices/:id/record-payment` → `POST /finance/transactions/:id/approve` | `accountant` → `fin_mgr` | Dr Bank / Cr AR |
| 10 | `POST /finance/expenses` → approve | `accountant` → `fin_mgr` | Dr Direct Cost, Dr Input GST / Cr Bank |
| 11 | `GET /finance/reports/trial-balance` | `fin_mgr` | Σ debit = Σ credit |
| 12 | `GET /dashboard/owner`, `GET /finance/summary` | `super_admin` | figures reflect steps 8–10 |

## Appendix B — Placeholder chart of accounts [PLACEHOLDER — needs accountant sign-off]

| Code | Name | Type | Normal balance | Used by |
|---|---|---|---|---|
| 1000 | Cash in Hand | asset | debit | offline cash receipts and expenses |
| 1010 | Bank – Current Account | asset | debit | offline receipts and expenses |
| 1020 | Payment Gateway Clearing | asset | debit | gateway receipts |
| 1100 | Accounts Receivable | asset | debit | invoices, receipts |
| 1200 | Input GST Credit | asset | debit | expenses |
| 2000 | Accounts Payable | liability | credit | (vendor bills, deferred) |
| 2100 | Output CGST | liability | credit | intra-state invoices |
| 2110 | Output SGST | liability | credit | intra-state invoices |
| 2120 | Output IGST | liability | credit | inter-state invoices |
| 2200 | Customer Advances | liability | credit | (advances, deferred) |
| 3000 | Owner's Capital | equity | credit | seed opening balance |
| 4000 | Construction Contract Revenue | income | credit | invoices |
| 5000 | Direct Cost – Materials | direct_cost | debit | expenses (cost head) |
| 5100 | Direct Cost – Labour & Subcontract | direct_cost | debit | expenses (cost head) |
| 6000 | Bank & Gateway Charges | overhead | debit | (settlement, deferred) |
| 6100 | Office & Administrative Expenses | overhead | debit | expenses (overhead cost head) |

## Appendix C — Schema changes this contract implies (step 3)

- **Customer:** `stateCode` (required), `city`, `contactName`.
- **Quotation:** `title`; line `section`, `itemId`, `isOptional`, `taxablePaise`, `taxPaise`; totals `taxablePaise`, `cgstPaise`, `sgstPaise`, `igstPaise`; `supplyType`, `isLatestRevision`, `sentAt`, `acceptedAt`, `rejectedAt`, `rejectionReason`, `leadId` index.
- **Invoice:** `invoiceNumber` optional until issued, with a **sparse** unique index; `milestoneId`, `lineItems[]`, `partySnapshot`, `supplyType`, `taxablePaise`.
- **Project:** `contractValuePaise`.
- **FinancialTransaction:** `approvalStatus`, `costHeadId`, `gatewayOrderId`, `description`, `failureReason`, `rejectionReason`.
- **New models** (already planned): `Item`, `LeadActivity`, `Milestone`, `InvoicePayment`, `CostHead`, `PaymentGatewayEvent`.
- **Additional new model:** `Message` (WhatsApp mock, §11).
- **New environment variables:**
  - `COMPANY_STATE_CODE`, `COMPANY_GSTIN` [PLACEHOLDER]
  - `DEMO_PASSWORD`
  - `WHATSAPP_PROVIDER`
  - `PAYMENT_PROVIDER=mock`, reusing `PAYMENT_WEBHOOK_SECRET`
