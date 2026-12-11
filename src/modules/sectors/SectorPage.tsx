import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ProductCard } from '../../components/shared/ProductCard';
import { SeoHead } from '../../components/shared/SeoHead';
import { Button } from '../../components/ui/Button';
import { StateBlock } from '../../components/ui/StateBlock';
import { usePublicProducts } from '../../hooks/useProducts';
import { usePublicSector } from '../../hooks/useSectors';
import { ApiError } from '../../services/api-client';

export function SectorPage() {
  const { slug } = useParams<{ slug: string }>();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const sectorQuery = usePublicSector(slug);
  const productsQuery = usePublicProducts({
    ...(slug ? { sector: slug } : {}),
    ...(selectedCategory !== 'all' ? { category: selectedCategory } : {}),
  });

  if (sectorQuery.isLoading) {
    return <StateBlock kind="loading" title="Chargement du secteur" />;
  }

  if (sectorQuery.isError) {
    const isNotFound = sectorQuery.error instanceof ApiError && sectorQuery.error.status === 404;
    return (
      <StateBlock
        kind={isNotFound ? 'empty' : 'error'}
        title={isNotFound ? 'Secteur introuvable' : 'Impossible de charger le secteur'}
        description={
          isNotFound
            ? 'Ce secteur n’existe pas ou a été désactivé.'
            : 'Vérifiez votre connexion et réessayez.'
        }
        action={
          <Link to="/catalogue">
            <Button variant="secondary">Parcourir le catalogue</Button>
          </Link>
        }
      />
    );
  }

  const sector = sectorQuery.data;
  if (!sector) {
    return null;
  }

  const products = productsQuery.data?.data ?? [];

  return (
    <div className="flex flex-col gap-8">
      <SeoHead
        title={sector.name}
        description={sector.description ?? `Découvrez le secteur ${sector.name} sur Vision 360.`}
      />

      <header className="flex flex-col gap-2 border-b border-border pb-6">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink sm:text-4xl">
          {sector.name}
        </h1>
        {sector.description ? (
          <p className="max-w-2xl text-sm leading-6 text-ink-secondary sm:text-base">
            {sector.description}
          </p>
        ) : null}

        <div
          className="mt-3 flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Catégories"
        >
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
            <div key={cat.id} className="inline-flex items-center gap-1">
              <button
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
              <Link
                to={`/secteurs/${sector.slug}/${cat.slug}`}
                className="text-xs text-ink-muted hover:text-accent-ink"
                aria-label={`Ouvrir la page ${cat.name}`}
              >
                →
              </Link>
            </div>
          ))}
        </div>
      </header>

      {productsQuery.isLoading ? (
        <StateBlock kind="loading" title="Chargement des produits" />
      ) : products.length === 0 ? (
        <StateBlock
          kind="empty"
          title="Aucun article dans cette sélection"
          description="Aucun produit actif n’est encore publié ici."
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
