import { ArrowRight, Minus, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Price } from '../../components/ui/Price';
import { StateBlock } from '../../components/ui/StateBlock';
import { DEMO_PRODUCTS } from '../../lib/demo-data';

interface DemoCartLine {
  productId: string;
  slug: string;
  name: string;
  variantLabel: string;
  priceXof: number;
  quantity: number;
}

const INITIAL_CART: DemoCartLine[] = [
  {
    productId: DEMO_PRODUCTS[0]?.id ?? 'demo-p1',
    slug: DEMO_PRODUCTS[0]?.slug ?? 'chemise-coton-tisse-dakar',
    name: DEMO_PRODUCTS[0]?.name ?? 'Chemise en coton tissé',
    variantLabel: DEMO_PRODUCTS[0]?.variants[0]?.label ?? 'Sable — Taille M',
    priceXof: DEMO_PRODUCTS[0]?.variants[0]?.priceXof ?? 18500,
    quantity: 1,
  },
  {
    productId: DEMO_PRODUCTS[4]?.id ?? 'demo-p5',
    slug: DEMO_PRODUCTS[4]?.slug ?? 'guide-gestion-budget-pme-senegal',
    name: DEMO_PRODUCTS[4]?.name ?? 'Guide pratique de gestion PME (PDF)',
    variantLabel: DEMO_PRODUCTS[4]?.variants[0]?.label ?? 'Édition numérique complète',
    priceXof: DEMO_PRODUCTS[4]?.variants[0]?.priceXof ?? 7500,
    quantity: 1,
  },
];

export function CartPage() {
  const [lines, setLines] = useState<DemoCartLine[]>(INITIAL_CART);

  const subtotal = lines.reduce((sum, item) => sum + item.priceXof * item.quantity, 0);

  const updateQty = (productId: string, delta: number) => {
    setLines((prev) =>
      prev
        .map((line) =>
          line.productId === productId ? { ...line, quantity: line.quantity + delta } : line,
        )
        .filter((line) => line.quantity > 0),
    );
  };

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-2xl">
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

  return (
    <div className="flex flex-col gap-8">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink sm:text-4xl">
        Panier
      </h1>

      <div className="grid gap-8 lg:grid-cols-12">
        <section className="flex flex-col divide-y divide-border rounded-[var(--radius-card)] border border-border bg-surface lg:col-span-8">
          {lines.map((line) => (
            <div
              key={line.productId}
              className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex flex-col gap-1">
                <Link
                  to={`/produits/${line.slug}`}
                  className="text-base font-medium text-ink hover:text-accent-ink"
                >
                  {line.name}
                </Link>
                <span className="text-[13px] text-ink-secondary">{line.variantLabel}</span>
                <Price amountXof={line.priceXof} size="sm" className="mt-1 text-ink-secondary" />
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex h-9 items-center rounded-[var(--radius-control)] border border-border-strong bg-bg">
                  <button
                    type="button"
                    aria-label={`Diminuer ${line.name}`}
                    onClick={() => updateQty(line.productId, -1)}
                    className="inline-flex h-full w-9 items-center justify-center text-ink-secondary hover:text-ink cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                  <span className="w-8 text-center text-sm font-medium tabular-nums">
                    {line.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Augmenter ${line.name}`}
                    onClick={() => updateQty(line.productId, 1)}
                    className="inline-flex h-full w-9 items-center justify-center text-ink-secondary hover:text-ink cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </div>

                <Price
                  amountXof={line.priceXof * line.quantity}
                  size="md"
                  className="w-28 text-right"
                />

                <button
                  type="button"
                  aria-label={`Retirer ${line.name}`}
                  onClick={() => updateQty(line.productId, -line.quantity)}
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
                <Price amountXof={subtotal} size="sm" />
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-secondary">Livraison Dakar</dt>
              <dd className="text-ink-muted">Calculée à l’étape suivante</dd>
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
