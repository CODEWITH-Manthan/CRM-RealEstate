import { useState } from 'react';
import { AlertTriangle, Camera, CheckCircle2, ClipboardCheck, HardHat, Plus, X } from 'lucide-react';
import { KpiCard, PageHeader, PreviewBanner, StatusBadge } from '../../components/common/ui';
import { PREVIEW_DPRS, type PreviewDpr } from '../../lib/previewModulesData';
import type { BadgeTone } from '../../lib/constants';

function dprTone(status: PreviewDpr['status']): BadgeTone {
  if (status === 'Approved') return 'success';
  if (status === 'Issue Flagged') return 'danger';
  return 'warning';
}

export function DailyProgressPage() {
  const [dprs, setDprs] = useState<PreviewDpr[]>(PREVIEW_DPRS);
  const [selectedId, setSelectedId] = useState(PREVIEW_DPRS[0].id);
  const [siteFilter, setSiteFilter] = useState('All Sites');
  const [modalOpen, setModalOpen] = useState(false);
  const [newSummary, setNewSummary] = useState('');
  const [newLabour, setNewLabour] = useState('24');

  const filtered = dprs.filter((d) => siteFilter === 'All Sites' || d.projectCode === siteFilter);
  const active = filtered.find((d) => d.id === selectedId) ?? filtered[0] ?? dprs[0];
  const totalLabour = dprs.reduce((sum, d) => sum + d.labourTotal, 0);
  const issueCount = dprs.reduce((sum, d) => sum + d.issues.length, 0);
  const pendingCount = dprs.filter((d) => d.status === 'Pending Review').length;

  const handleSubmitDpr = () => {
    if (!newSummary.trim()) return;
    const created: PreviewDpr = {
      id: `DPR-2026-${119 + dprs.length}`,
      projectCode: 'PRJ-041',
      projectName: 'Skyline Crest Residences — Tower A & B',
      date: '21 Dec 2026',
      engineer: 'Site Engineer (Preview)',
      weather: 'Clear • 28°C',
      labourTotal: Math.max(1, Number(newLabour) || 1),
      status: 'Pending Review',
      summary: newSummary.trim(),
      workItems: [{ trade: 'Civil', description: newSummary.trim(), progress: 'Logged' }],
      labourBreakdown: [{ role: 'Site Crew', count: Math.max(1, Number(newLabour) || 1), shift: 'Day' }],
      materialsUsed: [],
      issues: [],
      photoCount: 0,
    };
    setDprs((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setNewSummary('');
    setModalOpen(false);
  };

  return (
    <>
      <PreviewBanner note="Preview mode: site photos must be uploaded to private object storage with signed short-lived URLs once backend storage is configured." />
      <PageHeader
        title="Daily Progress Reports"
        subtitle="Track site labour counts, work executed, material consumption, photos, and daily blockers"
        actions={
          <>
            <select value={siteFilter} onChange={(e) => setSiteFilter(e.target.value)} className="bc-input">
              <option value="All Sites">All Sites</option>
              <option value="PRJ-041">PRJ-041 • Skyline Crest</option>
              <option value="PRJ-044">PRJ-044 • Verdant Tech Park</option>
              <option value="PRJ-047">PRJ-047 • Aurelia Villas</option>
            </select>
            <button type="button" onClick={() => setModalOpen(true)} className="bc-btn-primary">
              <Plus className="w-4 h-4" /> Submit DPR
            </button>
          </>
        }
      />

      <section className="grid grid-cols-1 md:grid-cols-4 gap-lg">
        <KpiCard label="DPRs Logged" value={String(dprs.length)} tone="primary" icon={<ClipboardCheck className="w-4 h-4" />} />
        <KpiCard label="Total Labour On Site" value={String(totalLabour)} tone="success" icon={<HardHat className="w-4 h-4" />} />
        <KpiCard label="Pending PM Review" value={String(pendingCount)} tone="warning" icon={<CheckCircle2 className="w-4 h-4" />} />
        <KpiCard label="Open Site Issues" value={String(issueCount)} tone="danger" icon={<AlertTriangle className="w-4 h-4" />} />
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-xl items-start">
        <section className="xl:col-span-4 bc-card overflow-hidden">
          <div className="p-lg border-b border-outline flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">Recent Logs</h2>
            <span className="font-body text-label-sm text-on-surface-muted">{filtered.length} logs</span>
          </div>
          <div className="divide-y divide-outline">
            {filtered.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedId(d.id)}
                className={`w-full text-left p-lg flex flex-col gap-xs transition-colors ${
                  d.id === active.id ? 'bg-primary-container/35 border-l-2 border-primary' : 'hover:bg-surface-elevated'
                }`}
              >
                <div className="flex items-center justify-between gap-sm">
                  <span className="font-mono text-mono-sm text-primary">{d.id}</span>
                  <StatusBadge label={d.status} tone={dprTone(d.status)} />
                </div>
                <div className="font-title text-title-md text-on-surface">{d.projectName}</div>
                <div className="font-body text-[12px] text-on-surface-muted tabular-nums">
                  {d.date} • {d.labourTotal} Workers • {d.engineer}
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="xl:col-span-8 bc-card p-xl flex flex-col gap-xl">
          <div className="flex flex-wrap items-start justify-between gap-md border-b border-outline pb-lg">
            <div>
              <div className="flex items-center gap-sm">
                <span className="font-mono text-mono-sm text-primary">{active.id}</span>
                <span className="font-mono text-mono-sm text-on-surface-muted">{active.projectCode}</span>
                <StatusBadge label={active.status} tone={dprTone(active.status)} />
              </div>
              <h2 className="font-headline text-headline-md text-on-surface mt-xs">{active.projectName}</h2>
              <p className="font-body text-body-sm text-on-surface-muted">
                Logged by {active.engineer} on {active.date} • {active.weather}
              </p>
            </div>
            <div className="flex items-center gap-sm">
              <span className="inline-flex items-center gap-xs px-md py-xs rounded bg-surface-elevated border border-outline font-body text-label-sm">
                <Camera className="w-4 h-4 text-primary" /> {active.photoCount} Site Photos
              </span>
            </div>
          </div>

          <p className="font-body text-body-md text-on-surface">{active.summary}</p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-xl">
            <div className="flex flex-col gap-sm">
              <h3 className="font-title text-title-md text-on-surface">Work Done by Trade</h3>
              <div className="flex flex-col gap-sm">
                {active.workItems.map((w) => (
                  <div key={w.description} className="p-md rounded bg-surface-elevated border border-outline flex items-center justify-between gap-sm">
                    <div>
                      <div className="font-body text-label-sm text-primary">{w.trade}</div>
                      <div className="font-body text-body-sm text-on-surface">{w.description}</div>
                    </div>
                    <span className="font-mono text-mono-sm font-semibold tabular-nums shrink-0">{w.progress}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-sm">
              <h3 className="font-title text-title-md text-on-surface">Labour Strength ({active.labourTotal})</h3>
              <div className="border border-outline rounded overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-elevated border-b border-outline font-body text-label-sm uppercase text-on-surface-muted">
                      <th className="px-md py-sm">Trade / Role</th>
                      <th className="px-md py-sm">Shift</th>
                      <th className="px-md py-sm text-right">Count</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline font-body text-body-sm">
                    {active.labourBreakdown.map((l) => (
                      <tr key={l.role}>
                        <td className="px-md py-sm text-on-surface">{l.role}</td>
                        <td className="px-md py-sm text-on-surface-muted">{l.shift}</td>
                        <td className="px-md py-sm text-right font-semibold tabular-nums">{l.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-xl">
            <div className="p-lg rounded bg-surface-elevated border border-outline flex flex-col gap-sm">
              <h3 className="font-title text-title-md text-on-surface">Materials Consumed</h3>
              {active.materialsUsed.length === 0 ? (
                <p className="font-body text-body-sm text-on-surface-muted">No material consumption recorded.</p>
              ) : (
                active.materialsUsed.map((m) => (
                  <div key={m.item} className="flex justify-between font-body text-body-sm">
                    <span className="text-on-surface">{m.item}</span>
                    <span className="font-mono text-mono-sm tabular-nums text-on-surface-muted">{m.qty}</span>
                  </div>
                ))
              )}
            </div>

            <div className="p-lg rounded bg-surface-elevated border border-outline flex flex-col gap-sm">
              <h3 className="font-title text-title-md text-on-surface">Issues &amp; Blockers</h3>
              {active.issues.length === 0 ? (
                <p className="font-body text-body-sm text-on-success-container">No issues reported today.</p>
              ) : (
                active.issues.map((issue) => (
                  <div key={issue} className="p-sm rounded bg-danger-container/40 border border-danger/30 text-on-danger-container font-body text-body-sm">
                    {issue}
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-lg">
          <div className="w-full max-w-md bc-card p-xl flex flex-col gap-md shadow-2xl">
            <div className="flex items-center justify-between border-b border-outline pb-sm">
              <h3 className="font-headline text-headline-md text-on-surface">Submit Daily Progress Report</h3>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Close">
                <X className="w-4 h-4 text-on-surface-muted" />
              </button>
            </div>
            <label className="flex flex-col gap-xs">
              <span className="font-body text-label-lg">Total Labour Count</span>
              <input type="number" min={1} value={newLabour} onChange={(e) => setNewLabour(e.target.value)} className="bc-input" />
            </label>
            <label className="flex flex-col gap-xs">
              <span className="font-body text-label-lg">Work Completed Summary</span>
              <textarea value={newSummary} onChange={(e) => setNewSummary(e.target.value)} rows={3} placeholder="Summarize slab casting, masonry, MEP, or blockers..." className="bc-input" />
            </label>
            <div className="flex justify-end gap-sm pt-sm border-t border-outline">
              <button type="button" onClick={() => setModalOpen(false)} className="bc-btn-secondary">Cancel</button>
              <button type="button" onClick={handleSubmitDpr} className="bc-btn-primary">Submit DPR</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
