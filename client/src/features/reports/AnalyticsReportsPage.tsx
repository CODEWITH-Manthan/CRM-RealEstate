import { PageHeader, PreviewBanner } from '../../components/common/ui';

const EXECS = [
  { name: 'Rohan Kapoor', label: '₹1.85 Cr (31% conv.)', width: '88%', barClass: 'bg-primary' },
  { name: 'Neha Sharma', label: '₹1.42 Cr (26% conv.)', width: '72%', barClass: 'bg-primary' },
  { name: 'Ananya Iyer', label: '₹1.08 Cr (22% conv.)', width: '58%', barClass: 'bg-success' },
];

const SOURCES = [
  { name: 'Referrals & Partners', rate: '34.2%', tone: 'text-on-success-container' },
  { name: 'Website Inbound', rate: '24.8%', tone: 'text-on-primary-container' },
  { name: 'Google Search Ads', rate: '18.4%', tone: 'text-on-surface' },
  { name: 'Walk-in / Events', rate: '15.1%', tone: 'text-on-warning-container' },
];

const REPORTS = [
  { title: 'Monthly Revenue & GST Report', meta: 'PDF / CSV • Ready for accountant review' },
  { title: 'Outstanding Receivables Aging', meta: 'XLSX • 0–30, 31–60, 61–90, 90+ days' },
  { title: 'Project Cost Variance Analysis', meta: 'PDF • Budget vs posted actuals' },
];

export function AnalyticsReportsPage() {
  return (
    <>
      <PreviewBanner />
      <PageHeader
        title="Analytics & Reports"
        subtitle="Executive performance, lead source conversion rates, and exportable compliance reports"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-xl">
        <section className="bc-card p-xl flex flex-col gap-lg">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">
              Sales Executive Performance
            </h2>
            <span className="font-body text-label-sm text-on-surface-muted">Q4 Closed Value</span>
          </div>
          <div className="flex flex-col gap-md font-body text-body-sm">
            {EXECS.map((exec) => (
              <div key={exec.name}>
                <div className="flex justify-between mb-xs">
                  <span className="text-on-surface font-semibold">{exec.name}</span>
                  <span className="text-on-success-container tabular-nums">{exec.label}</span>
                </div>
                <div className="h-2.5 rounded-full bg-surface-elevated overflow-hidden">
                  <div className={`h-full rounded-full ${exec.barClass}`} style={{ width: exec.width }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bc-card p-xl flex flex-col gap-lg">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">
              Lead Conversion by Source
            </h2>
            <span className="font-body text-label-sm text-on-surface-muted">1,284 Leads</span>
          </div>
          <div className="grid grid-cols-2 gap-md font-body text-body-sm">
            {SOURCES.map((s) => (
              <div key={s.name} className="p-md rounded bg-surface-elevated border border-outline">
                <div className="text-on-surface-muted">{s.name}</div>
                <div className={`font-headline text-headline-md tabular-nums mt-xs ${s.tone}`}>
                  {s.rate}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="bc-card p-xl flex flex-col gap-md">
        <h2 className="font-headline text-headline-md text-on-surface">
          Scheduled &amp; Exportable Reports
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg font-body text-body-sm">
          {REPORTS.map((r) => (
            <div
              key={r.title}
              className="p-md rounded bg-surface-elevated border border-outline flex items-center justify-between gap-sm"
            >
              <div>
                <div className="text-on-surface font-semibold">{r.title}</div>
                <div className="text-on-surface-muted text-label-sm mt-xs">{r.meta}</div>
              </div>
              <button type="button" className="text-accent font-semibold hover:underline shrink-0">
                Export
              </button>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
