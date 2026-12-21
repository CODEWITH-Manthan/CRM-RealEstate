import { useState, type ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useAuth } from '../../app/AuthContext';
import { RestrictedAccess, ScopeBanner } from '../common/AccessGuards';

export function AppShell({
  section,
  title,
  moduleCode,
  children,
}: {
  section: string;
  title: string;
  moduleCode?: string;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const { getPermission } = useAuth();
  const perm = moduleCode ? getPermission(moduleCode) : 'Full';
  const blocked = Boolean(moduleCode && perm === 'No Access');

  return (
    <div className="min-h-screen flex bg-surface text-on-surface">
      <Sidebar collapsed={collapsed} onToggleCollapse={() => setCollapsed((v) => !v)} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar section={section} pageTitle={title} moduleCode={moduleCode} />
        {blocked ? (
          <RestrictedAccess moduleLabel={title} />
        ) : (
          <main className="p-2xl flex flex-col gap-xl flex-1">
            {moduleCode && <ScopeBanner perm={perm} />}
            {children}
          </main>
        )}
      </div>
    </div>
  );
}
