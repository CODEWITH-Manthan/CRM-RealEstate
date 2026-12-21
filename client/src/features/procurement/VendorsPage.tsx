import { useState } from 'react';
import { Lock, Plus, Receipt, ShieldAlert, Truck, Wallet } from 'lucide-react';
import { KpiCard, PageHeader, PreviewBanner, StatusBadge } from '../../components/common/ui';
import { PREVIEW_VENDORS } from '../../lib/previewModulesData';
import type { BadgeTone } from '../../lib/constants';

function billTone(status: 'Paid' | 'Pending' | 'Overdue'): BadgeTone {
  if (status === 'Paid') return 'success';
  if (status === 'Overdue') return 'danger';
  return 'warning';
}

export function VendorsPage() {
  const [selectedCode, setSelectedCode] = useState(PREVIEW_VENDORS[0].code);
  const [typeFilter, setTypeFilter] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = PREVIEW_VENDORS.filter((v) => {
    const matchType = typeFilter === 'All' || v.type === typeFilter;
    const matchQ =
      v.name.toLowerCase().includes(query.toLowerCase()) ||
      v.code.toLowerCase().includes(query.toLowerCase());
    return matchType && matchQ;
  });
  const active = filtered.find((v) => v.code === selectedCode) ?? filtered[0] ?? PREVIEW_VENDORS[0];

  return (
    <>
      <PreviewBanner note="Preview mode: bank details are masked by default and PAN/bank values remain encrypted server-side. TDS and retention rules require accountant sign-off." />
      <PageHeader
        title="Vendors & Contractors"
        subtitle="Manage material suppliers, subcontractors, GST/TDS defaults, retention balances, and vendor bills"
        actions={
          <button type="button" className="bc-btn-primary">
            <Plus className="w-4 h-4" /> Add Vendor
          </button>
        }
      />

      <section className="grid grid-cols-1 md:grid-cols-4 gap-lg">
        <KpiCard label="Active Vendors & Contractors" value="42" tone="primary" icon={<Truck className="w-4 h-4" />} />
        <KpiCard label="Total Payables Due" value="₹14.55 L" tone="warning" icon={<Wallet className="w-4 h-4" />} />
        <KpiCard label="Retention Held" value="₹1.87 L" tone="primary" icon={<ShieldAlert className="w-4 h-4" />} />
        <KpiCard label="Bills Overdue" value="1" tone="danger" icon={<Receipt className="w-4 h-4" />} />
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-xl items-start">
        <div className="xl:col-span-4 bc-card p-md flex flex-col gap-sm">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter vendors..."
            className="bc-input w-full"
          />
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="bc-input w-full mb-xs">
            <option>All</option>
            <option>Material Vendor</option>
            <option>Subcontractor</option>
            <option>Both</option>
          </select>
          {filtered.map((v) => (
            <button
              key={v.code}
              type="button"
              onClick={() => setSelectedCode(v.code)}
              className={`text-left p-md rounded border flex flex-col gap-xs transition-colors ${
                v.code === active.code
                  ? 'bg-primary-container/45 border-primary'
                  : 'bg-surface-elevated border-outline hover:border-outline-strong'
              }`}
            >
              <div className="flex items-center justify-between gap-sm">
                <span className="font-title text-title-md text-on-surface">{v.name}</span>
                <span className="font-mono text-mono-sm text-primary">{v.code}</span>
              </div>
              <div className="flex items-center justify-between font-body text-[12px] text-on-surface-muted">
                <span>{v.type}</span>
                <span className="tabular-nums">Due: {v.payableDue}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="xl:col-span-8 flex flex-col gap-xl">
          <section className="bc-card p-xl flex flex-col gap-lg">
            <div className="flex flex-wrap items-start justify-between gap-md border-b border-outline pb-lg">
              <div>
                <div className="flex items-center gap-sm">
                  <span className="font-mono text-mono-sm text-primary">{active.code}</span>
                  <StatusBadge label={active.type} tone="primary" />
                </div>
                <h2 className="font-headline text-headline-md text-on-surface mt-xs">{active.name}</h2>
                <p className="font-body text-body-sm text-on-surface-muted">
                  GSTIN: <span className="font-mono text-mono-sm text-on-surface">{active.gstin}</span> • {active.city}
                </p>
              </div>
              <div className="text-right">
                <div className="font-body text-label-sm text-on-surface-muted">Payable Balance</div>
                <div className="font-headline text-headline-md text-on-warning-container tabular-nums">
                  {active.payableDue}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-lg font-body text-body-sm">
              <div>
                <div className="text-on-surface-muted">Phone</div>
                <div className="text-on-surface tabular-nums mt-xs">{active.phone}</div>
              </div>
              <div>
                <div className="text-on-surface-muted">Payment Terms</div>
                <div className="text-on-surface font-semibold mt-xs">{active.paymentTerms}</div>
              </div>
              <div>
                <div className="text-on-surface-muted">Retention Held</div>
                <div className="text-on-surface font-semibold tabular-nums mt-xs">
                  {active.retentionHeld} ({active.retentionRate})
                </div>
              </div>
              <div>
                <div className="text-on-surface-muted">TDS Default</div>
                <div className="text-on-surface-muted mt-xs">{active.tdsDefault}</div>
              </div>
            </div>

            <div className="p-md rounded bg-surface-elevated border border-outline flex items-center justify-between gap-sm font-body text-body-sm">
              <span className="inline-flex items-center gap-xs text-on-surface-muted">
                <Lock className="w-4 h-4 text-primary" />
                Bank Account (masked)
              </span>
              <span className="font-mono text-mono-sm text-on-surface">{active.bankMasked}</span>
            </div>
          </section>

          <section className="bc-card overflow-hidden">
            <div className="p-lg border-b border-outline flex items-center justify-between">
              <h3 className="font-headline text-title-md text-on-surface">Recent Vendor Bills</h3>
              <span className="font-body text-label-sm text-on-surface-muted">{active.bills.length} bills</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-elevated border-b border-outline font-body text-label-sm uppercase text-on-surface-muted">
                    <th className="px-lg py-md">Bill #</th>
                    <th className="px-lg py-md">Project</th>
                    <th className="px-lg py-md">Date</th>
                    <th className="px-lg py-md text-right">Amount</th>
                    <th className="px-lg py-md">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline font-body text-body-sm">
                  {active.bills.map((bill) => (
                    <tr key={bill.id} className="hover:bg-surface-elevated">
                      <td className="px-lg py-md font-mono text-mono-sm text-primary">{bill.id}</td>
                      <td className="px-lg py-md text-on-surface font-semibold">{bill.project}</td>
                      <td className="px-lg py-md text-on-surface-muted tabular-nums">{bill.date}</td>
                      <td className="px-lg py-md text-right tabular-nums">{bill.amount}</td>
                      <td className="px-lg py-md"><StatusBadge label={bill.status} tone={billTone(bill.status)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
