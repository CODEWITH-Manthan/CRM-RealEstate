import type { ReactNode } from 'react';
import { statusBadgeClasses, type BadgeTone } from '../../lib/constants';

export function StatusBadge({ label, tone = 'neutral' }: { label: string; tone?: BadgeTone }) {
  return (
    <span
      className={`inline-flex items-center px-sm py-xs rounded-full font-body text-label-sm whitespace-nowrap ${statusBadgeClasses(tone)}`}
    >
      {label}
    </span>
  );
}

export function KpiCard({
  label,
  value,
  sub,
  tone = 'primary',
  icon,
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: BadgeTone;
  icon?: ReactNode;
}) {
  return (
    <article className="bc-card p-xl flex flex-col justify-between gap-md">
      <div className="flex items-center justify-between gap-sm">
        <span className="font-body text-body-sm font-semibold text-on-surface-muted">{label}</span>
        {icon && (
          <span
            className={`w-8 h-8 rounded flex items-center justify-center shrink-0 ${statusBadgeClasses(tone)}`}
          >
            {icon}
          </span>
        )}
      </div>
      <div className="font-headline text-display-md text-on-surface tabular-nums">{value}</div>
      {sub && (
        <div className="pt-sm border-t border-outline font-body text-label-sm text-on-surface-muted">
          {sub}
        </div>
      )}
    </article>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-lg">
      <div>
        <h1 className="font-headline text-headline-lg text-on-surface">{title}</h1>
        <p className="font-body text-body-sm text-on-surface-muted mt-xs">{subtitle}</p>
      </div>
      {actions && <div className="flex items-center gap-sm">{actions}</div>}
    </div>
  );
}

/**
 * Shown on modules whose backend is not built yet. The page shows sample data only: nothing on it is
 * saved, and its figures are not real business records.
 */
export function PreviewBanner(_props: { note?: string }) {
  return (
    <div
      role="note"
      className="px-md py-sm rounded border border-warning/50 bg-warning-container text-on-warning-container font-body text-body-sm flex items-center gap-sm"
    >
      <span className="w-2 h-2 rounded-full bg-warning shrink-0" />
      <span>
        <strong>Preview — sample data.</strong> This module is not connected to the backend yet, so the figures are
        examples and buttons here do not save anything. Live modules: Leads, Calendar, Customers, Roles &amp; Permissions.
      </span>
    </div>
  );
}
