import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Price } from '../../components/ui/Price';
import { StateBlock } from '../../components/ui/StateBlock';
import {
  DEMO_ORDERS,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  type DemoOrder,
} from '../../lib/demo-data';
import { formatDateFr } from '../../lib/format';

export function AdminOrdersPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | DemoOrder['status']>('ALL');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DEMO_ORDERS.filter((o) => {
      if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
      if (q && !`${o.reference} ${o.customerName} ${o.zone}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [search, statusFilter]);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-medium text-admin-ink">Commandes</h1>
          <p className="mt-1 text-sm text-admin-secondary tabular-nums">
            {filtered.length} commande{filtered.length > 1 ? 's' : ''} affichée
            {filtered.length > 1 ? 's' : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-admin-muted"
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Référence ou client"
              aria-label="Rechercher une commande"
              className="h-10 w-full rounded-[var(--radius-control)] border border-admin-border bg-admin-surface pr-3 pl-9 text-sm text-admin-ink placeholder:text-admin-muted"
            />
          </div>

          <select
            aria-label="Filtrer par statut"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | DemoOrder['status'])}
            className="h-10 rounded-[var(--radius-control)] border border-admin-border bg-admin-surface px-3 text-sm text-admin-ink"
          >
            <option value="ALL">Tous les statuts</option>
            <option value="PENDING_PAYMENT">En attente de paiement</option>
            <option value="CONFIRMED">Confirmée</option>
            <option value="PROCESSING">En préparation</option>
            <option value="DELIVERED">Livrée</option>
          </select>
        </div>
      </header>

      {filtered.length === 0 ? (
        <StateBlock
          kind="empty"
          title="Aucune commande correspondante"
          description="Modifiez votre recherche ou réinitialisez le filtre de statut."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setStatusFilter('ALL');
              }}
            >
              Réinitialiser
            </Button>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-card)] border border-admin-border bg-admin-surface">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-admin-border bg-admin-raised/50 text-xs font-medium text-admin-muted">
                <th className="px-4 py-3">Référence</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Téléphone</th>
                <th className="px-4 py-3">Zone</th>
                <th className="px-4 py-3">Paiement</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-border">
              {filtered.map((order) => {
                const status = ORDER_STATUS_LABELS[order.status];
                return (
                  <tr key={order.reference} className="hover:bg-admin-raised/60">
                    <td className="px-4 py-3.5 font-medium tabular-nums text-admin-ink">
                      {order.reference}
                    </td>
                    <td className="px-4 py-3.5 text-admin-ink">{order.customerName}</td>
                    <td className="px-4 py-3.5 tabular-nums text-admin-secondary">
                      {order.customerPhone}
                    </td>
                    <td className="px-4 py-3.5 text-admin-secondary">{order.zone}</td>
                    <td className="px-4 py-3.5 text-admin-secondary">
                      {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                    </td>
                    <td className="px-4 py-3.5 text-admin-secondary">
                      {formatDateFr(order.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Price amountXof={order.totalXof} size="sm" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
