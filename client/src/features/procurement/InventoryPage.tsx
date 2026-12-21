import { useState } from 'react';
import { AlertTriangle, ArrowLeftRight, Boxes, ClipboardList, Plus, Warehouse, X } from 'lucide-react';
import { KpiCard, PageHeader, PreviewBanner, StatusBadge } from '../../components/common/ui';
import {
  PREVIEW_MATERIAL_REQUESTS,
  PREVIEW_STOCK_BALANCES,
  PREVIEW_STOCK_MOVEMENTS,
} from '../../lib/previewModulesData';
import type { BadgeTone } from '../../lib/constants';

type InvTab = 'balances' | 'movements' | 'requests';

function stockTone(status: 'Adequate' | 'Low Stock' | 'Critical'): BadgeTone {
  if (status === 'Critical') return 'danger';
  if (status === 'Low Stock') return 'warning';
  return 'success';
}

function mrTone(status: 'Pending Store' | 'Approved' | 'PO Raised' | 'Issued'): BadgeTone {
  if (status === 'Issued') return 'success';
  if (status === 'Approved') return 'primary';
  if (status === 'PO Raised') return 'neutral';
  return 'warning';
}

export function InventoryPage() {
  const [tab, setTab] = useState<InvTab>('balances');
  const [storeFilter, setStoreFilter] = useState('All Stores');
  const [lowOnly, setLowOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const filteredBalances = PREVIEW_STOCK_BALANCES.filter((b) => {
    const matchStore = storeFilter === 'All Stores' || b.store === storeFilter;
    const matchLow = !lowOnly || b.status !== 'Adequate';
    const matchQ =
      b.name.toLowerCase().includes(query.toLowerCase()) ||
      b.sku.toLowerCase().includes(query.toLowerCase());
    return matchStore && matchLow && matchQ;
  });

  const lowCount = PREVIEW_STOCK_BALANCES.filter((b) => b.status !== 'Adequate').length;

  return (
    <>
      <PreviewBanner note="Preview mode: per DATABASE.md §4.7, stock quantities cannot be edited directly — every change posts an append-only StockMovement record." />
      <PageHeader
        title="Inventory & Site Stores"
        subtitle="Multi-store stock balances, append-only movement ledger, inter-site transfers, and material requests"
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className="bc-btn-primary">
            <Plus className="w-4 h-4" /> Record Movement
          </button>
        }
      />

      <section className="grid grid-cols-1 md:grid-cols-4 gap-lg">
        <KpiCard label="SKUs Tracked" value="142" tone="primary" icon={<Boxes className="w-4 h-4" />} />
        <KpiCard label="Active Site Stores" value="3" tone="primary" icon={<Warehouse className="w-4 h-4" />} />
        <KpiCard label="Low-Stock Alerts" value={String(lowCount)} tone="danger" icon={<AlertTriangle className="w-4 h-4" />} />
        <KpiCard label="Open Material Reqs" value={String(PREVIEW_MATERIAL_REQUESTS.length)} tone="warning" icon={<ClipboardList className="w-4 h-4" />} />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-md">
        <div className="flex items-center bg-surface-card border border-outline rounded p-xs gap-xs">
          {([
            ['balances', 'Stock Balances'],
            ['movements', 'Movement Ledger'],
            ['requests', 'Material Requests'],
          ] as Array<[InvTab, string]>).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-md py-xs rounded font-body text-label-sm ${
                tab === id
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'balances' && (
          <div className="flex flex-wrap items-center gap-sm">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SKU or material..."
              className="bc-input w-56"
            />
            <select value={storeFilter} onChange={(e) => setStoreFilter(e.target.value)} className="bc-input">
              <option>All Stores</option>
              <option>Skyline Crest Store</option>
              <option>Verdant Tech Park Store</option>
              <option>Aurelia Villas Store</option>
            </select>
            <label className="inline-flex items-center gap-xs font-body text-body-sm text-on-surface px-sm">
              <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} className="rounded border-outline-strong text-primary" />
              Low stock only
            </label>
          </div>
        )}
      </div>

      {tab === 'balances' && (
        <section className="bc-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-elevated border-b border-outline font-body text-label-sm uppercase text-on-surface-muted">
                  <th className="px-lg py-md">SKU</th>
                  <th className="px-lg py-md">Material</th>
                  <th className="px-lg py-md">Store</th>
                  <th className="px-lg py-md text-right">On Hand</th>
                  <th className="px-lg py-md text-right">Reserved</th>
                  <th className="px-lg py-md text-right">Available</th>
                  <th className="px-lg py-md text-right">Min Stock</th>
                  <th className="px-lg py-md">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline font-body text-body-sm">
                {filteredBalances.map((row) => (
                  <tr key={`${row.sku}-${row.store}`} className="hover:bg-surface-elevated">
                    <td className="px-lg py-md font-mono text-mono-sm text-primary">{row.sku}</td>
                    <td className="px-lg py-md">
                      <div className="font-semibold text-on-surface">{row.name}</div>
                      <div className="text-[12px] text-on-surface-muted">{row.category}</div>
                    </td>
                    <td className="px-lg py-md text-on-surface-muted">{row.store}</td>
                    <td className="px-lg py-md text-right tabular-nums">{row.onHand}</td>
                    <td className="px-lg py-md text-right text-on-surface-muted tabular-nums">{row.reserved}</td>
                    <td className="px-lg py-md text-right font-semibold tabular-nums">{row.available}</td>
                    <td className="px-lg py-md text-right text-on-surface-muted tabular-nums">{row.minThreshold}</td>
                    <td className="px-lg py-md"><StatusBadge label={row.status} tone={stockTone(row.status)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'movements' && (
        <section className="bc-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-elevated border-b border-outline font-body text-label-sm uppercase text-on-surface-muted">
                  <th className="px-lg py-md">Movement #</th>
                  <th className="px-lg py-md">Type</th>
                  <th className="px-lg py-md">Item</th>
                  <th className="px-lg py-md text-right">Qty</th>
                  <th className="px-lg py-md">Route / Reference</th>
                  <th className="px-lg py-md text-right">Unit Cost</th>
                  <th className="px-lg py-md">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline font-body text-body-sm">
                {PREVIEW_STOCK_MOVEMENTS.map((m) => (
                  <tr key={m.id} className="hover:bg-surface-elevated">
                    <td className="px-lg py-md font-mono text-mono-sm text-primary">{m.id}</td>
                    <td className="px-lg py-md"><StatusBadge label={m.type} tone={m.type === 'wastage' ? 'danger' : m.type === 'stock_in' ? 'success' : 'primary'} /></td>
                    <td className="px-lg py-md font-semibold text-on-surface">{m.item}</td>
                    <td className="px-lg py-md text-right font-mono text-mono-sm tabular-nums">{m.qty}</td>
                    <td className="px-lg py-md text-on-surface-muted">{m.route}</td>
                    <td className="px-lg py-md text-right tabular-nums">{m.unitCost}</td>
                    <td className="px-lg py-md text-on-surface-muted tabular-nums">{m.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'requests' && (
        <section className="bc-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-elevated border-b border-outline font-body text-label-sm uppercase text-on-surface-muted">
                  <th className="px-lg py-md">Request #</th>
                  <th className="px-lg py-md">Project</th>
                  <th className="px-lg py-md">Requested By</th>
                  <th className="px-lg py-md">Items</th>
                  <th className="px-lg py-md">Required By</th>
                  <th className="px-lg py-md">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline font-body text-body-sm">
                {PREVIEW_MATERIAL_REQUESTS.map((r) => (
                  <tr key={r.id} className="hover:bg-surface-elevated">
                    <td className="px-lg py-md font-mono text-mono-sm text-primary">{r.id}</td>
                    <td className="px-lg py-md font-semibold text-on-surface">{r.project}</td>
                    <td className="px-lg py-md text-on-surface">{r.requestedBy}</td>
                    <td className="px-lg py-md text-on-surface-muted">{r.items}</td>
                    <td className="px-lg py-md text-on-surface-muted tabular-nums">{r.requiredBy}</td>
                    <td className="px-lg py-md"><StatusBadge label={r.status} tone={mrTone(r.status)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-lg">
          <div className="w-full max-w-md bc-card p-xl flex flex-col gap-md shadow-2xl">
            <div className="flex items-center justify-between border-b border-outline pb-sm">
              <h3 className="font-headline text-headline-md text-on-surface inline-flex items-center gap-xs">
                <ArrowLeftRight className="w-4 h-4 text-primary" /> Record Stock Movement
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Close">
                <X className="w-4 h-4 text-on-surface-muted" />
              </button>
            </div>
            <p className="font-body text-body-sm text-on-surface-muted">
              Wire this form to the transactional inventory movement service (`/api/v1/inventory/*`) so stock balances update atomically without negative stock.
            </p>
            <div className="flex justify-end gap-sm pt-sm border-t border-outline">
              <button type="button" onClick={() => setModalOpen(false)} className="bc-btn-secondary">Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
