import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Price } from '../../components/ui/Price';
import { DEMO_ORDERS, ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from '../../lib/demo-data';
import { formatDateFr } from '../../lib/format';

export function AccountPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink sm:text-4xl">
            Mon compte
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Fatou Ndiaye · fatou.ndiaye@exemple.sn (aperçu E4)
          </p>
        </div>
        <Link to="/connexion">
          <Button variant="secondary" size="sm">
            Changer de compte
          </Button>
        </Link>
      </header>

      <div className="grid gap-8 lg:grid-cols-12">
        <section className="rounded-[var(--radius-card)] border border-border bg-surface p-6 lg:col-span-4 lg:self-start">
          <h2 className="text-base font-medium text-ink">Adresse par défaut</h2>
          <p className="mt-3 text-sm leading-6 text-ink-secondary">
            Fatou Ndiaye
            <br />
            Rue MZ-42, Mermoz, Dakar
            <br />
            +221 77 412 88 10
          </p>
        </section>

        <section className="rounded-[var(--radius-card)] border border-border bg-surface p-6 lg:col-span-8">
          <h2 className="text-base font-medium text-ink">Historique des commandes</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-medium text-ink-muted">
                  <th className="py-2.5 pr-4">Référence</th>
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Paiement</th>
                  <th className="py-2.5 pr-4">Statut</th>
                  <th className="py-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {DEMO_ORDERS.slice(0, 3).map((order) => {
                  const status = ORDER_STATUS_LABELS[order.status];
                  return (
                    <tr key={order.reference} className="hover:bg-raised/40">
                      <td className="py-3 pr-4 font-medium tabular-nums">
                        <Link
                          to={`/commandes/${order.reference}`}
                          className="text-ink hover:text-accent-ink"
                        >
                          {order.reference}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-ink-secondary">
                        {formatDateFr(order.createdAt)}
                      </td>
                      <td className="py-3 pr-4 text-ink-secondary">
                        {PAYMENT_METHOD_LABELS[order.paymentMethod]}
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
    </div>
  );
}
