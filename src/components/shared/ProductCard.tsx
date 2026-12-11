import { Link } from 'react-router-dom';
import type { DemoProduct } from '../../lib/demo-data';
import { Badge } from '../ui/Badge';
import { Price } from '../ui/Price';

export interface ProductCardProps {
  product: DemoProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const minPrice = Math.min(...product.variants.map((v) => v.priceXof));
  const totalStock = product.variants.reduce((acc, v) => acc + v.stockAvailable, 0);

  return (
    <article className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface transition-colors duration-150 hover:border-border-strong">
      <Link to={`/produits/${product.slug}`} className="flex flex-1 flex-col">
        <div
          role="img"
          aria-label={product.imageAlt}
          style={{ backgroundColor: product.toneHex }}
          className="relative flex aspect-[4/3] items-end justify-between p-4"
        >
          <span className="rounded-[var(--radius-tag)] bg-surface/90 px-2 py-0.5 text-xs text-ink-secondary">
            {product.categoryName}
          </span>
          {product.type === 'DIGITAL' ? <Badge tone="accent">Numérique</Badge> : null}
        </div>

        <div className="flex flex-1 flex-col justify-between gap-4 p-4">
          <div className="flex flex-col gap-1.5">
            <h3 className="text-[15px] font-medium text-ink group-hover:text-accent-ink">
              {product.name}
            </h3>
            <p className="line-clamp-2 text-[13px] leading-5 text-ink-secondary">
              {product.shortDescription}
            </p>
          </div>

          <div className="flex items-baseline justify-between border-t border-border pt-3">
            <Price amountXof={minPrice} size="md" />
            <span className="text-xs text-ink-muted">
              {product.type === 'DIGITAL'
                ? 'Accès immédiat'
                : totalStock > 0
                  ? 'En stock'
                  : 'Rupture'}
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
