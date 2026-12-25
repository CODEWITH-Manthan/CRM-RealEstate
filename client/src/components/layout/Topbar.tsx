import { useState } from 'react';
import { Bell, LogOut, Moon, Search, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext';
import { useTheme } from '../../app/ThemeContext';
import { statusBadgeClasses, type BadgeTone } from '../../lib/constants';

export function Topbar({
  section,
  pageTitle,
  moduleCode,
}: {
  section: string;
  pageTitle: string;
  moduleCode?: string;
}) {
  const { theme, toggleTheme } = useTheme();
  const { activeRole, getPermission, signOut } = useAuth();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);

  const perm = moduleCode ? getPermission(moduleCode) : null;
  const permTone: BadgeTone =
    perm === 'Full' || perm === 'Approve'
      ? 'success'
      : perm === 'Edit' || perm === 'Own'
        ? 'warning'
        : perm === 'View'
          ? 'neutral'
          : 'danger';

  return (
    <header className="h-16 px-2xl border-b border-outline bg-surface-card/95 backdrop-blur-md flex items-center justify-between gap-lg sticky top-0 z-20">
      <div className="flex items-center gap-sm font-body text-body-sm min-w-0">
        <span className="text-on-surface-muted hidden sm:inline">{section}</span>
        <span className="text-on-surface-muted hidden sm:inline">/</span>
        <span className="text-on-surface font-semibold truncate">{pageTitle}</span>
        <span className="hidden lg:inline-flex ml-sm px-sm py-[2px] rounded-full bg-primary-container text-on-primary-container font-body text-label-sm">
          {activeRole.tier}
        </span>
        {perm && (
          <span
            className={`hidden md:inline-flex px-sm py-[2px] rounded-full font-body text-label-sm ${statusBadgeClasses(permTone)}`}
          >
            Access: {perm}
          </span>
        )}
      </div>

      <div className="flex items-center gap-md shrink-0">
        <div className="relative w-56 hidden xl:block">
          <Search className="w-4 h-4 text-on-surface-muted absolute left-md top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            placeholder="Search leads, sites, invoices..."
            className="bc-input w-full pl-3xl pr-md py-xs"
          />
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Notifications"
            className="relative w-9 h-9 rounded bg-surface-elevated border border-outline text-on-surface-muted hover:text-on-surface flex items-center justify-center"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-danger" />
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-sm w-80 bc-card p-md z-40 shadow-xl flex flex-col gap-sm">
              <div className="flex items-center justify-between border-b border-outline pb-sm">
                <span className="font-title text-title-md text-on-surface">Notifications</span>
                <span className="font-body text-label-sm text-primary">2 sample alerts</span>
              </div>
              <div className="p-sm rounded bg-surface-elevated">
                <div className="font-body text-body-sm text-on-surface">
                  Payment ₹8.5L received from Mehta Plaza
                </div>
                <div className="font-body text-[11px] text-on-surface-muted mt-xs">12 mins ago</div>
              </div>
              <div className="p-sm rounded bg-surface-elevated">
                <div className="font-body text-body-sm text-on-surface">
                  Site visit confirmed: Aurelia Villas
                </div>
                <div className="font-body text-[11px] text-on-surface-muted mt-xs">48 mins ago</div>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle light or dark mode"
          title="Switch Light / Dark Mode"
          className="w-9 h-9 rounded bg-surface-elevated border border-outline text-on-surface-muted hover:text-on-surface flex items-center justify-center"
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => void signOut().then(() => navigate('/sign-in', { replace: true }))}
          className="hidden sm:inline-flex items-center gap-xs px-sm py-xs rounded border border-outline text-on-surface-muted hover:text-on-surface font-body text-label-sm"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign out</span>
        </button>

        <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-headline text-label-sm">
          {activeRole.initials}
        </div>
      </div>
    </header>
  );
}
