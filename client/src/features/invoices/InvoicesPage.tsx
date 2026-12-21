import { useState } from 'react';
import { Plus } from 'lucide-react';
import { KpiCard, PageHeader, PreviewBanner, StatusBadge } from '../../components/common/ui';
import { PREVIEW_INVOICES } from '../../lib/previewData';

function invTone(status: string) {
  if (status === 'Paid') return 'success' as const;
  if (status === 'Partially Paid') return 'warning' as const;
  if (status === 'Overdue') return 'danger' as const;
  if (status === 'Sent') return 'primary' as const;
  return 'neutral' as const;
}

export function InvoicesPage() {
  const [selectedId, setSelectedId] = useState(PREVIEW_INVOICES[0].id);
  const active = PREVIEW_INVOICES.find((inv) => inv.id === selectedId) ?? PREVIEW_INVOICES[0];

  return (
    <>
      <PreviewBanner note="Preview mode: financial-year numbering series, GST splits, and webhook-verified payment posting run server-side." />
      <PageHeader
        title="Invoices & Payments"
        subtitle="Milestone billing, GST invoices, payment links, receipts, and customer statements"
        actions={
          <button type="button" className="bc-btn-primary">
            <Plus className="w-4 h-4" /> Create Invoice
          </button>
        }
      />

      <section className="grid grid-cols-1 md:grid-cols-4 gap-lg">
        <KpiCard label="Total Invoiced (FY)" value="₹4.01 Cr" tone="primary" />
        <KpiCard label="Collected" value="₹3.84 Cr" tone="success" />
        <KpiCard label="Pending / Partial" value="₹12.60 L" tone="warning" />
        <KpiCard label="Overdue" value="₹4.20 L" tone="danger" />
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-xl items-start">
        <section className="xl:col-span-8 bc-card overflow-hidden">
          <div className="p-lg border-b border-outline flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">Invoices</h2>
            <span className="font-body text-body-sm text-on-surface-muted">
              {PREVIEW_INVOICES.length} recent records
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline bg-surface-elevated font-body text-label-sm uppercase text-on-surface-muted">
                  <th className="px-lg py-md">Invoice #</th>
                  <th className="px-lg py-md">Customer</th>
                  <th className="px-lg py-md">Due Date</th>
                  <th className="px-lg py-md">Amount</th>
                  <th className="px-lg py-md">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline font-body text-body-sm">
                {PREVIEW_INVOICES.map((inv) => (
                  <tr
                    key={inv.id}
                    onClick={() => setSelectedId(inv.id)}
                    className={`cursor-pointer transition-colors ${
                      inv.id === active.id ? 'bg-primary-container/35' : 'hover:bg-surface-elevated'
                    }`}
                  >
                    <td className="px-lg py-md font-mono text-mono-sm text-primary">{inv.id}</td>
                    <td className="px-lg py-md text-on-surface font-semibold">{inv.customer}</td>
                    <td
                      className={`px-lg py-md tabular-nums ${
                        inv.status === 'Overdue' ? 'text-on-danger-container font-semibold' : 'text-on-surface-muted'
                      }`}
                    >
                      {inv.due}
                    </td>
                    <td className="px-lg py-md text-on-surface tabular-nums">{inv.amount}</td>
                    <td className="px-lg py-md">
                      <StatusBadge label={inv.status} tone={invTone(inv.status)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="xl:col-span-4 bc-card p-xl flex flex-col gap-lg">
          <div className="flex items-start justify-between border-b border-outline pb-md">
            <div>
              <div className="font-mono text-mono-sm text-primary">{active.id}</div>
              <h3 className="font-headline text-headline-md text-on-surface mt-xs">
                {active.customer}
              </h3>
              <p className="font-body text-body-sm text-on-surface-muted">{active.project}</p>
            </div>
            <StatusBadge label={active.status} tone={invTone(active.status)} />
          </div>

          <div className="flex flex-col gap-sm font-body text-body-sm">
            <div className="flex justify-between">
              <span className="text-on-surface-muted">Invoice Total</span>
              <span className="font-semibold tabular-nums">{active.amount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-muted">Amount Paid</span>
              <span className="text-on-success-container font-semibold tabular-nums">
                {active.paid}
              </span>
            </div>
            <div className="flex justify-between border-t border-outline pt-sm">
              <span className="text-on-surface font-semibold">Balance Due</span>
              <span className="font-headline text-title-md tabular-nums">{active.balance}</span>
            </div>
          </div>

          <div className="flex gap-sm">
            <button type="button" className="bc-btn-secondary flex-1">Download PDF</button>
            <button type="button" className="bc-btn-primary flex-1">Send Reminder</button>
          </div>
        </aside>
      </div>
    </>
  );
}
