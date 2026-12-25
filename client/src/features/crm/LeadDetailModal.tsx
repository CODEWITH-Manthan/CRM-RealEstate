import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext';
import { Field, FormError, Modal } from '../../components/common/forms';
import { StatusBadge } from '../../components/common/ui';
import { errorText } from '../../lib/api';
import {
  crmApi,
  FOLLOW_UP_LABELS,
  formatDateTime,
  localInputToIso,
  MANUAL_STAGES,
  SOURCE_LABELS,
  STAGE_LABELS,
  STATE_CODES,
  stageTone,
  type FollowUpType,
  type LeadDetail,
  type LeadStage,
} from '../../lib/crm';
import { formatINRFromPaise } from '../../lib/format';

type Panel = 'none' | 'stage' | 'activity' | 'follow_up' | 'assign' | 'convert';

export function LeadDetailModal({ leadId, onClose }: { leadId: string; onClose: () => void }) {
  const { canEdit, canApprove } = useAuth();
  const queryClient = useQueryClient();
  const [panel, setPanel] = useState<Panel>('none');
  const [notice, setNotice] = useState<string | null>(null);
  const lead = useQuery({ queryKey: ['lead', leadId], queryFn: () => crmApi.getLead(leadId) });

  /** After any change: refresh this lead, the lists and the calendar. */
  const changed = (message: string) => {
    void queryClient.invalidateQueries({ queryKey: ['lead', leadId] });
    void queryClient.invalidateQueries({ queryKey: ['leads'] });
    void queryClient.invalidateQueries({ queryKey: ['follow-ups'] });
    void queryClient.invalidateQueries({ queryKey: ['customers'] });
    setPanel('none');
    setNotice(message);
  };

  const data = lead.data;
  const editable = canEdit('leads');

  return (
    <Modal title={data ? `${data.leadCode} · ${data.name}` : 'Lead'} onClose={onClose} wide>
      {lead.isLoading && <p className="font-body text-body-sm text-on-surface-muted">Loading…</p>}
      {lead.isError && <FormError message={errorText(lead.error)} />}
      {data && (
        <div className="flex flex-col gap-lg">
          {notice && (
            <div className="rounded bg-success-container px-md py-sm text-body-sm text-on-success-container">{notice}</div>
          )}

          <div className="flex flex-wrap items-center gap-sm">
            <StatusBadge label={STAGE_LABELS[data.stage]} tone={stageTone(data.stage)} />
            {data.customerId && <StatusBadge label="Converted to customer" tone="success" />}
            {data.consent.whatsappOptIn && <StatusBadge label="WhatsApp opt-in" tone="neutral" />}
          </div>

          <dl className="grid grid-cols-2 md:grid-cols-3 gap-md font-body text-body-sm">
            <Info label="Phone" value={data.phone} />
            <Info label="Email" value={data.email} />
            <Info label="City" value={data.city} />
            <Info label="Source" value={SOURCE_LABELS[data.source]} />
            <Info label="Owner" value={data.owner?.name} />
            <Info label="Budget" value={data.budgetPaise ? formatINRFromPaise(data.budgetPaise) : undefined} />
            <Info label="Property" value={[data.propertyType, data.plotSize].filter(Boolean).join(' · ')} />
            <Info label="Next follow-up" value={formatDateTime(data.nextFollowUpAt)} />
            <Info label="Last contacted" value={formatDateTime(data.lastContactedAt)} />
            {data.lostReason && <Info label="Lost reason" value={data.lostReason} />}
          </dl>
          {data.notes && <p className="font-body text-body-sm text-on-surface whitespace-pre-line">{data.notes}</p>}

          {editable && (
            <div className="flex flex-wrap gap-sm">
              <ActionButton active={panel === 'stage'} onClick={() => setPanel('stage')}>Change stage</ActionButton>
              <ActionButton active={panel === 'activity'} onClick={() => setPanel('activity')}>Log call / note</ActionButton>
              <ActionButton active={panel === 'follow_up'} onClick={() => setPanel('follow_up')}>Schedule follow-up</ActionButton>
              {canApprove('leads') && (
                <ActionButton active={panel === 'assign'} onClick={() => setPanel('assign')}>Assign</ActionButton>
              )}
              {!data.customerId && canEdit('customers') && (
                <ActionButton active={panel === 'convert'} onClick={() => setPanel('convert')}>Convert to customer</ActionButton>
              )}
              {data.customerId && (
                <Link to="/customers" className="bc-btn-secondary">
                  Open customers
                </Link>
              )}
            </div>
          )}

          {panel === 'stage' && <StageForm lead={data} onDone={changed} onCancel={() => setPanel('none')} />}
          {panel === 'activity' && <ActivityForm lead={data} onDone={changed} onCancel={() => setPanel('none')} />}
          {panel === 'follow_up' && <FollowUpForm lead={data} onDone={changed} onCancel={() => setPanel('none')} />}
          {panel === 'assign' && <AssignForm lead={data} onDone={changed} onCancel={() => setPanel('none')} />}
          {panel === 'convert' && <ConvertForm lead={data} onDone={changed} onCancel={() => setPanel('none')} />}

          <section className="flex flex-col gap-sm">
            <h3 className="font-title text-title-md text-on-surface">Activity</h3>
            {data.recentActivities.length === 0 ? (
              <p className="font-body text-body-sm text-on-surface-muted">No activity yet.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-outline border border-outline rounded">
                {data.recentActivities.map((a) => (
                  <li key={a.id} className="px-md py-sm font-body text-body-sm flex flex-col gap-xs">
                    <div className="flex flex-wrap justify-between gap-sm">
                      <span className="font-semibold text-on-surface">{a.title}</span>
                      <span className="text-on-surface-muted">{formatDateTime(a.createdAt)}</span>
                    </div>
                    {a.description && <span className="text-on-surface whitespace-pre-line">{a.description}</span>}
                    <span className="text-[12px] text-on-surface-muted">
                      {a.createdBy?.name ?? 'System'}
                      {a.dueAt && ` · due ${formatDateTime(a.dueAt)}`}
                      {a.completedAt && ` · done ${formatDateTime(a.completedAt)}`}
                      {a.outcome && ` · ${a.outcome}`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </Modal>
  );
}

function Info({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-col">
      <dt className="text-label-sm uppercase text-on-surface-muted">{label}</dt>
      <dd className="text-on-surface">{value || '—'}</dd>
    </div>
  );
}

function ActionButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={active ? 'bc-btn-primary' : 'bc-btn-secondary'} aria-pressed={active}>
      {children}
    </button>
  );
}

interface FormProps {
  lead: LeadDetail;
  onDone: (message: string) => void;
  onCancel: () => void;
}

/** Shared frame for the inline action forms. */
function InlineForm({ onSubmit, busy, error, submitLabel, onCancel, children }: {
  onSubmit: () => void;
  busy: boolean;
  error: string | null;
  submitLabel: string;
  onCancel: () => void;
  children: ReactNode;
}) {
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };
  return (
    <form onSubmit={submit} className="bc-card p-md flex flex-col gap-md bg-surface-elevated">
      <FormError message={error} />
      {children}
      <div className="flex justify-end gap-sm">
        <button type="button" onClick={onCancel} className="bc-btn-secondary">Cancel</button>
        <button type="submit" disabled={busy} className="bc-btn-primary">{busy ? 'Saving…' : submitLabel}</button>
      </div>
    </form>
  );
}

function StageForm({ lead, onDone, onCancel }: FormProps) {
  const [stage, setStage] = useState<LeadStage>(lead.stage === 'booked' ? 'negotiation' : lead.stage);
  const [lostReason, setLostReason] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const m = useMutation({
    mutationFn: () =>
      crmApi.changeStage(lead.id, {
        stage,
        lostReason: stage === 'lost' ? lostReason.trim() : undefined,
        note: note.trim() || undefined,
      }),
    onSuccess: () => onDone(`Stage changed to ${STAGE_LABELS[stage]}.`),
    onError: (err) => setError(errorText(err)),
  });
  return (
    <InlineForm
      busy={m.isPending}
      error={error}
      submitLabel="Update stage"
      onCancel={onCancel}
      onSubmit={() => {
        if (stage === 'lost' && !lostReason.trim()) return setError('Enter why the lead was lost.');
        setError(null);
        m.mutate();
      }}
    >
      <Field label="New stage" hint="“Booked” is set automatically when a quotation is accepted.">
        <select className="bc-input" value={stage} onChange={(e) => setStage(e.target.value as LeadStage)}>
          {MANUAL_STAGES.map((s) => (
            <option key={s} value={s}>{STAGE_LABELS[s]}</option>
          ))}
        </select>
      </Field>
      {stage === 'lost' && (
        <Field label="Lost reason" required>
          <input className="bc-input" value={lostReason} onChange={(e) => setLostReason(e.target.value)} maxLength={500} />
        </Field>
      )}
      <Field label="Note">
        <input className="bc-input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} />
      </Field>
    </InlineForm>
  );
}

function ActivityForm({ lead, onDone, onCancel }: FormProps) {
  const [type, setType] = useState('call');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const m = useMutation({
    mutationFn: () => crmApi.addActivity(lead.id, { type, title: title.trim(), description: description.trim() || undefined }),
    onSuccess: () => onDone('Activity logged.'),
    onError: (err) => setError(errorText(err)),
  });
  return (
    <InlineForm
      busy={m.isPending}
      error={error}
      submitLabel="Log activity"
      onCancel={onCancel}
      onSubmit={() => (title.trim() ? (setError(null), m.mutate()) : setError('Enter a short summary.'))}
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
        <Field label="Type">
          <select className="bc-input" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="call">Call</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="email">Email</option>
            <option value="note">Note</option>
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Summary" required>
            <input className="bc-input w-full" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} placeholder="Discussed budget and timeline" />
          </Field>
        </div>
      </div>
      <Field label="Details">
        <textarea className="bc-input min-h-16" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={4000} />
      </Field>
    </InlineForm>
  );
}

function defaultDueInput(): string {
  const d = new Date(Date.now() + 24 * 3600 * 1000);
  d.setMinutes(0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00`;
}

function FollowUpForm({ lead, onDone, onCancel }: FormProps) {
  const [type, setType] = useState<FollowUpType>('follow_up_call');
  const [dueAt, setDueAt] = useState(defaultDueInput);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const m = useMutation({
    mutationFn: () => crmApi.scheduleFollowUp(lead.id, { type, dueAt: localInputToIso(dueAt), note: note.trim() || undefined }),
    onSuccess: () => onDone(`${FOLLOW_UP_LABELS[type]} scheduled. It now shows in the calendar.`),
    onError: (err) => setError(errorText(err)),
  });
  return (
    <InlineForm
      busy={m.isPending}
      error={error}
      submitLabel="Schedule"
      onCancel={onCancel}
      onSubmit={() => (dueAt ? (setError(null), m.mutate()) : setError('Pick a date and time.'))}
    >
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
    </InlineForm>
  );
}

function AssignForm({ lead, onDone, onCancel }: FormProps) {
  const users = useQuery({ queryKey: ['lead-assignees'], queryFn: crmApi.assignees });
  const [ownerId, setOwnerId] = useState(lead.owner?.id ?? '');
  const [error, setError] = useState<string | null>(null);
  const m = useMutation({
    mutationFn: () => crmApi.assignLead(lead.id, ownerId),
    onSuccess: (updated) => onDone(`Assigned to ${updated.owner?.name ?? 'the selected user'}.`),
    onError: (err) => setError(errorText(err)),
  });
  return (
    <InlineForm
      busy={m.isPending}
      error={error ?? (users.isError ? errorText(users.error) : null)}
      submitLabel="Assign"
      onCancel={onCancel}
      onSubmit={() => (ownerId ? (setError(null), m.mutate()) : setError('Choose a user.'))}
    >
      <Field label="Assign to" hint="Only active users in your department who work on leads are listed.">
        <select className="bc-input" value={ownerId} onChange={(e) => setOwnerId(e.target.value)} disabled={users.isLoading}>
          <option value="">{users.isLoading ? 'Loading…' : 'Choose a user'}</option>
          {users.data?.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
              {u.designation ? ` — ${u.designation}` : ''}
            </option>
          ))}
        </select>
      </Field>
    </InlineForm>
  );
}

function ConvertForm({ lead, onDone, onCancel }: FormProps) {
  const [stateCode, setStateCode] = useState('27');
  const [gstin, setGstin] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [siteAddress, setSiteAddress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const m = useMutation({
    mutationFn: () =>
      crmApi.convertLead(lead.id, {
        stateCode,
        gstin: gstin.trim() || undefined,
        billingAddress: billingAddress.trim() || undefined,
        siteAddress: siteAddress.trim() || undefined,
      }),
    onSuccess: (res) => onDone(`Customer ${res.customer.customerCode} created from this lead.`),
    onError: (err) => setError(errorText(err)),
  });
  return (
    <InlineForm
      busy={m.isPending}
      error={error}
      submitLabel="Convert"
      onCancel={onCancel}
      onSubmit={() => {
        const g = gstin.trim().toUpperCase();
        if (g && g.slice(0, 2) !== stateCode) return setError('The GSTIN must start with the selected state code.');
        setError(null);
        m.mutate();
      }}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
        <Field label="State (for GST)" required>
          <select className="bc-input" value={stateCode} onChange={(e) => setStateCode(e.target.value)}>
            {STATE_CODES.map((s) => (
              <option key={s.code} value={s.code}>{s.code} · {s.name}</option>
            ))}
          </select>
        </Field>
        <Field label="GSTIN" hint="Optional, 15 characters">
          <input className="bc-input uppercase" value={gstin} onChange={(e) => setGstin(e.target.value)} maxLength={15} />
        </Field>
        <Field label="Billing address">
          <input className="bc-input" value={billingAddress} onChange={(e) => setBillingAddress(e.target.value)} maxLength={500} />
        </Field>
        <Field label="Site address">
          <input className="bc-input" value={siteAddress} onChange={(e) => setSiteAddress(e.target.value)} maxLength={500} />
        </Field>
      </div>
    </InlineForm>
  );
}
