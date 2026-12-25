import { X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import type { PageMeta } from '../../lib/api';

export function Modal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-md overflow-y-auto"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`bc-card w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} my-2xl p-xl flex flex-col gap-lg shadow-2xl`}
      >
        <div className="flex items-center justify-between gap-md">
          <h2 className="font-headline text-headline-md text-on-surface">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-xs rounded text-on-surface-muted hover:text-on-surface hover:bg-surface-elevated"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, required, children, hint }: { label: string; required?: boolean; children: ReactNode; hint?: string }) {
  return (
    <label className="flex flex-col gap-xs">
      <span className="font-body text-label-lg text-on-surface">
        {label}
        {required && <span className="text-danger"> *</span>}
      </span>
      {children}
      {hint && <span className="font-body text-[12px] text-on-surface-muted">{hint}</span>}
    </label>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div role="alert" className="rounded bg-danger-container border border-danger/30 px-md py-sm text-body-sm text-on-danger-container">
      {message}
    </div>
  );
}

export function FormActions({ onCancel, busy, submitLabel }: { onCancel: () => void; busy: boolean; submitLabel: string }) {
  return (
    <div className="flex justify-end gap-sm pt-sm">
      <button type="button" onClick={onCancel} className="bc-btn-secondary">
        Cancel
      </button>
      <button type="submit" disabled={busy} className="bc-btn-primary">
        {busy ? 'Saving…' : submitLabel}
      </button>
    </div>
  );
}

/** Loading / error / empty states for a data table body. */
export function TableState({
  colSpan,
  loading,
  error,
  empty,
  emptyText,
  onRetry,
}: {
  colSpan: number;
  loading: boolean;
  error: string | null;
  empty: boolean;
  emptyText: string;
  onRetry?: () => void;
}) {
  if (!loading && !error && !empty) return null;
  return (
    <tr>
      <td colSpan={colSpan} className="px-lg py-2xl text-center font-body text-body-sm text-on-surface-muted">
        {loading ? (
          'Loading…'
        ) : error ? (
          <span className="text-danger">
            {error}{' '}
            {onRetry && (
              <button type="button" onClick={onRetry} className="underline font-semibold">
                Retry
              </button>
            )}
          </span>
        ) : (
          emptyText
        )}
      </td>
    </tr>
  );
}

export function Pagination({ meta, onPage }: { meta?: PageMeta; onPage: (page: number) => void }) {
  if (!meta || meta.totalPages <= 1) {
    return meta ? (
      <div className="px-lg py-sm border-t border-outline font-body text-label-sm text-on-surface-muted">
        {meta.total} record{meta.total === 1 ? '' : 's'}
      </div>
    ) : null;
  }
  return (
    <div className="px-lg py-sm border-t border-outline flex items-center justify-between font-body text-label-sm text-on-surface-muted">
      <span>
        Page {meta.page} of {meta.totalPages} · {meta.total} records
      </span>
      <div className="flex gap-sm">
        <button type="button" className="bc-btn-secondary" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>
          Previous
        </button>
        <button
          type="button"
          className="bc-btn-secondary"
          disabled={meta.page >= meta.totalPages}
          onClick={() => onPage(meta.page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export function LiveBanner({ text }: { text: string }) {
  return (
    <div className="px-md py-xs rounded border border-success/40 bg-success-container text-on-success-container font-body text-label-sm flex items-center gap-sm">
      <span className="w-2 h-2 rounded-full bg-success shrink-0" />
      <span>{text}</span>
    </div>
  );
}
