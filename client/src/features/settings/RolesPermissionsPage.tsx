import { useQuery } from '@tanstack/react-query';
import { Lock } from 'lucide-react';
import { useState } from 'react';
import { FormError, LiveBanner, Pagination, TableState } from '../../components/common/forms';
import { PageHeader, StatusBadge } from '../../components/common/ui';
import { errorText, get, qs, type PageMeta } from '../../lib/api';
import type { BadgeTone } from '../../lib/constants';

interface RoleMatrix {
  roles: Array<{ code: string; name: string }>;
  rows: Array<{ module: string; label: string; levels: string[] }>;
}

interface UserRow {
  _id: string;
  name: string;
  email: string;
  designation?: string;
  isActive: boolean;
  roleId?: { name: string; code: string } | null;
  departmentId?: { name: string; code: string } | null;
}

function permTone(p: string): BadgeTone {
  if (p === 'Full') return 'success';
  if (p === 'Approve') return 'primary';
  if (p === 'Edit' || p === 'Own') return 'warning';
  if (p === 'View') return 'neutral';
  return 'danger';
}

export function RolesPermissionsPage() {
  const [page, setPage] = useState(1);
  const users = useQuery({
    queryKey: ['users', page],
    queryFn: async () => {
      const res = await get<UserRow[]>(`/users${qs({ page, limit: 20 })}`);
      return { items: res.data, meta: res.meta as PageMeta | null };
    },
  });
  const matrix = useQuery({ queryKey: ['roles-matrix'], queryFn: async () => (await get<RoleMatrix>('/roles/matrix')).data });

  return (
    <>
      <LiveBanner text="Live data: users and the permission matrix enforced by the server." />
      <PageHeader title="Roles & Permissions" subtitle="Provisioned users and what each role can do in each module" />

      <section className="bc-card overflow-hidden">
        <div className="p-xl border-b border-outline">
          <h2 className="font-headline text-headline-md text-on-surface">Provisioned users</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-elevated border-b border-outline font-body text-label-sm uppercase text-on-surface-muted">
                <th className="px-lg py-md">User</th>
                <th className="px-lg py-md">Designation</th>
                <th className="px-lg py-md">Department</th>
                <th className="px-lg py-md">Role</th>
                <th className="px-lg py-md">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline font-body text-body-sm">
              <TableState
                colSpan={5}
                loading={users.isLoading}
                error={users.isError ? errorText(users.error) : null}
                empty={(users.data?.items.length ?? 0) === 0}
                emptyText="No users."
                onRetry={() => void users.refetch()}
              />
              {users.data?.items.map((u) => (
                <tr key={u._id} className="hover:bg-surface-elevated">
                  <td className="px-lg py-md">
                    <div className="font-semibold text-on-surface">{u.name}</div>
                    <div className="font-mono text-mono-sm text-on-surface-muted">{u.email}</div>
                  </td>
                  <td className="px-lg py-md text-on-surface">{u.designation ?? '—'}</td>
                  <td className="px-lg py-md text-on-surface-muted">{u.departmentId?.name ?? '—'}</td>
                  <td className="px-lg py-md">
                    <StatusBadge label={u.roleId?.name ?? '—'} tone="primary" />
                  </td>
                  <td className="px-lg py-md">
                    <StatusBadge label={u.isActive ? 'Active' : 'Inactive'} tone={u.isActive ? 'success' : 'danger'} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination meta={users.data?.meta ?? undefined} onPage={setPage} />
      </section>

      <section className="bc-card overflow-hidden">
        <div className="p-xl border-b border-outline flex flex-wrap items-center justify-between gap-md">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">Module permission matrix</h2>
            <p className="font-body text-body-sm text-on-surface-muted">
              The access level each role has in each module, as enforced by the server.
            </p>
          </div>
          <span className="px-md py-xs rounded font-body text-label-sm inline-flex items-center gap-xs bg-warning-container text-on-warning-container">
            <Lock className="w-4 h-4" /> Read-only: editing roles from this screen is not built yet
          </span>
        </div>
        {matrix.isError && (
          <div className="p-md">
            <FormError message={errorText(matrix.error)} />
          </div>
        )}
        {matrix.isLoading && <p className="p-xl font-body text-body-sm text-on-surface-muted">Loading…</p>}
        {matrix.data && (
          <div className="overflow-x-auto max-h-[540px]">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-surface-elevated border-b border-outline">
                <tr>
                  <th className="sticky left-0 z-20 bg-surface-elevated px-lg py-md font-body text-label-sm uppercase text-on-surface-muted border-r border-outline min-w-[200px]">
                    Module
                  </th>
                  {matrix.data.roles.map((role) => (
                    <th key={role.code} className="px-md py-md font-body text-label-sm uppercase text-on-surface text-center whitespace-nowrap">
                      {role.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline font-body text-body-sm">
                {matrix.data.rows.map((row) => (
                  <tr key={row.module} className="hover:bg-surface-elevated/60">
                    <td className="sticky left-0 bg-surface-card px-lg py-md font-semibold text-on-surface border-r border-outline whitespace-nowrap">
                      {row.label}
                    </td>
                    {row.levels.map((level, i) => (
                      <td key={`${row.module}-${matrix.data.roles[i]?.code}`} className="px-sm py-sm text-center">
                        <StatusBadge label={level} tone={permTone(level)} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
