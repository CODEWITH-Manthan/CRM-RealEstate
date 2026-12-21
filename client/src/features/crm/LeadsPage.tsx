import { useState } from 'react';
import { Columns3, Plus, Table2 } from 'lucide-react';
import { PageHeader, PreviewBanner, StatusBadge } from '../../components/common/ui';
import { PREVIEW_LEADS } from '../../lib/previewData';

const KANBAN_STAGES = ['New', 'Site Visit', 'Quotation Sent', 'Negotiation', 'Booked'];

export function LeadsPage() {
  const [view, setView] = useState<'table' | 'pipeline'>('table');
  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState('All Sources');

  const filtered = PREVIEW_LEADS.filter((lead) => {
    const matchesQ =
      lead.customer.toLowerCase().includes(query.toLowerCase()) ||
      lead.id.toLowerCase().includes(query.toLowerCase());
    const matchesSource = sourceFilter === 'All Sources' || lead.source === sourceFilter;
    return matchesQ && matchesSource;
  });

  return (
    <>
      <PreviewBanner />
      <PageHeader
        title="Leads Management"
        subtitle="Track inbound enquiries, assign sales executives, and manage site visits"
        actions={
          <>
            <div className="flex items-center bg-surface-card border border-outline rounded p-xs gap-xs">
              <button
                type="button"
                onClick={() => setView('table')}
                className={`px-md py-xs rounded font-body text-label-sm inline-flex items-center gap-xs ${
                  view === 'table'
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                <Table2 className="w-4 h-4" /> Table
              </button>
              <button
                type="button"
                onClick={() => setView('pipeline')}
                className={`px-md py-xs rounded font-body text-label-sm inline-flex items-center gap-xs ${
                  view === 'pipeline'
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                <Columns3 className="w-4 h-4" /> Pipeline
              </button>
            </div>
            <button type="button" className="bc-btn-primary">
              <Plus className="w-4 h-4" /> Add Lead
            </button>
          </>
        }
      />

      <div className="bc-card p-md flex flex-wrap items-center gap-md">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by customer or ID..."
          className="bc-input w-64"
        />
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="bc-input"
        >
          <option>All Sources</option>
          <option>Website</option>
          <option>Referral</option>
          <option>Google Ads</option>
          <option>Partner</option>
          <option>Walk-in</option>
        </select>
      </div>

      {view === 'table' ? (
        <section className="bc-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-elevated border-b border-outline font-body text-label-sm uppercase text-on-surface-muted">
                  <th className="px-lg py-md">ID</th>
                  <th className="px-lg py-md">Customer</th>
                  <th className="px-lg py-md">Phone</th>
                  <th className="px-lg py-md">Requirement</th>
                  <th className="px-lg py-md">Est. Value</th>
                  <th className="px-lg py-md">Source</th>
                  <th className="px-lg py-md">Owner</th>
                  <th className="px-lg py-md">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline font-body text-body-sm">
                {filtered.map((lead) => (
                  <tr key={lead.id} className="hover:bg-surface-elevated">
                    <td className="px-lg py-md font-mono text-mono-sm text-primary">{lead.id}</td>
                    <td className="px-lg py-md font-semibold text-on-surface">{lead.customer}</td>
                    <td className="px-lg py-md text-on-surface-muted tabular-nums">{lead.phone}</td>
                    <td className="px-lg py-md text-on-surface">{lead.requirement}</td>
                    <td className="px-lg py-md font-semibold tabular-nums">{lead.value}</td>
                    <td className="px-lg py-md text-on-surface-muted">{lead.source}</td>
                    <td className="px-lg py-md text-on-surface">{lead.owner}</td>
                    <td className="px-lg py-md">
                      <StatusBadge
                        label={lead.stage}
                        tone={
                          lead.stage === 'Booked'
                            ? 'success'
                            : lead.stage === 'Negotiation'
                              ? 'warning'
                              : 'primary'
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-lg">
          {KANBAN_STAGES.map((stage) => {
            const cards = filtered.filter((l) => l.stage === stage);
            return (
              <div key={stage} className="bc-card p-md flex flex-col gap-md">
                <div className="flex items-center justify-between border-b border-outline pb-sm">
                  <span className="font-title text-title-md text-on-surface">{stage}</span>
                  <span className="font-mono text-mono-sm text-on-surface-muted">
                    {cards.length}
                  </span>
                </div>
                {cards.length === 0 ? (
                  <p className="font-body text-body-sm text-on-surface-muted py-lg text-center">
                    No leads
                  </p>
                ) : (
                  cards.map((lead) => (
                    <div
                      key={lead.id}
                      className="p-md rounded bg-surface-elevated border border-outline flex flex-col gap-xs"
                    >
                      <div className="font-mono text-[11px] text-primary">{lead.id}</div>
                      <div className="font-body text-label-lg text-on-surface">{lead.customer}</div>
                      <div className="font-body text-[12px] text-on-surface-muted">
                        {lead.requirement}
                      </div>
                      <div className="font-body text-label-sm text-on-surface tabular-nums pt-xs">
                        {lead.value}
                      </div>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
