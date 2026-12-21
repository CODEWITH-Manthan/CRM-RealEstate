import { useState } from 'react';
import { BadgeIndianRupee, Building, Lock, Plus, ShieldCheck, Users } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import { KpiCard, PageHeader, PreviewBanner, StatusBadge } from '../../components/common/ui';
import { PREVIEW_EMPLOYEES, PREVIEW_PAYROLL_RUNS } from '../../lib/previewModulesData';

type HrTab = 'employees' | 'payroll';

const SALARY_AUTHORIZED_ROLES = new Set(['super_admin', 'admin_fin', 'fin_mgr', 'hr_mgr']);

export function HrPayrollPage() {
  const { activeRole } = useAuth();
  const [tab, setTab] = useState<HrTab>('employees');
  const [deptFilter, setDeptFilter] = useState('All');
  const [query, setQuery] = useState('');

  const canViewSalary = SALARY_AUTHORIZED_ROLES.has(activeRole.id);

  const filteredEmployees = PREVIEW_EMPLOYEES.filter((emp) => {
    const matchDept = deptFilter === 'All' || emp.dept === deptFilter;
    const matchQ =
      emp.name.toLowerCase().includes(query.toLowerCase()) ||
      emp.code.toLowerCase().includes(query.toLowerCase()) ||
      emp.designation.toLowerCase().includes(query.toLowerCase());
    return matchDept && matchQ;
  });

  return (
    <>
      <PreviewBanner note="Preview mode: statutory PF/ESI portal filing is out of scope for Release 1 (PRD §5.2). Payroll runs require maker-checker approval." />
      <PageHeader
        title="Payroll & HR"
        subtitle="Employee records, field-level salary protection, and maker-checker payroll workflows"
        actions={
          <button type="button" disabled={!canViewSalary} className="bc-btn-primary">
            <Plus className="w-4 h-4" /> New Payroll Run
          </button>
        }
      />

      {!canViewSalary && (
        <div className="px-lg py-sm rounded bg-warning-container border border-warning/40 text-on-warning-container font-body text-body-sm flex items-center gap-sm">
          <Lock className="w-4 h-4 shrink-0" />
          <span>
            Salary and bank details are redacted for <strong>{activeRole.label}</strong> (enforced server-side in production).
          </span>
        </div>
      )}

      <section className="grid grid-cols-1 md:grid-cols-4 gap-lg">
        <KpiCard label="Active Employees" value="64" tone="primary" icon={<Users className="w-4 h-4" />} />
        <KpiCard label="Departments" value="6" tone="primary" icon={<Building className="w-4 h-4" />} />
        <KpiCard
          label="Dec 2026 Payroll"
          value={canViewSalary ? '₹34.48 L' : 'Restricted'}
          sub="Pending finance approval"
          tone="warning"
          icon={<BadgeIndianRupee className="w-4 h-4" />}
        />
        <KpiCard label="Maker-Checker" value="Enforced" sub="Creator cannot approve run" tone="success" icon={<ShieldCheck className="w-4 h-4" />} />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-md">
        <div className="flex items-center bg-surface-card border border-outline rounded p-xs gap-xs">
          <button
            type="button"
            onClick={() => setTab('employees')}
            className={`px-md py-xs rounded font-body text-label-sm ${
              tab === 'employees'
                ? 'bg-primary-container text-on-primary-container'
                : 'text-on-surface-muted hover:text-on-surface'
            }`}
          >
            Employee Directory
          </button>
          <button
            type="button"
            onClick={() => setTab('payroll')}
            className={`px-md py-xs rounded font-body text-label-sm ${
              tab === 'payroll'
                ? 'bg-primary-container text-on-primary-container'
                : 'text-on-surface-muted hover:text-on-surface'
            }`}
          >
            Payroll Runs
          </button>
        </div>

        {tab === 'employees' && (
          <div className="flex items-center gap-sm">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search employee or code..."
              className="bc-input w-56"
            />
            <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="bc-input">
              <option>All</option>
              <option>Executive</option>
              <option>Projects</option>
              <option>Finance</option>
              <option>Sales</option>
              <option>Procurement</option>
            </select>
          </div>
        )}
      </div>

      {tab === 'employees' ? (
        <section className="bc-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-elevated border-b border-outline font-body text-label-sm uppercase text-on-surface-muted">
                  <th className="px-lg py-md">Code</th>
                  <th className="px-lg py-md">Employee</th>
                  <th className="px-lg py-md">Department</th>
                  <th className="px-lg py-md">Joined</th>
                  <th className="px-lg py-md">Bank Account</th>
                  <th className="px-lg py-md text-right">Annual CTC</th>
                  <th className="px-lg py-md">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline font-body text-body-sm">
                {filteredEmployees.map((emp) => (
                  <tr key={emp.code} className="hover:bg-surface-elevated">
                    <td className="px-lg py-md font-mono text-mono-sm text-primary">{emp.code}</td>
                    <td className="px-lg py-md">
                      <div className="font-semibold text-on-surface">{emp.name}</div>
                      <div className="text-[12px] text-on-surface-muted">{emp.designation}</div>
                    </td>
                    <td className="px-lg py-md text-on-surface-muted">{emp.dept}</td>
                    <td className="px-lg py-md text-on-surface-muted tabular-nums">{emp.joined}</td>
                    <td className="px-lg py-md font-mono text-mono-sm text-on-surface-muted">
                      {canViewSalary ? emp.bankMasked : '•••• ••••'}
                    </td>
                    <td className="px-lg py-md text-right font-mono text-mono-sm tabular-nums">
                      {canViewSalary ? emp.ctcPreview : emp.ctcMasked}
                    </td>
                    <td className="px-lg py-md">
                      <StatusBadge label={emp.status} tone={emp.status === 'Active' ? 'success' : 'warning'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="bc-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-elevated border-b border-outline font-body text-label-sm uppercase text-on-surface-muted">
                  <th className="px-lg py-md">Run #</th>
                  <th className="px-lg py-md">Period</th>
                  <th className="px-lg py-md text-right">Headcount</th>
                  <th className="px-lg py-md text-right">Gross</th>
                  <th className="px-lg py-md text-right">Deductions</th>
                  <th className="px-lg py-md text-right">Net Payable</th>
                  <th className="px-lg py-md">Maker / Checker</th>
                  <th className="px-lg py-md">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline font-body text-body-sm">
                {PREVIEW_PAYROLL_RUNS.map((run) => (
                  <tr key={run.id} className="hover:bg-surface-elevated">
                    <td className="px-lg py-md font-mono text-mono-sm text-primary">{run.id}</td>
                    <td className="px-lg py-md font-semibold text-on-surface">{run.period}</td>
                    <td className="px-lg py-md text-right tabular-nums">{run.headcount}</td>
                    <td className="px-lg py-md text-right tabular-nums">{canViewSalary ? run.gross : 'Restricted'}</td>
                    <td className="px-lg py-md text-right text-on-surface-muted tabular-nums">{canViewSalary ? run.deductions : 'Restricted'}</td>
                    <td className="px-lg py-md text-right font-semibold tabular-nums">{canViewSalary ? run.net : 'Restricted'}</td>
                    <td className="px-lg py-md text-[12px] text-on-surface-muted">
                      <div>Maker: {run.createdBy}</div>
                      <div>Checker: {run.approver}</div>
                    </td>
                    <td className="px-lg py-md">
                      <StatusBadge label={run.status} tone={run.status === 'Paid' ? 'success' : 'warning'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
