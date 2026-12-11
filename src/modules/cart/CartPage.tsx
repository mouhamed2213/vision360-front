import { ArrowRight, Minus, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../../components/shared/SeoHead';
import { Button } from '../../components/ui/Button';
import { Price } from '../../components/ui/Price';
import { StateBlock } from '../../components/ui/StateBlock';
import { useCart, useClearCart, useRemoveCartItem, useUpdateCartItem } from '../../hooks/useCart';
import { ApiError } from '../../services/api-client';

export function CartPage() {
  const cartQuery = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const clearCart = useClearCart();
  const [actionError, setActionError] = useState<string | null>(null);

  if (cartQuery.isLoading) {
    return <StateBlock kind="loading" title="Chargement du panier" />;
  }

  if (cartQuery.isError) {
    return (
      <StateBlock
        kind="error"
        title="Impossible de charger votre panier"
        description="Vérifiez votre connexion et réessayez."
        action={
          <Button variant="secondary" onClick={() => void cartQuery.refetch()}>
            Réessayer
          </Button>
        }
      />
    );
  }

  const cart = cartQuery.data;
  const lines = cart?.items ?? [];

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-2xl">
        <SeoHead title="Panier" />
        <StateBlock
          kind="empty"
          title="Votre panier est vide"
          description="Ajoutez un produit du catalogue pour commencer votre commande."
          action={
            <Link to="/catalogue">
              <Button>Explorer le catalogue</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const handleQtyChange = async (itemId: string, nextQty: number) => {
    setActionError(null);
    try {
      await updateItem.mutateAsync({ itemId, quantity: nextQty });
    } catch (error) {
      setActionError(error instanceof ApiError ? error.message : 'Mise à jour impossible.');
    }
  };

  const handleRemove = async (itemId: string) => {
    setActionError(null);
    try {
      await removeItem.mutateAsync(itemId);
    } catch (error) {
      setActionError(error instanceof ApiError ? error.message : 'Suppression impossible.');
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <SeoHead title="Panier" />

      <div className="flex items-baseline justify-between gap-4">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink sm:text-4xl">
          Panier
        </h1>
        <Button
          variant="ghost"
          size="sm"
          disabled={clearCart.isPending}
          onClick={() => void clearCart.mutateAsync()}
        >
          Vider le panier
        </Button>
      </div>

      {actionError ? (
        <div
          role="alert"
          className="rounded-[var(--radius-control)] bg-error-soft px-4 py-3 text-sm text-error"
        >
          {actionError}
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-12">
        <section className="flex flex-col divide-y divide-border rounded-[var(--radius-card)] border border-border bg-surface lg:col-span-8">
          {lines.map((line) => (
            <div
              key={line.id}
              className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex flex-col gap-1">
                <Link
                  to={`/produits/${line.productSlug}`}
                  className="text-base font-medium text-ink hover:text-accent-ink"
                >
                  {line.productName}
                </Link>
                <span className="text-[13px] text-ink-secondary">
                  {line.variantLabel ?? line.sku}
                </span>
                <Price
                  amountXof={line.unitPriceXof}
                  size="sm"
                  className="mt-1 text-ink-secondary"
                />
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex h-9 items-center rounded-[var(--radius-control)] border border-border-strong bg-bg">
                  <button
                    type="button"
                    aria-label={`Diminuer ${line.productName}`}
                    disabled={updateItem.isPending}
                    onClick={() => void handleQtyChange(line.id, line.quantity - 1)}
                    className="inline-flex h-full w-9 items-center justify-center text-ink-secondary hover:text-ink cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                  <span className="w-8 text-center text-sm font-medium tabular-nums">
                    {line.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Augmenter ${line.productName}`}
                    disabled={updateItem.isPending}
                    onClick={() => void handleQtyChange(line.id, line.quantity + 1)}
                    className="inline-flex h-full w-9 items-center justify-center text-ink-secondary hover:text-ink cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </div>

                <Price amountXof={line.lineTotalXof} size="md" className="w-28 text-right" />

                <button
                  type="button"
                  aria-label={`Retirer ${line.productName}`}
                  disabled={removeItem.isPending}
                  onClick={() => void handleRemove(line.id)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] text-ink-muted hover:bg-raised hover:text-error cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ))}
        </section>

        <aside className="flex flex-col gap-5 rounded-[var(--radius-card)] border border-border bg-surface p-6 lg:col-span-4 lg:self-start">
          <h2 className="text-base font-medium text-ink">Récapitulatif</h2>
          <dl className="flex flex-col gap-3 border-y border-border py-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-secondary">Sous-total</dt>
              <dd>
                <Price amountXof={cart?.subtotalXof ?? 0} size="sm" />
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-secondary">Livraison Dakar</dt>
              <dd className="text-ink-muted">
                {cart?.requiresShipping ? 'Calculée à l’étape suivante' : 'Aucune (numérique)'}
              </dd>
            </div>
          </dl>

          <Link to="/checkout">
            <Button size="lg" fullWidth>
              Passer la commande
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Button>
          </Link>
        </aside>
      </div>
    </div>
  );
}
