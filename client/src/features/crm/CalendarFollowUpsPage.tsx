import { useState } from 'react';
import { CalendarDays, CheckCircle2, Clock, List, MapPin, Plus, X } from 'lucide-react';
import { KpiCard, PageHeader, PreviewBanner, StatusBadge } from '../../components/common/ui';
import { PREVIEW_FOLLOW_UPS, type PreviewFollowUp } from '../../lib/previewModulesData';
import type { BadgeTone } from '../../lib/constants';

const DAYS: Array<PreviewFollowUp['daySlot']> = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function followUpTone(status: PreviewFollowUp['status']): BadgeTone {
  if (status === 'Overdue') return 'danger';
  if (status === 'Due Today') return 'warning';
  if (status === 'Completed') return 'success';
  return 'primary';
}

export function CalendarFollowUpsPage() {
  const [items, setItems] = useState<PreviewFollowUp[]>(PREVIEW_FOLLOW_UPS);
  const [view, setView] = useState<'list' | 'week'>('list');
  const [typeFilter, setTypeFilter] = useState('All Types');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [newLead, setNewLead] = useState('');
  const [newType, setNewType] = useState<PreviewFollowUp['type']>('Follow-up Call');
  const [newDay, setNewDay] = useState<PreviewFollowUp['daySlot']>('Fri');
  const [newNote, setNewNote] = useState('');

  const filtered = items.filter((item) => {
    const matchType = typeFilter === 'All Types' || item.type === typeFilter;
    const matchStatus = statusFilter === 'All Statuses' || item.status === statusFilter;
    const matchQ =
      item.leadName.toLowerCase().includes(query.toLowerCase()) ||
      item.leadId.toLowerCase().includes(query.toLowerCase()) ||
      item.owner.toLowerCase().includes(query.toLowerCase());
    return matchType && matchStatus && matchQ;
  });

  const dueTodayCount = items.filter((i) => i.status === 'Due Today').length;
  const overdueCount = items.filter((i) => i.status === 'Overdue').length;
  const siteVisitCount = items.filter((i) => i.type === 'Site Visit' && i.status !== 'Completed').length;
  const completedCount = items.filter((i) => i.status === 'Completed').length;

  const toggleComplete = (id: string) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, status: i.status === 'Completed' ? 'Scheduled' : 'Completed' } : i,
      ),
    );
  };

  const handleAdd = () => {
    if (!newLead.trim()) return;
    setItems((prev) => [
      {
        id: `FU-${310 + prev.length}`,
        leadId: 'LD-NEW',
        leadName: newLead.trim(),
        type: newType,
        dueDate: '25 Dec 2026',
        dueTime: '11:30 AM',
        daySlot: newDay,
        owner: 'Current User',
        status: 'Scheduled',
        note: newNote.trim() || 'Scheduled from Calendar & Follow-ups preview.',
      },
      ...prev,
    ]);
    setNewLead('');
    setNewNote('');
    setModalOpen(false);
  };

  return (
    <>
      <PreviewBanner note="Preview mode: follow-ups and site visits are stored locally for UI review. Connect /api/v1/follow-ups for live executive queues & reminders." />
      <PageHeader
        title="Calendar & Follow-ups"
        subtitle="Manage site visits, executive daily follow-up queues, WhatsApp reminders, and quotation expiry alerts"
        actions={
          <>
            <div className="flex items-center bg-surface-card border border-outline rounded p-xs gap-xs">
              <button
                type="button"
                onClick={() => setView('list')}
                className={`px-md py-xs rounded font-body text-label-sm inline-flex items-center gap-xs ${
                  view === 'list'
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                <List className="w-4 h-4" /> Queue
              </button>
              <button
                type="button"
                onClick={() => setView('week')}
                className={`px-md py-xs rounded font-body text-label-sm inline-flex items-center gap-xs ${
                  view === 'week'
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                <CalendarDays className="w-4 h-4" /> Week View
              </button>
            </div>
            <button type="button" onClick={() => setModalOpen(true)} className="bc-btn-primary">
              <Plus className="w-4 h-4" /> Schedule Follow-up
            </button>
          </>
        }
      />

      <section className="grid grid-cols-1 md:grid-cols-4 gap-lg">
        <KpiCard label="Due Today" value={String(dueTodayCount)} tone="warning" icon={<Clock className="w-4 h-4" />} />
        <KpiCard label="Overdue Alerts" value={String(overdueCount)} tone="danger" icon={<Clock className="w-4 h-4" />} />
        <KpiCard label="Upcoming Site Visits" value={String(siteVisitCount)} tone="primary" icon={<MapPin className="w-4 h-4" />} />
        <KpiCard label="Completed This Week" value={String(completedCount)} tone="success" icon={<CheckCircle2 className="w-4 h-4" />} />
      </section>

      <div className="bc-card p-md flex flex-wrap items-center gap-md">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search lead, ID, or owner..."
          className="bc-input w-64"
        />
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="bc-input">
          <option>All Types</option>
          <option>Follow-up Call</option>
          <option>Site Visit</option>
          <option>WhatsApp Template</option>
          <option>Quotation Expiry</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bc-input">
          <option>All Statuses</option>
          <option>Overdue</option>
          <option>Due Today</option>
          <option>Scheduled</option>
          <option>Completed</option>
        </select>
      </div>

      {view === 'list' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-xl items-start">
          <section className="xl:col-span-8 bc-card overflow-hidden">
            <div className="p-lg border-b border-outline flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">Follow-up Queue</h2>
              <span className="font-body text-label-sm text-on-surface-muted">{filtered.length} activities</span>
            </div>
            <div className="divide-y divide-outline">
              {filtered.map((item) => (
                <div key={item.id} className="p-lg flex flex-wrap items-start justify-between gap-md hover:bg-surface-elevated transition-colors">
                  <div className="flex items-start gap-md min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={item.status === 'Completed'}
                      onChange={() => toggleComplete(item.id)}
                      aria-label={`Mark ${item.leadName} completed`}
                      className="mt-1 rounded border-outline-strong text-primary focus:ring-primary"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-sm">
                        <span className="font-mono text-mono-sm text-primary">{item.leadId}</span>
                        <span className={`font-title text-title-md ${item.status === 'Completed' ? 'line-through text-on-surface-muted' : 'text-on-surface'}`}>
                          {item.leadName}
                        </span>
                        <StatusBadge label={item.type} tone="neutral" />
                      </div>
                      <p className="font-body text-body-sm text-on-surface-muted mt-xs">{item.note}</p>
                      <div className="font-body text-[12px] text-on-surface-muted mt-xs tabular-nums">
                        {item.dueDate} at {item.dueTime} • Owner: {item.owner}
                      </div>
                    </div>
                  </div>
                  <StatusBadge label={item.status} tone={followUpTone(item.status)} />
                </div>
              ))}
            </div>
          </section>

          <aside className="xl:col-span-4 bc-card p-xl flex flex-col gap-md">
            <h2 className="font-headline text-headline-md text-on-surface">Upcoming Site Visits</h2>
            <div className="flex flex-col gap-sm">
              {items
                .filter((i) => i.type === 'Site Visit')
                .map((visit) => (
                  <div key={visit.id} className="p-md rounded bg-surface-elevated border border-outline flex flex-col gap-xs">
                    <div className="flex items-center justify-between gap-sm">
                      <span className="font-body text-label-lg text-on-surface">{visit.leadName}</span>
                      <StatusBadge label={visit.status} tone={followUpTone(visit.status)} />
                    </div>
                    <div className="font-body text-[12px] text-on-surface-muted tabular-nums">
                      {visit.dueDate} • {visit.dueTime}
                    </div>
                    <p className="font-body text-body-sm text-on-surface-muted">{visit.note}</p>
                  </div>
                ))}
            </div>
          </aside>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-md">
          {DAYS.map((day) => {
            const dayItems = filtered.filter((i) => i.daySlot === day);
            return (
              <div key={day} className="bc-card p-md flex flex-col gap-sm min-h-[260px]">
                <div className="flex items-center justify-between border-b border-outline pb-sm">
                  <span className="font-title text-title-md text-on-surface">{day}</span>
                  <span className="font-mono text-mono-sm text-on-surface-muted">{dayItems.length}</span>
                </div>
                {dayItems.length === 0 ? (
                  <p className="font-body text-[12px] text-on-surface-muted py-lg text-center">No events</p>
                ) : (
                  dayItems.map((i) => (
                    <div key={i.id} className="p-sm rounded bg-surface-elevated border border-outline flex flex-col gap-xs">
                      <div className="flex items-center justify-between gap-xs">
                        <span className="font-mono text-[11px] text-primary tabular-nums">{i.dueTime}</span>
                        <StatusBadge label={i.status} tone={followUpTone(i.status)} />
                      </div>
                      <div className="font-body text-label-sm text-on-surface">{i.leadName}</div>
                      <div className="font-body text-[11px] text-on-surface-muted">{i.type}</div>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </section>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-lg">
          <div className="w-full max-w-md bc-card p-xl flex flex-col gap-md shadow-2xl">
            <div className="flex items-center justify-between border-b border-outline pb-sm">
              <h3 className="font-headline text-headline-md text-on-surface">Schedule Follow-up</h3>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Close">
                <X className="w-4 h-4 text-on-surface-muted" />
              </button>
            </div>
            <label className="flex flex-col gap-xs">
              <span className="font-body text-label-lg">Lead / Customer Name</span>
              <input value={newLead} onChange={(e) => setNewLead(e.target.value)} placeholder="e.g. Rajeshwari Infra" className="bc-input" />
            </label>
            <div className="grid grid-cols-2 gap-md">
              <label className="flex flex-col gap-xs">
                <span className="font-body text-label-lg">Activity Type</span>
                <select value={newType} onChange={(e) => setNewType(e.target.value as PreviewFollowUp['type'])} className="bc-input">
                  <option>Follow-up Call</option>
                  <option>Site Visit</option>
                  <option>WhatsApp Template</option>
                  <option>Quotation Expiry</option>
                </select>
              </label>
              <label className="flex flex-col gap-xs">
                <span className="font-body text-label-lg">Day</span>
                <select value={newDay} onChange={(e) => setNewDay(e.target.value as PreviewFollowUp['daySlot'])} className="bc-input">
                  {DAYS.map((d) => <option key={d}>{d}</option>)}
                </select>
              </label>
            </div>
            <label className="flex flex-col gap-xs">
              <span className="font-body text-label-lg">Notes</span>
              <textarea value={newNote} onChange={(e) => setNewNote(e.target.value)} rows={2} placeholder="Call objective or site address..." className="bc-input" />
            </label>
            <div className="flex justify-end gap-sm pt-sm border-t border-outline">
              <button type="button" onClick={() => setModalOpen(false)} className="bc-btn-secondary">Cancel</button>
              <button type="button" onClick={handleAdd} className="bc-btn-primary">Save</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
