import { useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import { PageHeader, PreviewBanner, StatusBadge } from '../../components/common/ui';
import type { BadgeTone } from '../../lib/constants';
import { MATRIX_ROLES, PREVIEW_MATRIX_ROWS, PREVIEW_USERS } from '../../lib/previewData';

const PERM_CYCLE = ['Full', 'Approve', 'Edit', 'Own', 'View', 'No Access'];

function permTone(p: string): BadgeTone {
  if (p === 'Full') return 'success';
  if (p === 'Approve') return 'primary';
  if (p === 'Edit' || p === 'Own') return 'warning';
  if (p === 'View') return 'neutral';
  return 'danger';
}

export function RolesPermissionsPage() {
  const { activeRole } = useAuth();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [matrix, setMatrix] = useState(PREVIEW_MATRIX_ROWS);
  const isSuperAdmin = activeRole.id === 'super_admin';

  const users = PREVIEW_USERS.filter((u) => {
    const matchDept = deptFilter === 'all' || u.dept === deptFilter;
    const matchQ =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase()) ||
      u.designation.toLowerCase().includes(search.toLowerCase());
    return matchDept && matchQ;
  });

  const cyclePerm = (rowIdx: number, colIdx: number) => {
    if (!isSuperAdmin || colIdx === 0) return;
    setMatrix((prev) =>
      prev.map((row, r) => {
        if (r !== rowIdx) return row;
        const next = [...row.perms];
        next[colIdx] = PERM_CYCLE[(PERM_CYCLE.indexOf(next[colIdx]) + 1) % PERM_CYCLE.length];
        return { ...row, perms: next };
      }),
    );
  };

  return (
    <>
      <PreviewBanner note="Preview mode: server-side RBAC, single Super Admin constraint, and Admin hierarchy rules are enforced in server/src/middleware/auth.ts." />
      <PageHeader
        title="Roles & Permissions"
        subtitle="Manage provisioned users and the 14×10 BRD module & action permission matrix"
      />

      {/* User Directory */}
      <section className="bc-card overflow-hidden">
        <div className="p-xl border-b border-outline flex flex-wrap items-center justify-between gap-md">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">Provisioned Users</h2>
            <p className="font-body text-body-sm text-on-surface-muted">
              1 Super Admin, 3 Admins, department managers, and staff accounts
            </p>
          </div>
          <div className="flex items-center gap-sm">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users..."
              className="bc-input w-56"
            />
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="bc-input"
            >
              <option value="all">All Departments</option>
              <option value="Executive">Executive</option>
              <option value="Operations">Operations</option>
              <option value="Finance">Finance</option>
              <option value="Sales">Sales</option>
              <option value="Procurement">Procurement</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-elevated border-b border-outline font-body text-label-sm uppercase text-on-surface-muted">
                <th className="px-lg py-md">User</th>
                <th className="px-lg py-md">Designation</th>
                <th className="px-lg py-md">Department</th>
                <th className="px-lg py-md">Assigned Role</th>
                <th className="px-lg py-md">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline font-body text-body-sm">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-surface-elevated">
                  <td className="px-lg py-md">
                    <div className="font-semibold text-on-surface">{u.name}</div>
                    <div className="font-mono text-mono-sm text-on-surface-muted">{u.email}</div>
                  </td>
                  <td className="px-lg py-md text-on-surface">{u.designation}</td>
                  <td className="px-lg py-md text-on-surface-muted">{u.dept}</td>
                  <td className="px-lg py-md">
                    <StatusBadge label={u.role} tone="primary" />
                  </td>
                  <td className="px-lg py-md">
                    <StatusBadge label={u.status} tone={u.status === 'Active' ? 'success' : 'danger'} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 14x10 BRD Matrix */}
      <section className="bc-card overflow-hidden">
        <div className="p-xl border-b border-outline flex flex-wrap items-center justify-between gap-md">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              BRD Module &amp; Action Permission Matrix
            </h2>
            <p className="font-body text-body-sm text-on-surface-muted">
              14 system modules across 10 role profiles. Super Admin can click cells to preview changes.
            </p>
          </div>
          <span
            className={`px-md py-xs rounded font-body text-label-sm inline-flex items-center gap-xs ${
              isSuperAdmin
                ? 'bg-success-container text-on-success-container'
                : 'bg-warning-container text-on-warning-container'
            }`}
          >
            {isSuperAdmin ? <ShieldCheck className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            {isSuperAdmin ? 'Matrix Editable (Super Admin)' : 'Read-Only (Super Admin Required)'}
          </span>
        </div>

        <div className="overflow-x-auto max-h-[540px]">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10 bg-surface-elevated border-b border-outline">
              <tr>
                <th className="sticky left-0 z-20 bg-surface-elevated px-lg py-md font-body text-label-sm uppercase text-on-surface-muted border-r border-outline min-w-[200px]">
                  Module
                </th>
                {MATRIX_ROLES.map((role) => (
                  <th
                    key={role}
                    className="px-md py-md font-body text-label-sm uppercase text-on-surface text-center whitespace-nowrap"
                  >
                    {role}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline font-body text-body-sm">
              {matrix.map((row, rIdx) => (
                <tr key={row.module} className="hover:bg-surface-elevated/60">
                  <td className="sticky left-0 bg-surface-card px-lg py-md font-semibold text-on-surface border-r border-outline whitespace-nowrap">
                    {row.module}
                  </td>
                  {row.perms.map((perm, cIdx) => {
                    const clickable = isSuperAdmin && cIdx > 0;
                    return (
                      <td key={`${row.module}-${MATRIX_ROLES[cIdx]}`} className="px-sm py-sm text-center">
                        <button
                          type="button"
                          disabled={!clickable}
                          onClick={() => cyclePerm(rIdx, cIdx)}
                          className={clickable ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}
                        >
                          <StatusBadge label={perm} tone={permTone(perm)} />
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
