import { useQuery } from '@tanstack/react-query';
import { CheckCircle2 } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SeoHead } from '../../components/shared/SeoHead';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Price } from '../../components/ui/Price';
import { StateBlock } from '../../components/ui/StateBlock';
import { ApiError } from '../../services/api-client';
import { ORDER_STATUS_META, ordersService } from '../../services/orders.service';

export function OrderConfirmationPage() {
  const { reference } = useParams<{ reference: string }>();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? undefined;

  const orderQuery = useQuery({
    queryKey: ['order', reference, token],
    queryFn: () => ordersService.getPublicOrder(reference as string, token),
    enabled: Boolean(reference),
  });

  if (orderQuery.isLoading) {
    return <StateBlock kind="loading" title="Chargement de votre commande" />;
  }

  if (orderQuery.isError) {
    return (
      <div className="mx-auto max-w-2xl">
        <StateBlock
          kind="error"
          title="Commande inaccessible"
          description={
            orderQuery.error instanceof ApiError
              ? orderQuery.error.message
              : 'Vérifiez le lien de suivi ou connectez-vous à votre compte.'
          }
          action={
            <Link to="/catalogue">
              <Button variant="secondary">Retour au catalogue</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const order = orderQuery.data;
  if (!order) return null;

  const statusMeta = ORDER_STATUS_META[order.status];

  return (
    <section className="mx-auto max-w-2xl rounded-[var(--radius-panel)] border border-border bg-surface p-6 sm:p-8">
      <SeoHead title={`Commande ${order.reference}`} />

      <div className="flex items-center gap-3">
        <CheckCircle2 className="h-6 w-6 text-success" strokeWidth={1.5} />
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink">
          Commande enregistrée
        </h1>
      </div>

      <p className="mt-3 text-sm leading-6 text-ink-secondary">
        Référence de suivi :{' '}
        <span className="font-medium text-ink tabular-nums">{order.reference}</span>. Conservez ce
        lien complet pour consulter l’avancement de votre commande.
      </p>

      <div className="mt-6 rounded-[var(--radius-card)] border border-border bg-bg p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <span className="text-sm font-medium text-ink">Statut actuel</span>
          <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
        </div>

        <ul className="divide-y divide-border py-2 text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 py-2">
              <span className="text-ink-secondary">
                {item.quantity} × {item.productName}
                {item.variantLabel ? ` (${item.variantLabel})` : ''}
              </span>
              <Price amountXof={item.lineTotalXof} size="sm" />
            </li>
          ))}
        </ul>

        <dl className="mt-2 flex flex-col gap-2 border-t border-border pt-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-secondary">Livraison</dt>
            <dd className="text-ink">
              {order.zone ? `${order.zone.name}` : 'Numérique'} ·{' '}
              <Price amountXof={order.shippingFeeXof} size="sm" />
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="font-medium text-ink">Total</dt>
            <dd>
              <Price amountXof={order.totalXof} size="md" />
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/catalogue">
          <Button>Continuer mes achats</Button>
        </Link>
        <Link to="/compte">
          <Button variant="secondary">Voir mes commandes</Button>
        </Link>
      </div>
    </section>
  );
}
