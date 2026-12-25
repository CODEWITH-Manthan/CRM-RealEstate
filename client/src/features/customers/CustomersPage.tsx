import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../app/AuthContext';
import { Field, FormActions, FormError, LiveBanner, Modal, Pagination } from '../../components/common/forms';
import { PageHeader, StatusBadge } from '../../components/common/ui';
import { errorText } from '../../lib/api';
import { crmApi, STATE_CODES, type CustomerDetail } from '../../lib/crm';
import { formatINRFromPaise } from '../../lib/format';

const stateName = (code: string) => STATE_CODES.find((s) => s.code === code)?.name ?? `State ${code}`;

export function CustomersPage() {
  const { canEdit } = useAuth();
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<'none' | 'create' | 'edit'>('none');

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const list = useQuery({
    queryKey: ['customers', debounced, page],
    queryFn: () => crmApi.listCustomers({ search: debounced, page, limit: 20 }),
  });
  const items = list.data?.items ?? [];
  const activeId = selectedId ?? items[0]?.id ?? null;
  const detail = useQuery({
    queryKey: ['customer', activeId],
    queryFn: () => crmApi.getCustomer(activeId!),
    enabled: Boolean(activeId),
  });

  return (
    <>
      <LiveBanner text="Live data: customers from the BuildCore API. Billed and paid totals count issued invoices only." />
      <PageHeader
        title="Customer Directory & Profiles"
        subtitle="Client accounts, linked construction projects and billing summary"
        actions={
          canEdit('customers') && (
            <button type="button" className="bc-btn-primary" onClick={() => setMode('create')}>
              <Plus className="w-4 h-4" /> New customer
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-xl items-start">
        <div className="xl:col-span-4 bc-card p-md flex flex-col gap-sm">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, code, phone…"
            aria-label="Search customers"
            className="bc-input w-full mb-xs"
          />
          {list.isLoading && <p className="font-body text-body-sm text-on-surface-muted p-md">Loading…</p>}
          {list.isError && <FormError message={errorText(list.error)} />}
          {!list.isLoading && !list.isError && items.length === 0 && (
            <p className="font-body text-body-sm text-on-surface-muted p-md">
              No customers yet. Convert a lead or add one with “New customer”.
            </p>
          )}
          {items.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={`text-left p-md rounded border flex flex-col gap-xs transition-colors ${
                c.id === activeId ? 'bg-primary-container/50 border-primary' : 'bg-surface-elevated border-outline hover:border-outline-strong'
              }`}
            >
              <div className="flex items-center justify-between gap-sm">
                <span className="font-title text-title-md text-on-surface truncate">{c.name}</span>
                <span className="font-mono text-mono-sm text-primary">{c.customerCode}</span>
              </div>
              <div className="font-body text-body-sm text-on-surface-muted">
                {c.activeProjectCount} active project{c.activeProjectCount === 1 ? '' : 's'} · {c.city ?? stateName(c.stateCode)}
              </div>
            </button>
          ))}
          <Pagination meta={list.data?.meta} onPage={setPage} />
        </div>

        <div className="xl:col-span-8 bc-card p-xl flex flex-col gap-lg">
          {!activeId ? (
            <p className="font-body text-body-sm text-on-surface-muted">Select a customer to see their profile.</p>
          ) : detail.isLoading ? (
            <p className="font-body text-body-sm text-on-surface-muted">Loading…</p>
          ) : detail.isError ? (
            <FormError message={errorText(detail.error)} />
          ) : detail.data ? (
            <CustomerProfile customer={detail.data} onEdit={canEdit('customers') ? () => setMode('edit') : undefined} />
          ) : null}
        </div>
      </div>

      {mode === 'create' && (
        <CustomerForm
          onClose={() => setMode('none')}
          onSaved={(c) => {
            setSelectedId(c.id);
            setMode('none');
          }}
        />
      )}
      {mode === 'edit' && detail.data && (
        <CustomerForm customer={detail.data} onClose={() => setMode('none')} onSaved={() => setMode('none')} />
      )}
    </>
  );
}

