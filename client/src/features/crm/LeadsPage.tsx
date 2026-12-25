import { useQuery } from '@tanstack/react-query';
import { Columns3, Plus, Table2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../../app/AuthContext';
import { LiveBanner, Pagination, TableState } from '../../components/common/forms';
import { PageHeader, StatusBadge } from '../../components/common/ui';
import { errorText } from '../../lib/api';
import {
  crmApi,
  formatDateTime,
  LEAD_SOURCES,
  LEAD_STAGES,
  SOURCE_LABELS,
  STAGE_LABELS,
  stageTone,
  type LeadListItem,
} from '../../lib/crm';
import { formatINRFromPaise } from '../../lib/format';
import { CreateLeadModal } from './CreateLeadModal';
import { LeadDetailModal } from './LeadDetailModal';

const PIPELINE_STAGES = LEAD_STAGES.filter((s) => s !== 'lost');

/** Debounce typing so search does not call the API on every key. */
function useDebounced(value: string, ms = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

export function LeadsPage() {
  const { canEdit } = useAuth();
  const [view, setView] = useState<'table' | 'pipeline'>('table');
  const [search, setSearch] = useState('');
  const [source, setSource] = useState('');
  const [stage, setStage] = useState('');
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [openLeadId, setOpenLeadId] = useState<string | null>(null);
  const debouncedSearch = useDebounced(search);

  useEffect(() => setPage(1), [debouncedSearch, source, stage, view]);

  // The pipeline shows up to 100 leads at once; the table pages through 20 at a time.
  const filters = {
    search: debouncedSearch,
    source,
    stage: view === 'table' ? stage : '',
    page: view === 'table' ? page : 1,
    limit: view === 'table' ? 20 : 100,
  };
  const leads = useQuery({ queryKey: ['leads', filters], queryFn: () => crmApi.listLeads(filters) });
  const items = leads.data?.items ?? [];

  return (
    <>
      <LiveBanner text="Live data: leads are loaded from the BuildCore API, limited to what your role can see." />
      <PageHeader
        title="Leads Management"
        subtitle="Track inbound enquiries, assign sales executives, and manage site visits"
        actions={
          <>
            <div className="flex items-center bg-surface-card border border-outline rounded p-xs gap-xs">
              {(['table', 'pipeline'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setView(v)}
                  aria-pressed={view === v}
                  className={`px-md py-xs rounded font-body text-label-sm inline-flex items-center gap-xs ${
                    view === v ? 'bg-primary-container text-on-primary-container' : 'text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  {v === 'table' ? <Table2 className="w-4 h-4" /> : <Columns3 className="w-4 h-4" />}
                  {v === 'table' ? 'Table' : 'Pipeline'}
                </button>
              ))}
            </div>
            {canEdit('leads') && (
              <button type="button" className="bc-btn-primary" onClick={() => setCreating(true)}>
                <Plus className="w-4 h-4" /> Add Lead
              </button>
            )}
          </>
        }
      />

      <div className="bc-card p-md flex flex-wrap items-center gap-md">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, phone or lead code…"
          aria-label="Search leads"
          className="bc-input w-72"
        />
        <select value={source} onChange={(e) => setSource(e.target.value)} className="bc-input" aria-label="Filter by source">
          <option value="">All sources</option>
          {LEAD_SOURCES.map((s) => (
            <option key={s} value={s}>
              {SOURCE_LABELS[s]}
            </option>
          ))}
        </select>
        {view === 'table' && (
          <select value={stage} onChange={(e) => setStage(e.target.value)} className="bc-input" aria-label="Filter by stage">
            <option value="">All stages</option>
            {LEAD_STAGES.map((s) => (
              <option key={s} value={s}>
                {STAGE_LABELS[s]}
              </option>
            ))}
          </select>
        )}
      </div>

      {view === 'table' ? (
        <section className="bc-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-elevated border-b border-outline font-body text-label-sm uppercase text-on-surface-muted">
                  <th className="px-lg py-md">Code</th>
                  <th className="px-lg py-md">Name</th>
                  <th className="px-lg py-md">Phone</th>
                  <th className="px-lg py-md">Requirement</th>
                  <th className="px-lg py-md">Budget</th>
                  <th className="px-lg py-md">Source</th>
                  <th className="px-lg py-md">Owner</th>
                  <th className="px-lg py-md">Next follow-up</th>
                  <th className="px-lg py-md">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline font-body text-body-sm">
                <TableState
                  colSpan={9}
                  loading={leads.isLoading}
                  error={leads.isError ? errorText(leads.error) : null}
                  empty={items.length === 0}
                  emptyText="No leads match these filters."
                  onRetry={() => void leads.refetch()}
                />
                {items.map((lead) => (
                  <tr
                    key={lead.id}
                    className="hover:bg-surface-elevated cursor-pointer"
                    tabIndex={0}
                    onClick={() => setOpenLeadId(lead.id)}
                    onKeyDown={(e) => e.key === 'Enter' && setOpenLeadId(lead.id)}
                  >
                    <td className="px-lg py-md font-mono text-mono-sm text-primary">{lead.leadCode}</td>
                    <td className="px-lg py-md font-semibold text-on-surface">{lead.name}</td>
                    <td className="px-lg py-md text-on-surface-muted tabular-nums">{lead.phone}</td>
                    <td className="px-lg py-md text-on-surface">{requirementOf(lead)}</td>
                    <td className="px-lg py-md font-semibold tabular-nums">
                      {lead.budgetPaise ? formatINRFromPaise(lead.budgetPaise) : '—'}
                    </td>
                    <td className="px-lg py-md text-on-surface-muted">{SOURCE_LABELS[lead.source]}</td>
                    <td className="px-lg py-md text-on-surface">{lead.owner?.name ?? '—'}</td>
                    <td className="px-lg py-md text-on-surface-muted">{formatDateTime(lead.nextFollowUpAt)}</td>
                    <td className="px-lg py-md">
                      <StatusBadge label={STAGE_LABELS[lead.stage]} tone={stageTone(lead.stage)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={leads.data?.meta} onPage={setPage} />
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-7 gap-md">
          {PIPELINE_STAGES.map((s) => {
            const cards = items.filter((l) => l.stage === s);
            return (
              <div key={s} className="bc-card p-md flex flex-col gap-md min-w-0">
                <div className="flex items-center justify-between border-b border-outline pb-sm">
                  <span className="font-title text-label-lg text-on-surface">{STAGE_LABELS[s]}</span>
                  <span className="font-mono text-mono-sm text-on-surface-muted">{cards.length}</span>
                </div>
                {leads.isLoading ? (
                  <p className="font-body text-body-sm text-on-surface-muted py-lg text-center">Loading…</p>
                ) : cards.length === 0 ? (
                  <p className="font-body text-body-sm text-on-surface-muted py-lg text-center">No leads</p>
                ) : (
                  cards.map((lead) => (
                    <button
                      key={lead.id}
                      type="button"
                      onClick={() => setOpenLeadId(lead.id)}
                      className="text-left p-md rounded bg-surface-elevated border border-outline flex flex-col gap-xs hover:border-primary"
                    >
                      <span className="font-mono text-[11px] text-primary">{lead.leadCode}</span>
                      <span className="font-body text-label-lg text-on-surface">{lead.name}</span>
                      <span className="font-body text-[12px] text-on-surface-muted">{requirementOf(lead)}</span>
                      <span className="font-body text-label-sm text-on-surface tabular-nums pt-xs">
                        {lead.budgetPaise ? formatINRFromPaise(lead.budgetPaise) : '—'}
                      </span>
                    </button>
                  ))
                )}
              </div>
            );
          })}
        </div>
      )}

      {creating && <CreateLeadModal onClose={() => setCreating(false)} onCreated={(id) => setOpenLeadId(id)} />}
      {openLeadId && <LeadDetailModal leadId={openLeadId} onClose={() => setOpenLeadId(null)} />}
    </>
  );
}

function requirementOf(lead: LeadListItem): string {
  return [lead.propertyType, lead.plotSize, lead.city].filter(Boolean).join(' · ') || '—';
}
