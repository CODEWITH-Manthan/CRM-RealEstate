import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Calendar,
  Download,
  Handshake,
  IndianRupee,
  TrendingUp,
  UserPlus,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KpiCard, PageHeader, PreviewBanner, StatusBadge } from '../../components/common/ui';
import { PREVIEW_LEADS, REVENUE_SERIES } from '../../lib/previewData';
import { LiveCrmSummary } from './LiveCrmSummary';

type Period = 'monthly' | 'weekly' | 'yearly';

const PIPELINE = [
  { label: 'New', count: 142, pct: 100 },
  { label: 'Contacted', count: 108, pct: 76 },
  { label: 'Site Visit', count: 74, pct: 52 },
  { label: 'Quotation Sent', count: 48, pct: 34 },
  { label: 'Negotiation', count: 29, pct: 20 },
  { label: 'Booked (Won)', count: 18, pct: 13 },
];

export function DashboardPage() {
  const [period, setPeriod] = useState<Period>('monthly');
  const chartData = REVENUE_SERIES[period];

  return (
    <>
      <LiveCrmSummary />
      <PreviewBanner />
      <PageHeader
        title="Executive Overview"
        subtitle="Real-time sales pipeline, active construction sites, and cashflow snapshot"
        actions={
          <>
            <button type="button" className="bc-btn-secondary">
              <Calendar className="w-4 h-4" />
              <span>Dec 2026</span>
            </button>
            <button type="button" className="bc-btn-secondary">
              <Download className="w-4 h-4" />
              <span>Export Report</span>
            </button>
          </>
        }
      />

      {/* 3x2 KPI Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-xl">
        <KpiCard
          label="Total Leads"
          value="1,284"
          sub="+14.6% vs last month"
          tone="primary"
          icon={<UserPlus className="w-4 h-4" />}
        />
        <KpiCard
          label="Active Deals"
          value="86"
          sub="+8.2% vs last month"
          tone="primary"
          icon={<Handshake className="w-4 h-4" />}
        />
        <KpiCard
          label="Conversion Rate"
          value="24.8%"
          sub="+2.4% vs last month"
          tone="success"
          icon={<TrendingUp className="w-4 h-4" />}
        />
        <KpiCard
          label="Revenue This Month"
          value="₹42.8L"
          sub="+18.5% vs last month"
          tone="success"
          icon={<IndianRupee className="w-4 h-4" />}
        />
        <KpiCard
          label="Outstanding Payments"
          value="₹12.6L"
          sub="4 overdue invoices"
          tone="warning"
          icon={<Wallet className="w-4 h-4" />}
        />
        <KpiCard
          label="Active Projects"
          value="18"
          sub="15 sites on schedule"
          tone="primary"
          icon={<Building2 className="w-4 h-4" />}
        />
      </section>

      {/* Revenue Analytics + Pipeline Funnel */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-stretch">
        <article className="lg:col-span-7 bc-card p-xl flex flex-col gap-lg">
          <div className="flex flex-wrap items-center justify-between gap-md">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Revenue Analytics</h2>
              <p className="font-body text-body-sm text-on-surface-muted">
                Billed milestones &amp; collections vs previous period (₹ Lakhs)
              </p>
            </div>
            <div className="flex items-center gap-xs bg-surface-elevated p-xs rounded border border-outline">
              {(['monthly', 'weekly', 'yearly'] as Period[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`px-md py-xs rounded font-body text-label-sm capitalize ${
                    period === p
                      ? 'bg-primary-container text-on-primary-container'
                      : 'text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="revCurrent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5367F5" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#5367F5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-outline)" />
                <XAxis dataKey="label" stroke="var(--color-on-surface-muted)" fontSize={12} />
                <YAxis stroke="var(--color-on-surface-muted)" fontSize={12} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="current"
                  name="Current"
                  stroke="#5367F5"
                  strokeWidth={2}
                  fill="url(#revCurrent)"
                />
                <Area
                  type="monotone"
                  dataKey="previous"
                  name="Previous"
                  stroke="#04B488"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="lg:col-span-5 bc-card p-xl flex flex-col gap-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">Lead Pipeline Funnel</h2>
            <Link to="/leads" className="font-body text-label-sm text-accent hover:underline">
              View All
            </Link>
          </div>
          <div className="flex flex-col gap-md mt-xs">
            {PIPELINE.map((stage) => (
              <div key={stage.label} className="flex flex-col gap-xs">
                <div className="flex justify-between font-body text-body-sm">
                  <span className="text-on-surface font-semibold">{stage.label}</span>
                  <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                    {stage.count}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-surface-elevated overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${stage.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Recent Leads Table */}
      <section className="bc-card overflow-hidden">
        <div className="p-xl border-b border-outline flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-on-surface">Recent Enquiries &amp; Leads</h2>
          <Link to="/leads" className="font-body text-label-lg text-primary hover:underline">
            Open Leads →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-elevated border-b border-outline font-body text-label-sm uppercase text-on-surface-muted">
                <th className="px-lg py-md">Lead ID</th>
                <th className="px-lg py-md">Customer</th>
                <th className="px-lg py-md">Requirement</th>
                <th className="px-lg py-md">Source</th>
                <th className="px-lg py-md">Owner</th>
                <th className="px-lg py-md">Stage</th>
                <th className="px-lg py-md">Follow-up</th>
                <th className="px-lg py-md text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline font-body text-body-sm">
              {PREVIEW_LEADS.map((lead) => (
                <tr key={lead.id} className="hover:bg-surface-elevated transition-colors">
                  <td className="px-lg py-md font-mono text-mono-sm text-primary">{lead.id}</td>
                  <td className="px-lg py-md font-semibold text-on-surface">{lead.customer}</td>
                  <td className="px-lg py-md text-on-surface-muted">{lead.requirement}</td>
                  <td className="px-lg py-md text-on-surface-muted">{lead.source}</td>
                  <td className="px-lg py-md text-on-surface">{lead.owner}</td>
                  <td className="px-lg py-md">
                    <StatusBadge
                      label={lead.stage}
                      tone={
                        lead.stage === 'Booked'
                          ? 'success'
                          : lead.stage === 'Negotiation'
                            ? 'warning'
                            : 'primary'
                      }
                    />
                  </td>
                  <td className="px-lg py-md text-on-surface-muted tabular-nums">{lead.followUp}</td>
                  <td className="px-lg py-md text-right">
                    <Link to="/leads" className="text-accent font-semibold hover:underline">
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
