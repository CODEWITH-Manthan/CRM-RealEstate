import { Plus } from 'lucide-react';
import { KpiCard, PageHeader, PreviewBanner, StatusBadge } from '../../components/common/ui';

const MILESTONES = [
  { name: '1. Excavation & Foundation', meta: 'Completed 14 Aug 2026 • Cost: ₹28.4L', status: 'Completed', tone: 'success' as const },
  { name: '2. RCC Superstructure (Slab 1–6)', meta: 'Completed 05 Dec 2026 • Cost: ₹48.0L', status: 'Completed', tone: 'success' as const },
  { name: '3. Brickwork, MEP & Plastering', meta: 'In Progress (62%) • Est. 22 Jan 2027', status: 'In Progress', tone: 'warning' as const },
  { name: '4. Flooring, Facade & Handover', meta: 'Scheduled Feb–Mar 2027', status: 'Upcoming', tone: 'neutral' as const },
];

export function ProjectsPage() {
  return (
    <>
      <PreviewBanner />
      <PageHeader
        title="Projects & Budgets"
        subtitle="Track active construction sites, budgets vs actual costs, milestones, and site teams"
        actions={
          <button type="button" className="bc-btn-primary">
            <Plus className="w-4 h-4" /> New Project
          </button>
        }
      />

      <section className="grid grid-cols-1 md:grid-cols-4 gap-lg">
        <KpiCard label="Active Sites" value="18" tone="primary" />
        <KpiCard label="Total Budget Allocated" value="₹28.4 Cr" tone="primary" />
        <KpiCard label="Actual Cost Spent" value="₹19.1 Cr" tone="primary" />
        <KpiCard label="Open Material Requests" value="11" tone="warning" />
      </section>

      <section className="bc-card p-xl flex flex-col gap-xl">
        <div className="flex flex-wrap items-start justify-between gap-md border-b border-outline pb-lg">
          <div>
            <div className="flex items-center gap-sm">
              <span className="font-mono text-mono-sm text-primary">PRJ-041</span>
              <StatusBadge label="On Track" tone="success" />
            </div>
            <h2 className="font-headline text-headline-lg text-on-surface mt-xs">
              Skyline Crest Residences — Tower A &amp; B
            </h2>
            <p className="font-body text-body-sm text-on-surface-muted">
              Client: Arvind Developers • Site PM: Karthik Nair • Target Handover: 30 Mar 2027
            </p>
          </div>
          <div className="flex items-center gap-lg">
            <div className="text-right">
              <div className="font-body text-body-sm text-on-surface-muted">Completion</div>
              <div className="font-headline text-headline-md text-on-success-container tabular-nums">
                74%
              </div>
            </div>
            <div className="text-right">
              <div className="font-body text-body-sm text-on-surface-muted">Budget vs Actual</div>
              <div className="font-headline text-headline-md text-on-surface tabular-nums">
                ₹95.2L / ₹1.40Cr
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl">
          <div className="lg:col-span-7 flex flex-col gap-md">
            <h3 className="font-headline text-headline-md text-on-surface">Construction Milestones</h3>
            <div className="flex flex-col gap-sm">
              {MILESTONES.map((m) => (
                <div
                  key={m.name}
                  className={`p-md rounded border flex items-center justify-between gap-sm ${
                    m.status === 'In Progress'
                      ? 'bg-primary-container/30 border-primary'
                      : 'bg-surface-elevated border-outline'
                  }`}
                >
                  <div>
                    <div className="font-title text-title-md text-on-surface">{m.name}</div>
                    <div className="font-body text-body-sm text-on-surface-muted">{m.meta}</div>
                  </div>
                  <StatusBadge label={m.status} tone={m.tone} />
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-lg">
            <div className="p-lg rounded bg-surface-elevated border border-outline flex flex-col gap-md">
              <h3 className="font-title text-title-md text-on-surface">Assigned Site Team</h3>
              <div className="flex flex-col gap-sm font-body text-body-sm">
                <div className="flex justify-between">
                  <span className="text-on-surface font-medium">Karthik Nair</span>
                  <span className="text-on-surface-muted">Project Manager</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface font-medium">Deepak Verma</span>
                  <span className="text-on-surface-muted">Site Civil Engineer</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface font-medium">Sanjay Kulkarni</span>
                  <span className="text-on-surface-muted">MEP Supervisor</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
