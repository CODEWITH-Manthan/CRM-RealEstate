import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { PageHeader, PreviewBanner, StatusBadge } from '../../components/common/ui';
import { PREVIEW_CUSTOMERS } from '../../lib/previewData';

export function CustomersPage() {
  const [selectedCode, setSelectedCode] = useState(PREVIEW_CUSTOMERS[0].code);
  const [query, setQuery] = useState('');

  const filtered = PREVIEW_CUSTOMERS.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.code.toLowerCase().includes(query.toLowerCase()),
  );
  const active = PREVIEW_CUSTOMERS.find((c) => c.code === selectedCode) ?? PREVIEW_CUSTOMERS[0];

  return (
    <>
      <PreviewBanner />
      <PageHeader
        title="Customer Directory & Profiles"
        subtitle="Manage client accounts, linked construction projects, billing history, and agreements"
        actions={
          <button type="button" className="bc-btn-primary">
            <Plus className="w-4 h-4" /> New Customer
          </button>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-xl items-start">
        <div className="xl:col-span-4 bc-card p-md flex flex-col gap-sm">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter directory..."
            className="bc-input w-full mb-xs"
          />
          {filtered.map((customer) => (
            <button
              key={customer.code}
              type="button"
              onClick={() => setSelectedCode(customer.code)}
              className={`text-left p-md rounded border flex flex-col gap-xs transition-colors ${
                customer.code === active.code
                  ? 'bg-primary-container/50 border-primary'
                  : 'bg-surface-elevated border-outline hover:border-outline-strong'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-title text-title-md text-on-surface">
                  {customer.shortName}
                </span>
                <span className="font-mono text-mono-sm text-primary">{customer.code}</span>
              </div>
              <div className="font-body text-body-sm text-on-surface-muted">
                {customer.projectsSummary}
              </div>
            </button>
          ))}
        </div>

        <div className="xl:col-span-8 flex flex-col gap-xl">
          <section className="bc-card p-xl flex flex-col gap-lg">
            <div className="flex flex-wrap items-start justify-between gap-md border-b border-outline pb-lg">
              <div className="flex items-center gap-md">
                <div className="w-12 h-12 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center font-headline text-headline-md">
                  {active.initials}
                </div>
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">{active.name}</h2>
                  <p className="font-body text-body-sm text-on-surface-muted">
                    GSTIN: <span className="font-mono text-mono-sm text-on-surface">{active.gstin}</span> •{' '}
                    {active.city}
                  </p>
                </div>
              </div>
              <StatusBadge label={active.badge} tone="success" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-lg font-body text-body-sm">
              <div>
                <div className="text-on-surface-muted">Primary Contact</div>
                <div className="text-on-surface font-semibold mt-xs">{active.contact}</div>
              </div>
              <div>
                <div className="text-on-surface-muted">Phone</div>
                <div className="text-on-surface tabular-nums mt-xs">{active.phone}</div>
              </div>
              <div>
                <div className="text-on-surface-muted">Email</div>
                <div className="text-on-surface mt-xs">{active.email}</div>
              </div>
              <div>
                <div className="text-on-surface-muted">Total Paid</div>
                <div className="text-on-success-container font-semibold tabular-nums mt-xs">
                  {active.totalPaid}
                </div>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-xl">
            <section className="bc-card p-xl flex flex-col gap-md">
              <h3 className="font-headline text-title-md text-on-surface">Linked Projects</h3>
              {active.projects.map((p) => (
                <div
                  key={p.name}
                  className="p-md rounded bg-surface-elevated border border-outline flex items-center justify-between gap-sm"
                >
                  <div>
                    <div className="font-body text-label-lg text-on-surface">{p.name}</div>
                    <div className="font-body text-body-sm text-on-surface-muted">{p.meta}</div>
                  </div>
                  <Link to="/projects" className="text-accent font-body text-label-sm hover:underline">
                    View
                  </Link>
                </div>
              ))}
            </section>

            <section className="bc-card p-xl flex flex-col gap-md">
              <h3 className="font-headline text-title-md text-on-surface">Documents &amp; Notes</h3>
              {active.documents.map((doc) => (
                <div
                  key={doc.name}
                  className="p-md rounded bg-surface-elevated border border-outline flex items-center justify-between gap-sm"
                >
                  <span className="font-body text-body-sm text-on-surface truncate">{doc.name}</span>
                  <span className="font-mono text-mono-sm text-on-surface-muted shrink-0">
                    {doc.size}
                  </span>
                </div>
              ))}
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
