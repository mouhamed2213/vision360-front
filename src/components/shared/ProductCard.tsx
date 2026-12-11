import { Link } from 'react-router-dom';
import type { PublicProduct } from '../../services/products.service';
import { Badge } from '../ui/Badge';
import { Price } from '../ui/Price';

export interface ProductCardProps {
  product: PublicProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const minPrice =
    product.variants.length > 0 ? Math.min(...product.variants.map((v) => v.priceXof)) : 0;
  const totalAvailable = product.variants.reduce(
    (acc, v) => acc + Math.max(0, (v.stock?.onHand ?? 0) - (v.stock?.reserved ?? 0)),
    0,
  );
  const cover = product.images[0];

  return (
    <article className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface transition-colors duration-150 hover:border-border-strong">
      <Link to={`/produits/${product.slug}`} className="flex flex-1 flex-col">
        <div className="relative flex aspect-[4/3] items-end justify-between overflow-hidden bg-raised p-4">
          {cover ? (
            <img
              src={cover.url}
              alt={cover.alt}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : null}
          <span className="relative z-10 rounded-[var(--radius-tag)] bg-surface/95 px-2 py-0.5 text-xs text-ink-secondary">
            {product.category.name}
          </span>
          {product.type === 'DIGITAL' ? (
            <Badge tone="accent" className="relative z-10">
              Numérique
            </Badge>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col justify-between gap-4 p-4">
          <div className="flex flex-col gap-1.5">
            <h3 className="text-[15px] font-medium text-ink group-hover:text-accent-ink">
              {product.name}
            </h3>
            {product.description ? (
              <p className="line-clamp-2 text-[13px] leading-5 text-ink-secondary">
                {product.description}
              </p>
            ) : null}
          </div>

          <div className="flex items-baseline justify-between border-t border-border pt-3">
            <Price amountXof={minPrice} size="md" />
            <span className="text-xs text-ink-muted">
              {product.type === 'DIGITAL'
                ? 'Accès immédiat'
                : totalAvailable > 0
                  ? 'En stock'
                  : 'Rupture'}
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
