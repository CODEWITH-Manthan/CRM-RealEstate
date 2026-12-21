import { Plus } from 'lucide-react';
import { KpiCard, PageHeader, PreviewBanner, StatusBadge } from '../../components/common/ui';
import { PREVIEW_POS } from '../../lib/previewData';

export function ProcurementPage() {
  return (
    <>
      <PreviewBanner />
      <PageHeader
        title="Procurement & Inventory"
        subtitle="Manage purchase orders, vendor deliveries, and site-wise stock thresholds"
        actions={
          <button type="button" className="bc-btn-primary">
            <Plus className="w-4 h-4" /> New Purchase Order
          </button>
        }
      />

      <section className="grid grid-cols-1 md:grid-cols-4 gap-lg">
        <KpiCard label="Active Purchase Orders" value="19" tone="primary" />
        <KpiCard label="Verified Vendors" value="42" tone="primary" />
        <KpiCard label="Low-Stock Alerts" value="3 Items" tone="danger" />
        <KpiCard label="Site Inventory Value" value="₹64.5 L" tone="success" />
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-xl items-start">
        <section className="xl:col-span-7 bc-card overflow-hidden">
          <div className="p-lg border-b border-outline flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">Purchase Orders</h2>
            <span className="font-body text-label-sm text-on-surface-muted">Recent POs</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline bg-surface-elevated font-body text-label-sm uppercase text-on-surface-muted">
                  <th className="px-lg py-md">PO #</th>
                  <th className="px-lg py-md">Vendor</th>
                  <th className="px-lg py-md">Site</th>
                  <th className="px-lg py-md text-right">Value</th>
                  <th className="px-lg py-md">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline font-body text-body-sm">
                {PREVIEW_POS.map((po) => (
                  <tr key={po.id} className="hover:bg-surface-elevated">
                    <td className="px-lg py-md font-mono text-mono-sm text-primary">{po.id}</td>
                    <td className="px-lg py-md text-on-surface font-semibold">{po.vendor}</td>
                    <td className="px-lg py-md text-on-surface-muted">{po.site}</td>
                    <td className="px-lg py-md text-right tabular-nums">{po.value}</td>
                    <td className="px-lg py-md">
                      <StatusBadge
                        label={po.status}
                        tone={
                          po.status === 'Delivered'
                            ? 'success'
                            : po.status === 'In Transit'
                              ? 'warning'
                              : 'primary'
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="xl:col-span-5 bc-card p-xl flex flex-col gap-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            Site-wise Stock &amp; Low Alerts
          </h2>
          <div className="flex flex-col gap-sm font-body text-body-sm">
            <div className="p-md rounded bg-danger-container/40 border border-danger/40 flex items-center justify-between gap-sm">
              <div>
                <div className="text-on-surface font-semibold">OPC 53 Grade Cement</div>
                <div className="text-on-surface-muted text-label-sm">
                  Skyline Crest • Min threshold: 200 bags
                </div>
              </div>
              <StatusBadge label="85 Bags" tone="danger" />
            </div>
            <div className="p-md rounded bg-surface-elevated border border-outline flex items-center justify-between gap-sm">
              <div>
                <div className="text-on-surface font-semibold">Fe550D TMT Bars (16mm)</div>
                <div className="text-on-surface-muted text-label-sm">
                  Verdant Tech Park • Stock-in today
                </div>
              </div>
              <StatusBadge label="18.4 MT" tone="success" />
            </div>
            <div className="p-md rounded bg-surface-elevated border border-outline flex items-center justify-between gap-sm">
              <div>
                <div className="text-on-surface font-semibold">River Sand &amp; M-Sand</div>
                <div className="text-on-surface-muted text-label-sm">Aurelia Villas • Adequate</div>
              </div>
              <StatusBadge label="140 Tons" tone="success" />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
