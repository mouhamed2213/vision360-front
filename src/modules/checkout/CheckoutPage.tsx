import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SeoHead } from '../../components/shared/SeoHead';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Price } from '../../components/ui/Price';
import { StateBlock } from '../../components/ui/StateBlock';
import { useCart } from '../../hooks/useCart';
import { formatXof } from '../../lib/format';
import { ApiError } from '../../services/api-client';
import { ordersService, type PaymentMethod } from '../../services/orders.service';
import { paymentsService } from '../../services/payments.service';

export function CheckoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const cartQuery = useCart();
  const zonesQuery = useQuery({
    queryKey: ['delivery-zones'],
    queryFn: () => ordersService.listPublicZones(),
  });
  const paymentMethodsQuery = useQuery({
    queryKey: ['payment-methods'],
    queryFn: () => paymentsService.getPublicMethods(),
  });

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [selectedZoneId, setSelectedZoneId] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [landmark, setLandmark] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const availableOptions = useMemo(() => {
    const methods = paymentMethodsQuery.data;
    const requiresShipping = cartQuery.data?.requiresShipping ?? true;
    const list: Array<{
      id: PaymentMethod;
      title: string;
      desc: string;
      disabled: boolean;
    }> = [];

    if (methods?.waveEnabled ?? true) {
      list.push({
        id: 'WAVE',
        title: methods?.paymentMode === 'live' ? 'Wave' : 'Wave (simulé)',
        desc: 'Réservation du stock pendant 15 minutes.',
        disabled: false,
      });
    }
    if (methods?.orangeMoneyEnabled ?? true) {
      list.push({
        id: 'ORANGE_MONEY',
        title: methods?.paymentMode === 'live' ? 'Orange Money' : 'Orange Money (simulé)',
        desc: 'Réservation du stock pendant 15 minutes.',
        disabled: false,
      });
    }
    if (methods?.cashOnDeliveryEnabled ?? true) {
      list.push({
        id: 'CASH_ON_DELIVERY',
        title: 'Paiement à la livraison',
        desc: 'Réglez au livreur à Dakar (articles physiques uniquement).',
        disabled: !requiresShipping,
      });
    }
    return list;
  }, [paymentMethodsQuery.data, cartQuery.data?.requiresShipping]);

  const effectivePaymentMethod: PaymentMethod | null = useMemo(() => {
    const selectable = availableOptions.filter((opt) => !opt.disabled);
    if (selectedMethod && selectable.some((opt) => opt.id === selectedMethod)) {
      return selectedMethod;
    }
    return selectable[0]?.id ?? null;
  }, [availableOptions, selectedMethod]);

  const createOrderMutation = useMutation({
    mutationFn: () => {
      const cart = cartQuery.data;
      const zones = zonesQuery.data ?? [];
      const effectiveZoneId = selectedZoneId || zones[0]?.id;
      const methodToUse = effectivePaymentMethod ?? 'CASH_ON_DELIVERY';

      return ordersService.createOrder({
        contactName: contactName.trim(),
        contactEmail: contactEmail.trim(),
        contactPhone: contactPhone.trim(),
        paymentMethod: methodToUse,
        ...(cart?.requiresShipping && effectiveZoneId
          ? {
              zoneId: effectiveZoneId,
              shippingAddress: {
                line: addressLine.trim(),
                ...(landmark.trim() ? { landmark: landmark.trim() } : {}),
              },
            }
          : {}),
      });
    },
    onSuccess: async ({ order, guestAccessToken }) => {
      await queryClient.invalidateQueries({ queryKey: ['cart'] });
      const qs = guestAccessToken ? `?token=${encodeURIComponent(guestAccessToken)}` : '';
      navigate(`/commandes/${encodeURIComponent(order.reference)}${qs}`);
    },
    onError: (err) => {
      setSubmitError(
        err instanceof ApiError ? err.message : 'Impossible de finaliser la commande.',
      );
    },
  });

  if (cartQuery.isLoading || zonesQuery.isLoading || paymentMethodsQuery.isLoading) {
    return <StateBlock kind="loading" title="Préparation du checkout" />;
  }

  const cart = cartQuery.data;
  const zones = zonesQuery.data ?? [];

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl">
        <SeoHead title="Checkout" />
        <StateBlock
          kind="empty"
          title="Votre panier est vide"
          description="Ajoutez des articles avant de passer commande."
          action={
            <Link to="/catalogue">
              <Button>Explorer le catalogue</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const activeZone = zones.find((z) => z.id === selectedZoneId) ?? zones[0];
  const shippingFeeXof = cart.requiresShipping ? (activeZone?.feeXof ?? 0) : 0;
  const totalXof = cart.subtotalXof + shippingFeeXof;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    createOrderMutation.mutate();
  };

  return (
    <div className="flex flex-col gap-8">
      <SeoHead title="Finaliser la commande" />

      <header>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink sm:text-4xl">
          Finaliser la commande
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Commande invité activée par défaut. Aucun compte obligatoire.
        </p>
      </header>

      {submitError ? (
        <div
          role="alert"
          className="rounded-[var(--radius-control)] bg-error-soft px-4 py-3 text-sm text-error"
        >
          {submitError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <section className="rounded-[var(--radius-card)] border border-border bg-surface p-6">
            <h2 className="text-base font-medium text-ink">1. Coordonnées</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input
                label="Nom complet"
                required
                placeholder="Fatou Ndiaye"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
              />
              <Input
                label="Téléphone"
                type="tel"
                required
                placeholder="+221 77 000 00 00"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
              />
              <div className="sm:col-span-2">
                <Input
                  label="Adresse e-mail"
                  type="email"
                  required
                  placeholder="nom@exemple.sn"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  hint="Utilisée pour le reçu et vos liens de téléchargement"
                />
              </div>
            </div>
          </section>

          {cart.requiresShipping ? (
            <section className="rounded-[var(--radius-card)] border border-border bg-surface p-6">
              <h2 className="text-base font-medium text-ink">2. Livraison à Dakar</h2>
              <div className="mt-4 flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="delivery-zone" className="text-sm font-medium text-ink">
                    Zone de livraison
                  </label>
                  <select
                    id="delivery-zone"
                    value={activeZone?.id ?? ''}
                    onChange={(e) => setSelectedZoneId(e.target.value)}
                    className="h-11 rounded-[var(--radius-control)] border border-border-strong bg-surface px-3 text-sm text-ink"
                  >
                    {zones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name} ({formatXof(z.feeXof)})
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  label="Adresse précise"
                  required
                  placeholder="Rue, quartier, immeuble"
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                />
                <Input
                  label="Point de repère (facultatif)"
                  placeholder="Près de la boulangerie..."
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                />
              </div>
            </section>
          ) : null}

          <section className="rounded-[var(--radius-card)] border border-border bg-surface p-6">
            <h2 className="text-base font-medium text-ink">
              {cart.requiresShipping ? '3.' : '2.'} Moyen de paiement
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              {paymentMethodsQuery.data?.waveEnabled || paymentMethodsQuery.data?.orangeMoneyEnabled
                ? paymentMethodsQuery.data?.paymentMode === 'live'
                  ? 'Choisissez votre moyen de paiement.'
                  : 'Wave et Orange Money fonctionnent en mode simulé durant le MVP.'
                : 'Seul le paiement à la livraison est actuellement proposé.'}
            </p>
            {effectivePaymentMethod === null ? (
              <div
                role="alert"
                className="mt-4 rounded-[var(--radius-control)] bg-error-soft px-4 py-3 text-sm text-error"
              >
                Aucun moyen de paiement en ligne n’est disponible pour une commande uniquement
                numérique.
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-2.5" role="radiogroup" aria-label="Paiement">
                {availableOptions.map((option) => {
                  const selected = effectivePaymentMethod === option.id;
                  return (
                    <label
                      key={option.id}
                      className={[
                        'flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] border p-4 transition-colors duration-150',
                        option.disabled ? 'cursor-not-allowed opacity-45' : '',
                        selected
                          ? 'border-accent bg-accent-soft/50'
                          : 'border-border-strong bg-bg/50 hover:bg-raised',
                      ].join(' ')}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={option.id}
                        checked={selected}
                        disabled={option.disabled}
                        onChange={() => setSelectedMethod(option.id)}
                        className="mt-1 accent-[var(--color-accent)]"
                      />
                      <div>
                        <span className="block text-sm font-medium text-ink">{option.title}</span>
                        <span className="block text-xs text-ink-secondary">{option.desc}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-[var(--radius-panel)] border border-border-strong bg-surface p-6 shadow-[var(--shadow-xs)]">
            <div className="flex items-baseline justify-between border-b border-dashed border-border-strong pb-4">
              <h2 className="text-base font-medium text-ink">Ticket de commande</h2>
              <span className="text-xs text-ink-muted tabular-nums">
                {cart.itemCount} article{cart.itemCount > 1 ? 's' : ''}
              </span>
            </div>

            <ul className="divide-y divide-border py-3 text-sm">
              {cart.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-4 py-2.5">
                  <span className="text-ink-secondary">
                    {item.quantity} × {item.productName}
                    {item.variantLabel ? ` (${item.variantLabel})` : ''}
                  </span>
                  <Price amountXof={item.lineTotalXof} size="sm" />
                </li>
              ))}
            </ul>

            <dl className="flex flex-col gap-2 border-t border-dashed border-border-strong pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-secondary">Sous-total</dt>
                <dd>
                  <Price amountXof={cart.subtotalXof} size="sm" />
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-secondary">
                  Livraison {cart.requiresShipping && activeZone ? `(${activeZone.name})` : ''}
                </dt>
                <dd>
                  <Price amountXof={shippingFeeXof} size="sm" />
                </dd>
              </div>
              <div className="mt-2 flex items-baseline justify-between border-t border-border pt-3">
                <dt className="text-base font-medium text-ink">Total à payer</dt>
                <dd>
                  <Price amountXof={totalXof} size="lg" />
                </dd>
              </div>
            </dl>

            <Button
              type="submit"
              size="lg"
              fullWidth
              disabled={createOrderMutation.isPending || effectivePaymentMethod === null}
              className="mt-6"
            >
              {createOrderMutation.isPending ? 'Validation en cours...' : 'Confirmer la commande'}
            </Button>
          </div>
        </aside>
      </form>
    </div>
  );
}
