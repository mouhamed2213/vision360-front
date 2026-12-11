import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Price } from '../../components/ui/Price';
import { StateBlock } from '../../components/ui/StateBlock';
import { formatDateFr } from '../../lib/format';
import { ApiError } from '../../services/api-client';
import { ORDER_STATUS_META, ordersService, type OrderStatus } from '../../services/orders.service';

const NEXT_STATUS_OPTIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING_PAYMENT: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
  EXPIRED: [],
};

export function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [actionError, setActionError] = useState<string | null>(null);

  const ordersQuery = useQuery({
    queryKey: ['admin-orders', search, statusFilter],
    queryFn: () =>
      ordersService.listAdminOrders({
        q: search.trim() || undefined,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      ordersService.updateAdminOrderStatus(id, status),
    onSuccess: async () => {
      setActionError(null);
      await queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    },
    onError: (err) => {
      setActionError(err instanceof ApiError ? err.message : 'Transition de statut impossible.');
    },
  });

  const orders = ordersQuery.data?.data ?? [];

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-medium text-admin-ink">Commandes</h1>
          <p className="mt-1 text-sm text-admin-secondary tabular-nums">
            {ordersQuery.data?.meta
              ? `${ordersQuery.data.meta.total} commande${ordersQuery.data.meta.total > 1 ? 's' : ''}`
              : 'Chargement...'}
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
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | OrderStatus)}
            className="h-10 rounded-[var(--radius-control)] border border-admin-border bg-admin-surface px-3 text-sm text-admin-ink"
          >
            <option value="ALL">Tous les statuts</option>
            <option value="PENDING_PAYMENT">En attente de paiement</option>
            <option value="CONFIRMED">Confirmée</option>
            <option value="PROCESSING">En préparation</option>
            <option value="SHIPPED">Expédiée</option>
            <option value="DELIVERED">Livrée</option>
            <option value="CANCELLED">Annulée</option>
            <option value="EXPIRED">Expirée</option>
          </select>
        </div>
      </header>

      {actionError ? (
        <div
          role="alert"
          className="rounded-[var(--radius-control)] bg-error-soft px-4 py-3 text-sm text-error"
        >
          {actionError}
        </div>
      ) : null}

      {ordersQuery.isLoading ? (
        <StateBlock kind="loading" title="Chargement des commandes" />
      ) : ordersQuery.isError ? (
        <StateBlock
          kind="error"
          title="Impossible de charger les commandes"
          description={
            ordersQuery.error instanceof ApiError
              ? ordersQuery.error.message
              : 'Connectez-vous avec un compte autorisé.'
          }
        />
      ) : orders.length === 0 ? (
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
                <th className="px-4 py-3">Zone</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-right">Transition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-border">
              {orders.map((order) => {
                const status = ORDER_STATUS_META[order.status];
                const nextOptions = NEXT_STATUS_OPTIONS[order.status];
                return (
                  <tr key={order.id} className="hover:bg-admin-raised/60">
                    <td className="px-4 py-3.5 font-medium tabular-nums text-admin-ink">
                      {order.reference}
                    </td>
                    <td className="px-4 py-3.5 text-admin-ink">
                      <div>{order.contactName}</div>
                      <div className="text-xs text-admin-muted tabular-nums">
                        {order.contactPhone}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-admin-secondary">
                      {order.zone?.name ?? 'Numérique'}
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
                    <td className="px-4 py-3.5 text-right">
                      {nextOptions.length > 0 ? (
                        <div className="flex justify-end gap-1.5">
                          {nextOptions.map((nextStatus) => (
                            <Button
                              key={nextStatus}
                              size="sm"
                              variant={nextStatus === 'CANCELLED' ? 'ghost' : 'secondary'}
                              disabled={statusMutation.isPending}
                              onClick={() =>
                                statusMutation.mutate({ id: order.id, status: nextStatus })
                              }
                            >
                              {ORDER_STATUS_META[nextStatus].label}
                            </Button>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-admin-muted">Terminée</span>
                      )}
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
