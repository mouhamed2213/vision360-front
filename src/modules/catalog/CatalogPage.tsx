import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ProductCard } from '../../components/shared/ProductCard';
import { Button } from '../../components/ui/Button';
import { StateBlock } from '../../components/ui/StateBlock';
import { DEMO_PRODUCTS, DEMO_SECTORS } from '../../lib/demo-data';

type SortOption = 'default' | 'price-asc' | 'price-desc';

export function CatalogPage() {
  const [query, setQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'PHYSICAL' | 'DIGITAL'>('all');
  const [sort, setSort] = useState<SortOption>('default');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = DEMO_PRODUCTS.filter((p) => {
      if (sectorFilter !== 'all' && p.sectorSlug !== sectorFilter) return false;
      if (typeFilter !== 'all' && p.type !== typeFilter) return false;
      if (q && !`${p.name} ${p.shortDescription} ${p.categoryName}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    if (sort === 'price-asc') {
      return [...list].sort(
        (a, b) =>
          Math.min(...a.variants.map((v) => v.priceXof)) -
          Math.min(...b.variants.map((v) => v.priceXof)),
      );
    }
    if (sort === 'price-desc') {
      return [...list].sort(
        (a, b) =>
          Math.min(...b.variants.map((v) => v.priceXof)) -
          Math.min(...a.variants.map((v) => v.priceXof)),
      );
    }
    return list;
  }, [query, sectorFilter, typeFilter, sort]);

  const resetFilters = () => {
    setQuery('');
    setSectorFilter('all');
    setTypeFilter('all');
    setSort('default');
  };

  const filterControls = (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">Secteur</span>
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => setSectorFilter('all')}
            className={[
              'flex h-9 items-center rounded-[var(--radius-control)] px-3 text-left text-sm cursor-pointer',
              sectorFilter === 'all'
                ? 'border-l-[3px] border-accent bg-raised font-medium text-ink'
                : 'text-ink-secondary hover:bg-raised',
            ].join(' ')}
          >
            Tous les secteurs
          </button>
          {DEMO_SECTORS.map((s) => (
            <button
              key={s.slug}
              type="button"
              onClick={() => setSectorFilter(s.slug)}
              className={[
                'flex h-9 items-center rounded-[var(--radius-control)] px-3 text-left text-sm cursor-pointer',
                sectorFilter === s.slug
                  ? 'border-l-[3px] border-accent bg-raised font-medium text-ink'
                  : 'text-ink-secondary hover:bg-raised',
              ].join(' ')}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">Format</span>
        <div className="flex flex-col gap-1">
          {[
            { id: 'all', label: 'Tous' },
            { id: 'PHYSICAL', label: 'Livraison physique' },
            { id: 'DIGITAL', label: 'Téléchargement numérique' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTypeFilter(item.id as 'all' | 'PHYSICAL' | 'DIGITAL')}
              className={[
                'flex h-9 items-center rounded-[var(--radius-control)] px-3 text-left text-sm cursor-pointer',
                typeFilter === item.id
                  ? 'border-l-[3px] border-accent bg-raised font-medium text-ink'
                  : 'text-ink-secondary hover:bg-raised',
              ].join(' ')}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink sm:text-4xl">
            Catalogue
          </h1>
          <p className="mt-1 text-sm text-ink-secondary tabular-nums">
            {filteredProducts.length} article{filteredProducts.length > 1 ? 's' : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un article"
              aria-label="Rechercher un article"
              className="h-10 w-full rounded-[var(--radius-control)] border border-border-strong bg-surface pr-3 pl-9 text-sm text-ink placeholder:text-ink-muted"
            />
          </div>

          <select
            aria-label="Trier les produits"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="h-10 rounded-[var(--radius-control)] border border-border-strong bg-surface px-3 text-sm text-ink"
          >
            <option value="default">Pertinence</option>
            <option value="price-asc">Prix croissant</option>
            <option value="price-desc">Prix décroissant</option>
          </select>

          <Button
            variant="secondary"
            size="md"
            className="lg:hidden"
            onClick={() => setDrawerOpen(true)}
          >
            <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} />
            Filtres
          </Button>
        </div>
      </header>

      {drawerOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filtres du catalogue"
          className="fixed inset-0 z-40 flex bg-ink/30 lg:hidden"
        >
          <div className="flex h-full w-80 max-w-full flex-col justify-between bg-surface p-6 shadow-[var(--shadow-float)]">
            <div>
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-base font-medium text-ink">Filtres</h2>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Fermer les filtres"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] text-ink-secondary hover:bg-raised"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
              {filterControls}
            </div>
            <div className="flex gap-2 border-t border-border pt-4">
              <Button variant="secondary" fullWidth onClick={resetFilters}>
                Réinitialiser
              </Button>
              <Button fullWidth onClick={() => setDrawerOpen(false)}>
                Appliquer
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">{filterControls}</aside>

        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <StateBlock
              kind="empty"
              title="Aucun résultat"
              description="Aucun produit ne correspond à votre recherche ou aux filtres actifs."
              action={
                <Button variant="secondary" onClick={resetFilters}>
                  Réinitialiser les filtres
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
