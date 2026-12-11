import { Check, Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ProductCard } from '../../components/shared/ProductCard';
import { SeoHead } from '../../components/shared/SeoHead';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Price } from '../../components/ui/Price';
import { StateBlock } from '../../components/ui/StateBlock';
import { useAddCartItem } from '../../hooks/useCart';
import { usePublicProduct } from '../../hooks/useProducts';
import { ApiError } from '../../services/api-client';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const productQuery = usePublicProduct(slug);
  const addCartItem = useAddCartItem();
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);

  if (productQuery.isLoading) {
    return <StateBlock kind="loading" title="Chargement de la fiche produit" />;
  }

  if (productQuery.isError) {
    const isNotFound = productQuery.error instanceof ApiError && productQuery.error.status === 404;
    return (
      <StateBlock
        kind={isNotFound ? 'empty' : 'error'}
        title={isNotFound ? 'Produit introuvable' : 'Impossible de charger ce produit'}
        description={
          isNotFound
            ? 'Cet article n’est plus disponible ou appartient à un secteur inactif.'
            : 'Vérifiez votre connexion et réessayez.'
        }
        action={
          <Link to="/catalogue">
            <Button variant="secondary">Retour au catalogue</Button>
          </Link>
        }
      />
    );
  }

  const product = productQuery.data;
  if (!product) {
    return null;
  }

  const variant = product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const availableStock =
    product.type === 'DIGITAL'
      ? 99
      : Math.max(0, (variant?.stock?.onHand ?? 0) - (variant?.stock?.reserved ?? 0));
  const isAvailable = availableStock > 0;
  const cover = product.images[0];
  const attributeEntries = Object.entries(product.attributes ?? {});

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description ?? undefined,
    image: product.images.map((i) => i.url),
    sku: variant?.sku,
    offers: variant
      ? {
          '@type': 'Offer',
          priceCurrency: 'XOF',
          price: variant.priceXof,
          availability: isAvailable
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        }
      : undefined,
  };

  const handleAdd = async () => {
    if (!variant) return;
    setCartError(null);
    try {
      await addCartItem.mutateAsync({ variantId: variant.id, quantity });
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 2500);
    } catch (error) {
      setCartError(
        error instanceof ApiError ? error.message : 'Impossible d’ajouter cet article au panier.',
      );
    }
  };

  return (
    <div className="flex flex-col gap-12">
      <SeoHead
        title={product.name}
        description={product.description ?? `${product.name} sur Vision 360`}
        jsonLd={jsonLd}
      />

      <nav aria-label="Fil d'Ariane" className="text-xs text-ink-muted">
        <Link to="/" className="hover:text-ink">
          Accueil
        </Link>{' '}
        /{' '}
        <Link to={`/secteurs/${product.category.sector.slug}`} className="hover:text-ink">
          {product.category.sector.name}
        </Link>{' '}
        /{' '}
        <Link
          to={`/secteurs/${product.category.sector.slug}/${product.category.slug}`}
          className="hover:text-ink"
        >
          {product.category.name}
        </Link>{' '}
        / <span className="text-ink-secondary">{product.name}</span>
      </nav>

      <section className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-panel)] border border-border bg-raised">
            {cover ? (
              <img src={cover.url} alt={cover.alt} className="h-full w-full object-cover" />
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Badge tone="neutral">{product.category.name}</Badge>
              {product.type === 'DIGITAL' ? <Badge tone="accent">Numérique</Badge> : null}
            </div>
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink sm:text-4xl">
              {product.name}
            </h1>
            {variant ? <Price amountXof={variant.priceXof} size="lg" className="mt-1" /> : null}
          </div>

          {product.description ? (
            <p className="text-sm leading-6 text-ink-secondary">{product.description}</p>
          ) : null}

          <div className="flex flex-col gap-2.5">
            <span className="text-sm font-medium text-ink">Variante</span>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((v) => {
                const selected = v.id === variant?.id;
                const stock =
                  product.type === 'DIGITAL'
                    ? 99
                    : Math.max(0, (v.stock?.onHand ?? 0) - (v.stock?.reserved ?? 0));
                const outOfStock = stock === 0;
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
                    {v.label ?? v.sku}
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
                    ? `${availableStock} en stock`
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
                onClick={() => setQuantity((q) => Math.min(Math.max(1, availableStock), q + 1))}
                className="inline-flex h-full w-10 items-center justify-center text-ink-secondary hover:text-ink cursor-pointer"
              >
                <Plus className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <Button
              size="lg"
              disabled={!isAvailable || addCartItem.isPending}
              onClick={() => void handleAdd()}
              className="flex-1"
            >
              {addedFeedback ? (
                <>
                  <Check className="h-4 w-4" strokeWidth={1.5} />
                  Ajouté au panier
                </>
              ) : addCartItem.isPending ? (
                'Ajout en cours...'
              ) : (
                'Ajouter au panier'
              )}
            </Button>
          </div>

          {cartError ? (
            <p role="alert" className="text-sm text-error">
              {cartError}
            </p>
          ) : null}

          {attributeEntries.length > 0 ? (
            <div className="border-t border-border pt-5">
              <h2 className="text-sm font-medium text-ink">Caractéristiques</h2>
              <dl className="mt-3 divide-y divide-border text-sm">
                {attributeEntries.map(([key, value]) => (
                  <div key={key} className="flex justify-between py-2.5">
                    <dt className="text-ink-secondary">{key}</dt>
                    <dd className="font-medium text-ink">{String(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>
      </section>

      {product.similar.length > 0 ? (
        <section className="flex flex-col gap-4 border-t border-border pt-10">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-normal text-ink">
            Dans le même secteur
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {product.similar.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
