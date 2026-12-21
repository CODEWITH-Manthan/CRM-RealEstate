import { useState } from 'react';
import { Plus } from 'lucide-react';
import { KpiCard, PageHeader, PreviewBanner, StatusBadge } from '../../components/common/ui';
import { PREVIEW_QUOTATIONS } from '../../lib/previewData';

export function QuotationsPage() {
  const [selectedId, setSelectedId] = useState(PREVIEW_QUOTATIONS[0].id);
  const active = PREVIEW_QUOTATIONS.find((q) => q.id === selectedId) ?? PREVIEW_QUOTATIONS[0];

  return (
    <>
      <PreviewBanner note="Preview mode: internal cost and margin fields are strictly omitted from customer-facing quotation DTOs and PDFs." />
      <PageHeader
        title="Deals & Quotations"
        subtitle="Versioned BOQ builder, discount approvals, and customer quotation previews"
        actions={
          <button type="button" className="bc-btn-primary">
            <Plus className="w-4 h-4" /> Create Quotation
          </button>
        }
      />

      <section className="grid grid-cols-1 md:grid-cols-4 gap-lg">
        <KpiCard label="Active Deals Value" value="₹14.2 Cr" tone="primary" />
        <KpiCard label="Quotations Sent" value="28" tone="primary" />
        <KpiCard label="Pending Approval" value="6" tone="warning" />
        <KpiCard label="Approved This Month" value="₹3.65 Cr" tone="success" />
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-xl items-start">
        <section className="xl:col-span-5 bc-card overflow-hidden">
          <div className="p-lg border-b border-outline flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">Quotations</h2>
            <span className="font-body text-label-sm text-on-surface-muted">
              {PREVIEW_QUOTATIONS.length} shown
            </span>
          </div>
          <div className="divide-y divide-outline">
            {PREVIEW_QUOTATIONS.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => setSelectedId(q.id)}
                className={`w-full text-left p-lg flex flex-col gap-xs transition-colors ${
                  q.id === active.id
                    ? 'bg-primary-container/35 border-l-2 border-primary'
                    : 'hover:bg-surface-elevated'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-sm text-primary">{q.id}</span>
                  <StatusBadge
                    label={q.status}
                    tone={
                      q.status === 'Approved'
                        ? 'success'
                        : q.status === 'Pending Review'
                          ? 'warning'
                          : 'primary'
                    }
                  />
                </div>
                <div className="font-title text-title-md text-on-surface">{q.title}</div>
                <div className="flex justify-between font-body text-body-sm text-on-surface-muted">
                  <span>{q.type}</span>
                  <span className="text-on-surface font-semibold tabular-nums">{q.amount}</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="xl:col-span-7 bc-card p-xl flex flex-col gap-lg">
          <div className="flex flex-wrap items-start justify-between gap-md border-b border-outline pb-lg">
            <div>
              <div className="flex items-center gap-sm">
                <span className="font-mono text-mono-sm text-primary">{active.id}</span>
                <StatusBadge label={active.status} tone={active.status === 'Approved' ? 'success' : 'warning'} />
              </div>
              <h2 className="font-headline text-headline-md text-on-surface mt-xs">{active.title}</h2>
              <p className="font-body text-body-sm text-on-surface-muted">
                {active.type} • Valid until {active.validUntil}
              </p>
            </div>
            <div className="flex items-center gap-sm">
              <button type="button" className="bc-btn-secondary">Download PDF</button>
              <button type="button" className="bc-btn-primary">Send to Client</button>
            </div>
          </div>

          <div className="overflow-x-auto border border-outline rounded">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-elevated border-b border-outline font-body text-label-sm uppercase text-on-surface-muted">
                  <th className="px-md py-sm">BOQ Description</th>
                  <th className="px-md py-sm">Category</th>
                  <th className="px-md py-sm">Qty</th>
                  <th className="px-md py-sm text-right">Rate</th>
                  <th className="px-md py-sm text-right">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline font-body text-body-sm">
                {active.lines.map((line) => (
                  <tr key={line.desc}>
                    <td className="px-md py-sm text-on-surface font-medium">{line.desc}</td>
                    <td className="px-md py-sm text-on-surface-muted">{line.cat}</td>
                    <td className="px-md py-sm text-on-surface-muted tabular-nums">{line.qty}</td>
                    <td className="px-md py-sm text-right tabular-nums">{line.rate}</td>
                    <td className="px-md py-sm text-right font-semibold tabular-nums">{line.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
