import { Plus } from 'lucide-react';
import { KpiCard, PageHeader, PreviewBanner } from '../../components/common/ui';

const PROFITABILITY = [
  { project: 'Skyline Crest Residences', billed: '₹1.40 Cr', cost: '₹1.08 Cr', profit: '₹32.0 L', margin: '22.8%' },
  { project: 'Aurelia Villas Phase II', billed: '₹1.45 Cr', cost: '₹1.12 Cr', profit: '₹33.0 L', margin: '22.7%' },
  { project: 'Verdant Tech Park', billed: '₹92.0 L', cost: '₹77.5 L', profit: '₹14.5 L', margin: '15.8%' },
];

const LEDGER_TXNS = [
  { title: 'Arvind Developers (INV-9024)', meta: '04 Dec 2026 • Client Receipt', amount: '+₹24,50,000', positive: true },
  { title: 'JSW Steel Distributors', meta: '03 Dec 2026 • Material Expense', amount: '-₹8,40,000', positive: false },
  { title: 'Site Labour & Subcontractor Payroll', meta: '01 Dec 2026 • Operating Expense', amount: '-₹6,15,000', positive: false },
];

export function FinancePage() {
  return (
    <>
      <PreviewBanner note="Preview mode: accountant sign-off is required for chart of accounts, GST/TDS, and automatic journal posting rules (PRD §6.5)." />
      <PageHeader
        title="Finance & Accounting"
        subtitle="Double-entry ledger, receivables, payables, cash/bank balances, and project profitability"
        actions={
          <button type="button" className="bc-btn-primary">
            <Plus className="w-4 h-4" /> Record Journal
          </button>
        }
      />

      <section className="grid grid-cols-1 md:grid-cols-4 gap-lg">
        <KpiCard label="Cash & Bank Balance" value="₹1.92 Cr" sub="HDFC + ICICI Corporate A/Cs" tone="success" />
        <KpiCard label="Accounts Receivable" value="₹16.80 L" sub="Across 7 client invoices" tone="primary" />
        <KpiCard label="Accounts Payable" value="₹11.40 L" sub="Steel & cement vendors" tone="warning" />
        <KpiCard label="Net Project Margin" value="21.4%" sub="+1.8% vs Q3 target" tone="success" />
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-xl items-start">
        <section className="xl:col-span-7 bc-card overflow-hidden">
          <div className="p-lg border-b border-outline flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">
              Project-wise Profitability
            </h2>
            <span className="font-body text-label-sm text-on-surface-muted">FY 2026–27</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline bg-surface-elevated font-body text-label-sm uppercase text-on-surface-muted">
                  <th className="px-lg py-md">Project</th>
                  <th className="px-lg py-md text-right">Billed</th>
                  <th className="px-lg py-md text-right">Direct Cost</th>
                  <th className="px-lg py-md text-right">Gross Profit</th>
                  <th className="px-lg py-md text-right">Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline font-body text-body-sm">
                {PROFITABILITY.map((row) => (
                  <tr key={row.project}>
                    <td className="px-lg py-md text-on-surface font-semibold">{row.project}</td>
                    <td className="px-lg py-md text-right tabular-nums">{row.billed}</td>
                    <td className="px-lg py-md text-right text-on-surface-muted tabular-nums">
                      {row.cost}
                    </td>
                    <td className="px-lg py-md text-right text-on-success-container font-semibold tabular-nums">
                      {row.profit}
                    </td>
                    <td className="px-lg py-md text-right tabular-nums">{row.margin}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="xl:col-span-5 bc-card p-xl flex flex-col gap-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            Recent Ledger Transactions
          </h2>
          <div className="flex flex-col gap-sm font-body text-body-sm">
            {LEDGER_TXNS.map((txn) => (
              <div
                key={txn.title}
                className="p-md rounded bg-surface-elevated border border-outline flex items-center justify-between gap-sm"
              >
                <div>
                  <div className="text-on-surface font-semibold">{txn.title}</div>
                  <div className="text-on-surface-muted text-label-sm">{txn.meta}</div>
                </div>
                <span
                  className={`font-semibold tabular-nums ${
                    txn.positive ? 'text-on-success-container' : 'text-on-danger-container'
                  }`}
                >
                  {txn.amount}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
