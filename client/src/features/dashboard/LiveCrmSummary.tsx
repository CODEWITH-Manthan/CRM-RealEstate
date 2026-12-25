import { useQueries } from '@tanstack/react-query';
import { AlarmClock, CalendarClock, UserPlus, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext';
import { KpiCard } from '../../components/common/ui';
import { crmApi } from '../../lib/crm';

/** Real counts from the API (only what the user's role can see). Each request reads only the total. */
export function LiveCrmSummary() {
  const { canAccessModule } = useAuth();
  const enabled = canAccessModule('leads');
  const [all, fresh, dueToday, overdue] = useQueries({
    queries: [
      { queryKey: ['leads', 'count', 'all'], queryFn: () => crmApi.listLeads({ limit: 1 }), enabled },
      { queryKey: ['leads', 'count', 'new'], queryFn: () => crmApi.listLeads({ stage: 'new', limit: 1 }), enabled },
      { queryKey: ['follow-ups', 'count', 'due_today'], queryFn: () => crmApi.listFollowUps({ status: 'due_today', limit: 1 }), enabled },
      { queryKey: ['follow-ups', 'count', 'overdue'], queryFn: () => crmApi.listFollowUps({ status: 'overdue', limit: 1 }), enabled },
    ],
  });
  if (!enabled) return null;
  const n = (q: { isLoading: boolean; isError: boolean; data?: { meta: { total: number } } }) => (q.isLoading ? '…' : q.isError ? '—' : String(q.data?.meta.total ?? 0));

  return (
    <section className="flex flex-col gap-md">
      <div className="flex items-center justify-between">
        <h2 className="font-headline text-headline-md text-on-surface">Your CRM today (live)</h2>
        <Link to="/leads" className="text-primary font-semibold font-body text-body-sm hover:underline">
          Open leads →
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-lg">
        <KpiCard label="Leads you can see" value={n(all)} tone="primary" icon={<Users className="w-4 h-4" />} />
        <KpiCard label="New leads" value={n(fresh)} tone="primary" icon={<UserPlus className="w-4 h-4" />} />
        <KpiCard label="Follow-ups due today" value={n(dueToday)} tone="warning" icon={<CalendarClock className="w-4 h-4" />} />
        <KpiCard label="Overdue follow-ups" value={n(overdue)} tone="danger" icon={<AlarmClock className="w-4 h-4" />} />
      </div>
    </section>
  );
}
