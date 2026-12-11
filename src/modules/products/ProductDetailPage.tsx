import { Check, Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ProductCard } from '../../components/shared/ProductCard';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Price } from '../../components/ui/Price';
import { StateBlock } from '../../components/ui/StateBlock';
import { DEMO_PRODUCTS } from '../../lib/demo-data';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = DEMO_PRODUCTS.find((p) => p.slug === slug) ?? DEMO_PRODUCTS[0];

  const [selectedVariantId, setSelectedVariantId] = useState(product?.variants[0]?.id ?? '');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  if (!product) {
    return (
      <StateBlock
        kind="empty"
        title="Produit introuvable"
        description="Cet article n’est plus disponible."
        action={
          <Link to="/catalogue">
            <Button variant="secondary">Retour au catalogue</Button>
          </Link>
        }
      />
    );
  }

  const variant = product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const isAvailable = (variant?.stockAvailable ?? 0) > 0;
  const similar = DEMO_PRODUCTS.filter(
    (p) => p.id !== product.id && p.sectorSlug === product.sectorSlug,
  ).slice(0, 3);

  const handleAdd = () => {
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2500);
  };

  return (
    <div className="flex flex-col gap-12">
      <nav aria-label="Fil d'Ariane" className="text-xs text-ink-muted">
        <Link to="/" className="hover:text-ink">
          Accueil
        </Link>{' '}
        /{' '}
        <Link to={`/secteurs/${product.sectorSlug}`} className="hover:text-ink">
          {product.sectorSlug}
        </Link>{' '}
        / <span className="text-ink-secondary">{product.name}</span>
      </nav>

      <section className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <div
            role="img"
            aria-label={product.imageAlt}
            style={{ backgroundColor: product.toneHex }}
            className="aspect-[4/3] w-full rounded-[var(--radius-panel)] border border-border"
          />
        </div>

        <div className="flex flex-col gap-6 lg:col-span-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Badge tone="neutral">{product.categoryName}</Badge>
              {product.type === 'DIGITAL' ? <Badge tone="accent">Numérique</Badge> : null}
            </div>
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink sm:text-4xl">
              {product.name}
            </h1>
            {variant ? <Price amountXof={variant.priceXof} size="lg" className="mt-1" /> : null}
          </div>

          <p className="text-sm leading-6 text-ink-secondary">{product.description}</p>

          <div className="flex flex-col gap-2.5">
            <span className="text-sm font-medium text-ink">Variante</span>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((v) => {
                const selected = v.id === variant?.id;
                const outOfStock = v.stockAvailable === 0;
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={outOfStock}
                    onClick={() => {
                      setSelectedVariantId(v.id);
                      setQuantity(1);
                    }}
                    className={[
                      'h-10 rounded-[var(--radius-control)] border px-3.5 text-sm transition-colors duration-150 cursor-pointer',
                      selected
                        ? 'border-accent bg-accent-soft font-medium text-accent-ink'
                        : 'border-border-strong bg-surface text-ink hover:bg-raised',
                      outOfStock ? 'cursor-not-allowed opacity-45 line-through' : '',
                    ].join(' ')}
                  >
                    {v.label}
                  </button>
                );
              })}
            </div>
            {variant ? (
              <p className="text-xs text-ink-muted tabular-nums">
                Référence {variant.sku} ·{' '}
                {product.type === 'DIGITAL'
                  ? 'Téléchargement immédiat après paiement'
                  : isAvailable
                    ? `${variant.stockAvailable} en stock`
                    : 'Actuellement en rupture'}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex h-12 items-center rounded-[var(--radius-control)] border border-border-strong bg-surface">
              <button
                type="button"
                aria-label="Diminuer la quantité"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="inline-flex h-full w-10 items-center justify-center text-ink-secondary hover:text-ink cursor-pointer"
              >
                <Minus className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <span className="w-10 text-center text-sm font-medium tabular-nums">{quantity}</span>
              <button
                type="button"
                aria-label="Augmenter la quantité"
                onClick={() => setQuantity((q) => Math.min(variant?.stockAvailable ?? 1, q + 1))}
                className="inline-flex h-full w-10 items-center justify-center text-ink-secondary hover:text-ink cursor-pointer"
              >
                <Plus className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <Button size="lg" disabled={!isAvailable} onClick={handleAdd} className="flex-1">
              {addedFeedback ? (
                <>
                  <Check className="h-4 w-4" strokeWidth={1.5} />
                  Ajouté au panier
                </>
              ) : (
                'Ajouter au panier'
              )}
            </Button>
          </div>

          <div className="border-t border-border pt-5">
            <h2 className="text-sm font-medium text-ink">Caractéristiques</h2>
            <dl className="mt-3 divide-y divide-border text-sm">
              {product.attributes.map((attr) => (
                <div key={attr.label} className="flex justify-between py-2.5">
                  <dt className="text-ink-secondary">{attr.label}</dt>
                  <dd className="font-medium text-ink">{attr.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {similar.length > 0 ? (
        <section className="flex flex-col gap-4 border-t border-border pt-10">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-normal text-ink">
            Dans le même secteur
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
