import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ProductCard } from '../../components/shared/ProductCard';
import { Button } from '../../components/ui/Button';
import { StateBlock } from '../../components/ui/StateBlock';
import { DEMO_PRODUCTS, DEMO_SECTORS } from '../../lib/demo-data';

export function SectorPage() {
  const { slug } = useParams<{ slug: string }>();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const sector = DEMO_SECTORS.find((s) => s.slug === slug);

  if (!sector) {
    return (
      <StateBlock
        kind="empty"
        title="Secteur introuvable"
        description="Ce secteur n’existe pas ou n’est plus actif."
        action={
          <Link to="/catalogue">
            <Button variant="secondary">Parcourir le catalogue</Button>
          </Link>
        }
      />
    );
  }

  const products = DEMO_PRODUCTS.filter(
    (p) =>
      p.sectorSlug === sector.slug &&
      (selectedCategory === 'all' || p.categorySlug === selectedCategory),
  );

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2 border-b border-border pb-6">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink sm:text-4xl">
          {sector.name}
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-ink-secondary sm:text-base">
          {sector.summary}
        </p>

        <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Catégories">
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={[
              'h-9 rounded-[var(--radius-control)] px-3 text-sm font-medium transition-colors duration-150 cursor-pointer',
              selectedCategory === 'all'
                ? 'border-b-2 border-accent bg-surface text-ink'
                : 'text-ink-secondary hover:bg-raised hover:text-ink',
            ].join(' ')}
          >
            Toutes les catégories
          </button>
          {sector.categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat.slug}
              onClick={() => setSelectedCategory(cat.slug)}
              className={[
                'h-9 rounded-[var(--radius-control)] px-3 text-sm font-medium transition-colors duration-150 cursor-pointer',
                selectedCategory === cat.slug
                  ? 'border-b-2 border-accent bg-surface text-ink'
                  : 'text-ink-secondary hover:bg-raised hover:text-ink',
              ].join(' ')}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </header>

      {products.length === 0 ? (
        <StateBlock
          kind="empty"
          title="Aucun article dans cette catégorie"
          description="Essayez une autre catégorie ou explorez l’ensemble du catalogue."
          action={
            <Button variant="secondary" onClick={() => setSelectedCategory('all')}>
              Afficher tout le secteur
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
