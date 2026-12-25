import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Field, FormActions, FormError, Modal } from '../../components/common/forms';
import { errorText } from '../../lib/api';
import { crmApi, LEAD_SOURCES, rupeesToPaise, SOURCE_LABELS, type LeadSource } from '../../lib/crm';

export function CreateLeadModal({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    propertyType: '',
    plotSize: '',
    budget: '',
    source: 'website' as LeadSource,
    notes: '',
    whatsappOptIn: false,
  });
  const [error, setError] = useState<string | null>(null);
  const set = (key: keyof typeof form) => (value: string | boolean) => setForm((f) => ({ ...f, [key]: value }));

  const create = useMutation({
    mutationFn: (body: Record<string, unknown>) => crmApi.createLead(body),
    onSuccess: (lead) => {
      void queryClient.invalidateQueries({ queryKey: ['leads'] });
      onClose();
      onCreated(lead.id);
    },
    onError: (err) => setError(errorText(err)),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.name.trim() || form.phone.replace(/\D/g, '').length < 10) {
      setError('Enter a name and a phone number with at least 10 digits.');
      return;
    }
    const budgetPaise = rupeesToPaise(form.budget);
    if (Number.isNaN(budgetPaise)) {
      setError('Budget must be a rupee amount, for example 4500000.');
      return;
    }
    const optional = (value: string) => (value.trim() ? value.trim() : undefined);
    create.mutate({
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: optional(form.email),
      city: optional(form.city),
      propertyType: optional(form.propertyType),
      plotSize: optional(form.plotSize),
      budgetPaise,
      source: form.source,
      notes: optional(form.notes),
      consent: { whatsappOptIn: form.whatsappOptIn, source: 'crm_form' },
    });
  };

  return (
    <Modal title="Add lead" onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-md">
        <FormError message={error} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
          <Field label="Name" required>
            <input className="bc-input" value={form.name} onChange={(e) => set('name')(e.target.value)} maxLength={120} />
          </Field>
          <Field label="Phone" required>
            <input className="bc-input" value={form.phone} onChange={(e) => set('phone')(e.target.value)} inputMode="tel" placeholder="+91 98765 43210" />
          </Field>
          <Field label="Email">
            <input className="bc-input" type="email" value={form.email} onChange={(e) => set('email')(e.target.value)} />
          </Field>
          <Field label="Source" required>
            <select className="bc-input" value={form.source} onChange={(e) => set('source')(e.target.value)}>
              {LEAD_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {SOURCE_LABELS[s]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="City">
            <input className="bc-input" value={form.city} onChange={(e) => set('city')(e.target.value)} />
          </Field>
          <Field label="Property type">
            <input className="bc-input" value={form.propertyType} onChange={(e) => set('propertyType')(e.target.value)} placeholder="Villa, bungalow, row house…" />
          </Field>
          <Field label="Plot size">
            <input className="bc-input" value={form.plotSize} onChange={(e) => set('plotSize')(e.target.value)} placeholder="2400 sq ft" />
          </Field>
          <Field label="Budget (₹)">
            <input className="bc-input" value={form.budget} onChange={(e) => set('budget')(e.target.value)} inputMode="decimal" placeholder="4500000" />
          </Field>
        </div>
        <Field label="Notes">
          <textarea className="bc-input min-h-20" value={form.notes} onChange={(e) => set('notes')(e.target.value)} maxLength={4000} />
        </Field>
        <label className="flex items-center gap-sm font-body text-body-sm text-on-surface">
          <input type="checkbox" checked={form.whatsappOptIn} onChange={(e) => set('whatsappOptIn')(e.target.checked)} />
          Customer agreed to receive WhatsApp messages
        </label>
        <FormActions onCancel={onClose} busy={create.isPending} submitLabel="Create lead" />
      </form>
    </Modal>
  );
}
