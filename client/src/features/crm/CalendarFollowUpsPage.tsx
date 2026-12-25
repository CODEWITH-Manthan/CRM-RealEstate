import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Clock, List, MapPin, Plus } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { useAuth } from '../../app/AuthContext';
import { Field, FormActions, FormError, LiveBanner, Modal, Pagination, TableState } from '../../components/common/forms';
import { KpiCard, PageHeader, StatusBadge } from '../../components/common/ui';
import { errorText } from '../../lib/api';
import {
  crmApi,
  FOLLOW_UP_LABELS,
  FOLLOW_UP_STATUS_LABELS,
  followUpTone,
  formatDateTime,
  localInputToIso,
  type FollowUp,
  type FollowUpStatus,
  type FollowUpType,
} from '../../lib/crm';
import { LeadDetailModal } from './LeadDetailModal';

const DAY_MS = 24 * 3600 * 1000;

/** Monday 00:00 (local time) of the week containing `date`. */
function startOfWeek(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

const dayLabel = (d: Date) => new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: '2-digit', month: 'short' }).format(d);
const timeLabel = (iso: string) =>
  new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date(iso));

export function CalendarFollowUpsPage() {
  const { canEdit } = useAuth();
  const [view, setView] = useState<'list' | 'week'>('list');
  const [status, setStatus] = useState<'' | FollowUpStatus>('');
  const [page, setPage] = useState(1);
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [scheduling, setScheduling] = useState(false);
  const [completing, setCompleting] = useState<FollowUp | null>(null);
  const [openLeadId, setOpenLeadId] = useState<string | null>(null);

  // KPI counts: one small request per status, reading only the total.
  const KPI_STATUSES: FollowUpStatus[] = ['due_today', 'overdue', 'scheduled', 'completed'];
  const counts = useQueries({
    queries: KPI_STATUSES.map((s) => ({
      queryKey: ['follow-ups', 'count', s],
      queryFn: () => crmApi.listFollowUps({ status: s, limit: 1 }),
    })),
  });
  const total = (s: FollowUpStatus) => {
    const q = counts[KPI_STATUSES.indexOf(s)]!;
    return q.isLoading ? '…' : q.isError ? '—' : String(q.data?.meta.total ?? 0);
  };

  const queue = useQuery({
    queryKey: ['follow-ups', 'queue', status, page],
    queryFn: () => crmApi.listFollowUps({ status: status || undefined, page, limit: 20 }),
    enabled: view === 'list',
  });

  const weekEnd = new Date(weekStart.getTime() + 7 * DAY_MS);
  const week = useQuery({
    queryKey: ['follow-ups', 'week', weekStart.toISOString()],
    queryFn: () => crmApi.listFollowUps({ from: weekStart.toISOString(), to: weekEnd.toISOString(), limit: 100 }),
    enabled: view === 'week',
  });
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => new Date(weekStart.getTime() + i * DAY_MS)), [weekStart]);

  const editable = canEdit('leads');

  return (
    <>
      <LiveBanner text="Live data: follow-ups and site visits from the BuildCore API. Times are shown in IST." />
      <PageHeader
        title="Calendar & Follow-ups"
        subtitle="Site visits, follow-up calls and WhatsApp reminders for your leads"
        actions={
          <>
            <div className="flex items-center bg-surface-card border border-outline rounded p-xs gap-xs">
              {(['list', 'week'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setView(v)}
                  aria-pressed={view === v}
                  className={`px-md py-xs rounded font-body text-label-sm inline-flex items-center gap-xs ${
                    view === v ? 'bg-primary-container text-on-primary-container' : 'text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  {v === 'list' ? <List className="w-4 h-4" /> : <CalendarDays className="w-4 h-4" />}
                  {v === 'list' ? 'Queue' : 'Week view'}
                </button>
              ))}
            </div>
            {editable && (
              <button type="button" onClick={() => setScheduling(true)} className="bc-btn-primary">
                <Plus className="w-4 h-4" /> Schedule follow-up
              </button>
            )}
          </>
        }
      />

      <section className="grid grid-cols-1 md:grid-cols-4 gap-lg">
        <KpiCard label="Due today" value={total('due_today')} tone="warning" icon={<Clock className="w-4 h-4" />} />
        <KpiCard label="Overdue" value={total('overdue')} tone="danger" icon={<Clock className="w-4 h-4" />} />
        <KpiCard label="Upcoming" value={total('scheduled')} tone="primary" icon={<MapPin className="w-4 h-4" />} />
        <KpiCard label="Completed" value={total('completed')} tone="success" icon={<CheckCircle2 className="w-4 h-4" />} />
      </section>

      {view === 'list' ? (
        <>
          <div className="bc-card p-md flex flex-wrap items-center gap-md">
            <select
              className="bc-input"
              value={status}
              aria-label="Filter by status"
              onChange={(e) => {
                setStatus(e.target.value as '' | FollowUpStatus);
                setPage(1);
              }}
            >
              <option value="">All statuses</option>
              {(Object.keys(FOLLOW_UP_STATUS_LABELS) as FollowUpStatus[]).map((s) => (
                <option key={s} value={s}>{FOLLOW_UP_STATUS_LABELS[s]}</option>
              ))}
            </select>
          </div>
          <section className="bc-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-elevated border-b border-outline font-body text-label-sm uppercase text-on-surface-muted">
                    <th className="px-lg py-md">Due</th>
                    <th className="px-lg py-md">Lead</th>
                    <th className="px-lg py-md">Type</th>
                    <th className="px-lg py-md">Owner</th>
                    <th className="px-lg py-md">Note</th>
                    <th className="px-lg py-md">Status</th>
                    <th className="px-lg py-md" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline font-body text-body-sm">
                  <TableState
                    colSpan={7}
                    loading={queue.isLoading}
                    error={queue.isError ? errorText(queue.error) : null}
                    empty={(queue.data?.items.length ?? 0) === 0}
                    emptyText="No follow-ups here. Schedule one from a lead."
                    onRetry={() => void queue.refetch()}
                  />
                  {queue.data?.items.map((f) => (
                    <tr key={f.id} className="hover:bg-surface-elevated">
                      <td className="px-lg py-md tabular-nums">{formatDateTime(f.dueAt)}</td>
                      <td className="px-lg py-md">
                        <button type="button" className="text-left" onClick={() => setOpenLeadId(f.leadId)}>
                          <span className="font-mono text-mono-sm text-primary">{f.leadCode}</span>{' '}
                          <span className="font-semibold text-on-surface">{f.leadName}</span>
                        </button>
                      </td>
                      <td className="px-lg py-md">{FOLLOW_UP_LABELS[f.type]}</td>
                      <td className="px-lg py-md">{f.owner?.name ?? '—'}</td>
                      <td className="px-lg py-md text-on-surface-muted max-w-xs truncate">{f.note ?? '—'}</td>
                      <td className="px-lg py-md">
                        <StatusBadge label={FOLLOW_UP_STATUS_LABELS[f.status]} tone={followUpTone(f.status)} />
                      </td>
                      <td className="px-lg py-md text-right">
                        {editable && f.status !== 'completed' && (
                          <button type="button" className="bc-btn-secondary" onClick={() => setCompleting(f)}>
                            Mark done
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination meta={queue.data?.meta} onPage={setPage} />
          </section>
        </>
      ) : (
        <section className="bc-card p-md flex flex-col gap-md">
          <div className="flex items-center justify-between">
            <button type="button" className="bc-btn-secondary" onClick={() => setWeekStart(new Date(weekStart.getTime() - 7 * DAY_MS))}>
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            <span className="font-title text-title-md text-on-surface">
              {dayLabel(days[0]!)} – {dayLabel(days[6]!)}
            </span>
            <button type="button" className="bc-btn-secondary" onClick={() => setWeekStart(new Date(weekStart.getTime() + 7 * DAY_MS))}>
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          {week.isError && <FormError message={errorText(week.error)} />}
          <div className="grid grid-cols-1 md:grid-cols-7 gap-sm">
            {days.map((day) => {
              const next = new Date(day.getTime() + DAY_MS);
              const items = (week.data?.items ?? []).filter((f) => {
                const due = new Date(f.dueAt);
                return due >= day && due < next;
              });
              return (
                <div key={day.toISOString()} className="rounded border border-outline p-sm flex flex-col gap-xs min-h-32">
                  <div className="font-body text-label-sm uppercase text-on-surface-muted">{dayLabel(day)}</div>
                  {week.isLoading ? (
                    <span className="text-body-sm text-on-surface-muted">…</span>
                  ) : (
                    items.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setOpenLeadId(f.leadId)}
                        className="text-left rounded bg-surface-elevated border border-outline p-xs flex flex-col hover:border-primary"
                      >
                        <span className="font-mono text-[11px] text-primary">{timeLabel(f.dueAt)} · {f.leadCode}</span>
                        <span className="font-body text-label-sm text-on-surface truncate">{f.leadName}</span>
                        <span className="font-body text-[11px] text-on-surface-muted">{FOLLOW_UP_LABELS[f.type]}</span>
                        <StatusBadge label={FOLLOW_UP_STATUS_LABELS[f.status]} tone={followUpTone(f.status)} />
                      </button>
                    ))
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {scheduling && <ScheduleModal onClose={() => setScheduling(false)} />}
      {completing && <CompleteModal followUp={completing} onClose={() => setCompleting(null)} />}
      {openLeadId && <LeadDetailModal leadId={openLeadId} onClose={() => setOpenLeadId(null)} />}
    </>
  );
}

function ScheduleModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [leadId, setLeadId] = useState('');
  const [type, setType] = useState<FollowUpType>('follow_up_call');
  const [dueAt, setDueAt] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const leads = useQuery({ queryKey: ['leads', 'picker', search], queryFn: () => crmApi.listLeads({ search, limit: 20 }) });

  const m = useMutation({
    mutationFn: () => crmApi.scheduleFollowUp(leadId, { type, dueAt: localInputToIso(dueAt), note: note.trim() || undefined }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['follow-ups'] });
      void queryClient.invalidateQueries({ queryKey: ['leads'] });
      onClose();
    },
    onError: (err) => setError(errorText(err)),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!leadId || !dueAt) return setError('Choose a lead and a date and time.');
    setError(null);
    m.mutate();
  };

  return (
    <Modal title="Schedule follow-up" onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-md">
        <FormError message={error} />
        <Field label="Find lead">
          <input className="bc-input" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, phone or code" />
        </Field>
        <Field label="Lead" required>
          <select className="bc-input" value={leadId} onChange={(e) => setLeadId(e.target.value)}>
            <option value="">{leads.isLoading ? 'Loading…' : 'Choose a lead'}</option>
            {leads.data?.items.map((l) => (
              <option key={l.id} value={l.id}>{l.leadCode} · {l.name}</option>
            ))}
          </select>
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
          <Field label="Type">
            <select className="bc-input" value={type} onChange={(e) => setType(e.target.value as FollowUpType)}>
              {(Object.keys(FOLLOW_UP_LABELS) as FollowUpType[]).map((t) => (
                <option key={t} value={t}>{FOLLOW_UP_LABELS[t]}</option>
              ))}
            </select>
          </Field>
          <Field label="Due" required>
            <input className="bc-input" type="datetime-local" value={dueAt} onChange={(e) => setDueAt(e.target.value)} />
          </Field>
        </div>
        <Field label="Note">
          <input className="bc-input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} />
        </Field>
        <FormActions onCancel={onClose} busy={m.isPending} submitLabel="Schedule" />
      </form>
    </Modal>
  );
}

function CompleteModal({ followUp, onClose }: { followUp: FollowUp; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [outcome, setOutcome] = useState('');
  const [error, setError] = useState<string | null>(null);
  const m = useMutation({
    mutationFn: () => crmApi.completeFollowUp(followUp.id, outcome.trim() || undefined),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['follow-ups'] });
      void queryClient.invalidateQueries({ queryKey: ['leads'] });
      void queryClient.invalidateQueries({ queryKey: ['lead', followUp.leadId] });
      onClose();
    },
    onError: (err) => setError(errorText(err)),
  });
  return (
    <Modal title={`Complete: ${FOLLOW_UP_LABELS[followUp.type]} · ${followUp.leadName}`} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          m.mutate();
        }}
        className="flex flex-col gap-md"
      >
        <FormError message={error} />
        <Field label="Outcome">
          <input className="bc-input" value={outcome} onChange={(e) => setOutcome(e.target.value)} maxLength={500} placeholder="Client confirmed site visit on Saturday" />
        </Field>
        <FormActions onCancel={onClose} busy={m.isPending} submitLabel="Mark done" />
      </form>
    </Modal>
  );
}
