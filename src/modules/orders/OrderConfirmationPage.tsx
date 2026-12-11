import { CheckCircle2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Price } from '../../components/ui/Price';

export function OrderConfirmationPage() {
  const { reference } = useParams<{ reference: string }>();

  return (
    <section className="mx-auto max-w-2xl rounded-[var(--radius-panel)] border border-border bg-surface p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <CheckCircle2 className="h-6 w-6 text-success" strokeWidth={1.5} />
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink">
          Commande enregistrée
        </h1>
      </div>

      <p className="mt-3 text-sm leading-6 text-ink-secondary">
        Votre référence de suivi est{' '}
        <span className="font-medium text-ink tabular-nums">
          {reference ?? 'V360-261211-000142'}
        </span>
        . Conservez ce numéro pour suivre l’expédition à Dakar.
      </p>

      <div className="mt-6 rounded-[var(--radius-card)] border border-border bg-bg p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <span className="text-sm font-medium text-ink">Statut actuel</span>
          <Badge tone="accent">Confirmée</Badge>
        </div>
        <dl className="mt-3 flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-secondary">Zone</dt>
            <dd className="text-ink">Dakar — Plateau / Mermoz</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-secondary">Total réglé</dt>
            <dd>
              <Price amountXof={28000} size="sm" />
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