function CustomerProfile({ customer, onEdit }: { customer: CustomerDetail; onEdit?: () => void }) {
  const outstanding = Math.max(0, customer.billedPaise - customer.paidPaise);
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-md">
        <div>
          <div className="font-mono text-mono-sm text-primary">{customer.customerCode}</div>
          <h2 className="font-headline text-headline-md text-on-surface">{customer.name}</h2>
          <div className="font-body text-body-sm text-on-surface-muted">
            {customer.contactName ?? customer.name} · {customer.phone}
            {customer.email ? ` · ${customer.email}` : ''}
          </div>
        </div>
        <div className="flex items-center gap-sm">
          <StatusBadge label={customer.status === 'active' ? 'Active' : 'Inactive'} tone={customer.status === 'active' ? 'success' : 'neutral'} />
          {onEdit && (
            <button type="button" className="bc-btn-secondary" onClick={onEdit}>
              Edit
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
        <Stat label="Billed" value={formatINRFromPaise(customer.billedPaise)} />
        <Stat label="Received" value={formatINRFromPaise(customer.paidPaise)} />
        <Stat label="Outstanding" value={formatINRFromPaise(outstanding)} />
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-md font-body text-body-sm">
        <Info label="GST state" value={`${customer.stateCode} · ${stateName(customer.stateCode)}`} />
        <Info label="GSTIN" value={customer.gstin} />
        <Info label="Billing address" value={customer.billingAddress} />
        <Info label="Site address" value={customer.siteAddress} />
        <Info label="City" value={customer.city} />
        <Info label="Created from lead" value={customer.sourceLeadId ? 'Yes' : 'No'} />
      </dl>
      {customer.notes && <p className="font-body text-body-sm text-on-surface whitespace-pre-line">{customer.notes}</p>}

      <section className="flex flex-col gap-sm">
        <h3 className="font-title text-title-md text-on-surface">Projects</h3>
        {customer.projects.length === 0 ? (
          <p className="font-body text-body-sm text-on-surface-muted">
            No projects yet. A project is created when this customer accepts a quotation.
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-outline border border-outline rounded">
            {customer.projects.map((p) => (
              <li key={p.id} className="px-md py-sm flex flex-wrap items-center justify-between gap-sm font-body text-body-sm">
                <span>
                  <span className="font-mono text-mono-sm text-primary">{p.projectCode}</span>{' '}
                  <span className="font-semibold text-on-surface">{p.name}</span>
                </span>
                <span className="text-on-surface-muted">
                  {p.status} · {p.progressPercentage}% · {formatINRFromPaise(p.contractValuePaise)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-outline p-md">
      <div className="font-body text-label-sm uppercase text-on-surface-muted">{label}</div>
      <div className="font-headline text-headline-md text-on-surface tabular-nums">{value}</div>
    </div>
  );
}

function Info({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-col">
      <dt className="text-label-sm uppercase text-on-surface-muted">{label}</dt>
      <dd className="text-on-surface">{value || '—'}</dd>
    </div>
  );
}

function CustomerForm({
  customer,
  onClose,
  onSaved,
}: {
  customer?: CustomerDetail;
  onClose: () => void;
  onSaved: (c: CustomerDetail) => void;
}) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    name: customer?.name ?? '',
    contactName: customer?.contactName ?? '',
    phone: customer?.phone ?? '',
    email: customer?.email ?? '',
    city: customer?.city ?? '',
    stateCode: customer?.stateCode ?? '27',
    gstin: customer?.gstin ?? '',
    billingAddress: customer?.billingAddress ?? '',
    siteAddress: customer?.siteAddress ?? '',
    notes: customer?.notes ?? '',
  });
  const [error, setError] = useState<string | null>(null);
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const save = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      customer ? crmApi.updateCustomer(customer.id, body) : crmApi.createCustomer(body),
    onSuccess: (saved) => {
      void queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.setQueryData(['customer', saved.id], saved);
      onSaved(saved);
    },
    onError: (err) => setError(errorText(err)),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.name.trim() || form.phone.replace(/\D/g, '').length < 10) {
      return setError('Enter a name and a phone number with at least 10 digits.');
    }
    const gstin = form.gstin.trim().toUpperCase();
    if (gstin && gstin.slice(0, 2) !== form.stateCode) {
      return setError('The GSTIN must start with the selected state code.');
    }
    const optional = (v: string) => (v.trim() ? v.trim() : undefined);
    save.mutate({
      name: form.name.trim(),
      contactName: optional(form.contactName),
      phone: form.phone.trim(),
      email: optional(form.email),
      city: optional(form.city),
      stateCode: form.stateCode,
      gstin: gstin || undefined,
      billingAddress: optional(form.billingAddress),
      siteAddress: optional(form.siteAddress),
      notes: optional(form.notes),
    });
  };

  return (
    <Modal title={customer ? `Edit ${customer.customerCode}` : 'New customer'} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-md">
        <FormError message={error} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
          <Field label="Customer name" required>
            <input className="bc-input" value={form.name} onChange={(e) => set('name')(e.target.value)} maxLength={160} />
          </Field>
          <Field label="Contact person">
            <input className="bc-input" value={form.contactName} onChange={(e) => set('contactName')(e.target.value)} maxLength={120} />
          </Field>
          <Field label="Phone" required>
            <input className="bc-input" value={form.phone} onChange={(e) => set('phone')(e.target.value)} inputMode="tel" />
          </Field>
          <Field label="Email">
            <input className="bc-input" type="email" value={form.email} onChange={(e) => set('email')(e.target.value)} />
          </Field>
          <Field label="City">
            <input className="bc-input" value={form.city} onChange={(e) => set('city')(e.target.value)} />
          </Field>
          <Field label="State (for GST)" required>
            <select className="bc-input" value={form.stateCode} onChange={(e) => set('stateCode')(e.target.value)}>
              {STATE_CODES.map((s) => (
                <option key={s.code} value={s.code}>{s.code} · {s.name}</option>
              ))}
            </select>
          </Field>
          <Field label="GSTIN" hint="Optional, 15 characters">
            <input className="bc-input uppercase" value={form.gstin} onChange={(e) => set('gstin')(e.target.value)} maxLength={15} />
          </Field>
          <Field label="Billing address">
            <input className="bc-input" value={form.billingAddress} onChange={(e) => set('billingAddress')(e.target.value)} maxLength={500} />
          </Field>
          <Field label="Site address">
            <input className="bc-input" value={form.siteAddress} onChange={(e) => set('siteAddress')(e.target.value)} maxLength={500} />
          </Field>
        </div>
        <Field label="Notes">
          <textarea className="bc-input min-h-16" value={form.notes} onChange={(e) => set('notes')(e.target.value)} maxLength={4000} />
        </Field>
        <FormActions onCancel={onClose} busy={save.isPending} submitLabel={customer ? 'Save changes' : 'Create customer'} />
      </form>
    </Modal>
  );
}
