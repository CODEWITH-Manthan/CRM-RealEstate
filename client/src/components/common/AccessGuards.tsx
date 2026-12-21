import { Lock, Eye } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import type { PermLevel } from '../../lib/constants';

export function RestrictedAccess({ moduleLabel }: { moduleLabel: string }) {
  const { activeRole, setActiveRoleId } = useAuth();
  return (
    <div className="p-2xl">
      <div className="max-w-lg mx-auto bc-card p-2xl text-center flex flex-col items-center gap-md">
        <span className="w-12 h-12 rounded-full bg-danger-container text-on-danger-container flex items-center justify-center">
          <Lock className="w-6 h-6" />
        </span>
        <h2 className="font-headline text-headline-md text-on-surface">Restricted Module Access</h2>
        <p className="font-body text-body-sm text-on-surface-muted">
          {activeRole.label} does not have access to <strong>{moduleLabel}</strong> under the BRD
          permission matrix.
        </p>
        <button
          type="button"
          onClick={() => setActiveRoleId('super_admin')}
          className="bc-btn-primary px-lg py-sm"
        >
          Switch to Super Admin
        </button>
      </div>
    </div>
  );
}

export function ScopeBanner({ perm }: { perm: PermLevel }) {
  const { activeRole } = useAuth();
  if (perm !== 'View' && perm !== 'Own') return null;

  return (
    <div className="px-lg py-sm rounded bg-warning-container border border-warning/40 flex flex-wrap items-center justify-between gap-md">
      <div className="flex items-center gap-sm text-on-warning-container font-body text-body-sm">
        <Eye className="w-4 h-4 shrink-0" />
        <span>
          {perm === 'View'
            ? `View-Only Mode (${activeRole.label}): Create, edit, and approval actions are disabled.`
            : `Own / Assigned Scope (${activeRole.label}): Showing records assigned to ${activeRole.name}.`}
        </span>
      </div>
      <span className="px-sm py-xs rounded-full bg-surface-card text-on-surface font-body text-label-sm">
        {perm === 'View' ? 'View Only' : 'Own Scope'}
      </span>
    </div>
  );
}
