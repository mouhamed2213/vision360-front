import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { Price } from '../../components/ui/Price';
import { DEMO_ORDERS, ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from '../../lib/demo-data';
import { formatDateFr, formatXof } from '../../lib/format';

export function AdminDashboardPage() {
  const totalSales = DEMO_ORDERS.reduce((sum, o) => sum + o.totalXof, 0);
  const pendingCount = DEMO_ORDERS.filter((o) => o.status === 'PENDING_PAYMENT').length;
  const toPrepareCount = DEMO_ORDERS.filter(
    (o) => o.status === 'CONFIRMED' || o.status === 'PROCESSING',
  ).length;

  const stats = [
    {
      label: 'Volume affiché (démo)',
      value: formatXof(totalSales),
      note: 'Sur 4 commandes locales',
    },
    { label: 'À préparer', value: String(toPrepareCount), note: 'Confirmées ou en cours' },
    { label: 'Paiements en attente', value: String(pendingCount), note: 'Expiration à 15 min' },
    { label: 'Zones actives', value: '1', note: 'Dakar (seed initial)' },
  ];

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-admin-ink">Tableau de bord</h1>
          <p className="mt-1 text-sm text-admin-secondary">
            Vue d’ensemble opérationnelle (données de démonstration E4)
          </p>
        </div>
        <Link to="/admin/commandes" className="text-sm font-medium text-accent-ink hover:underline">
          Voir toutes les commandes
        </Link>
      </header>

      <section aria-label="Indicateurs clés" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col justify-between gap-3 rounded-[var(--radius-card)] border border-admin-border bg-admin-surface p-5"
          >
            <span className="text-[13px] text-admin-secondary">{stat.label}</span>
            <span className="text-[28px] leading-none font-medium tabular-nums text-admin-ink">
              {stat.value}
            </span>
            <span className="text-xs text-admin-muted">{stat.note}</span>
          </div>
        ))}
      </section>

      <section className="rounded-[var(--radius-card)] border border-admin-border bg-admin-surface p-5">
        <div className="flex items-center justify-between pb-4">
          <h2 className="text-base font-medium text-admin-ink">Commandes récentes</h2>
          <span className="text-xs text-admin-muted tabular-nums">{DEMO_ORDERS.length} lignes</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-admin-border text-xs font-medium text-admin-muted">
                <th className="py-2.5 pr-4">Référence</th>
                <th className="py-2.5 pr-4">Client</th>
                <th className="py-2.5 pr-4">Zone</th>
                <th className="py-2.5 pr-4">Paiement</th>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Statut</th>
                <th className="py-2.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-border">
              {DEMO_ORDERS.map((order) => {
                const status = ORDER_STATUS_LABELS[order.status];
                return (
                  <tr key={order.reference} className="hover:bg-admin-raised/60">
                    <td className="py-3 pr-4 font-medium tabular-nums text-admin-ink">
                      {order.reference}
                    </td>
                    <td className="py-3 pr-4 text-admin-ink">{order.customerName}</td>
                    <td className="py-3 pr-4 text-admin-secondary">{order.zone}</td>
                    <td className="py-3 pr-4 text-admin-secondary">
                      {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                    </td>
                    <td className="py-3 pr-4 text-admin-secondary">
                      {formatDateFr(order.createdAt)}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </td>
                    <td className="py-3 text-right">
                      <Price amountXof={order.totalXof} size="sm" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
