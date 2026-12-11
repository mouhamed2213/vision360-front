import { ArrowRight, Download, ShieldCheck, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../../components/shared/ProductCard';
import { SeoHead } from '../../components/shared/SeoHead';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Price } from '../../components/ui/Price';
import { StateBlock } from '../../components/ui/StateBlock';
import { usePublicProducts } from '../../hooks/useProducts';
import { usePublicSectors } from '../../hooks/useSectors';

export function HomePage() {
  const sectorsQuery = usePublicSectors();
  const featuredQuery = usePublicProducts({ featured: true, pageSize: 4 });
  const sectors = sectorsQuery.data ?? [];
  const featured = featuredQuery.data?.data ?? [];
  const heroProduct = featured[0];
  const heroPrice = heroProduct?.variants[0]?.priceXof ?? 0;

  return (
    <div className="flex flex-col gap-14 sm:gap-16">
      <SeoHead
        title="Accueil"
        description="Boutique multi-secteurs au Sénégal. Prix en FCFA, livraison à Dakar et produits numériques immédiats."
      />

      <section className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col items-start gap-5 lg:col-span-7">
          <Badge tone="neutral">Dakar · Prix en FCFA</Badge>
          <h1 className="font-[family-name:var(--font-display)] text-4xl leading-[1.06] font-normal tracking-[-0.02em] text-ink sm:text-5xl lg:text-[56px]">
            Quatre univers du quotidien, livrés à Dakar sans détour
          </h1>
          <p className="max-w-xl text-base leading-7 text-ink-secondary sm:text-lg">
            Mode, maison, high-tech et alimentation réunis dans une seule boutique. Commandez en
            invité, payez à la livraison ou par mobile money.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link to="/catalogue">
              <Button size="lg">
                Explorer le catalogue
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Button>
            </Link>
            {sectors[0] ? (
              <Link
                to={`/secteurs/${sectors[0].slug}`}
                className="inline-flex h-12 items-center px-3 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:text-ink"
              >
                Voir les secteurs
              </Link>
            ) : null}
          </div>
        </div>

        {heroProduct ? (
          <div className="lg:col-span-5">
            <Link
              to={`/produits/${heroProduct.slug}`}
              className="block overflow-hidden rounded-[var(--radius-panel)] border border-border bg-surface shadow-[var(--shadow-float)] transition-colors duration-150 hover:border-border-strong"
            >
              <div className="relative flex aspect-[4/3] items-end overflow-hidden bg-raised p-5">
                {heroProduct.images[0] ? (
                  <img
                    src={heroProduct.images[0].url}
                    alt={heroProduct.images[0].alt}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : null}
                <span className="relative z-10 rounded-[var(--radius-tag)] bg-surface/95 px-2.5 py-1 text-xs font-medium text-ink">
                  Sélection mise en avant
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 p-5">
                <div>
                  <p className="text-base font-medium text-ink">{heroProduct.name}</p>
                  {heroProduct.description ? (
                    <p className="mt-0.5 line-clamp-1 text-[13px] text-ink-secondary">
                      {heroProduct.description}
                    </p>
                  ) : null}
                </div>
                <Price amountXof={heroPrice} size="md" className="shrink-0" />
              </div>
            </Link>
          </div>
        ) : null}
      </section>

      <section aria-labelledby="sectors-heading" className="flex flex-col gap-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="sectors-heading"
            className="font-[family-name:var(--font-display)] text-2xl font-normal text-ink sm:text-3xl"
          >
            Parcourir par secteur
          </h2>
          <Link to="/catalogue" className="text-sm font-medium text-accent-ink hover:underline">
            Tout voir
          </Link>
        </div>

        {sectorsQuery.isLoading ? (
          <StateBlock kind="loading" title="Chargement des secteurs" />
        ) : sectorsQuery.isError ? (
          <StateBlock
            kind="error"
            title="Secteurs indisponibles"
            description="L’API backend ne répond pas pour le moment."
            action={
              <Button variant="secondary" onClick={() => void sectorsQuery.refetch()}>
                Réessayer
              </Button>
            }
          />
        ) : sectors.length === 0 ? (
          <StateBlock
            kind="empty"
            title="Aucun secteur actif"
            description="Créez et activez un secteur depuis l’administration."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {sectors.map((sector) => (
              <Link
                key={sector.slug}
                to={`/secteurs/${sector.slug}`}
                className="flex flex-col justify-between gap-4 rounded-[var(--radius-card)] border border-border bg-surface p-5 transition-colors duration-150 hover:border-border-strong"
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="h-4 w-[3px] rounded-full bg-accent" aria-hidden="true" />
                    <h3 className="text-base font-medium text-ink">{sector.name}</h3>
                  </div>
                  {sector.description ? (
                    <p className="text-[13px] leading-5 text-ink-secondary">{sector.description}</p>
                  ) : null}
                </div>
                <span className="text-xs text-ink-muted">
                  {sector.categories.length > 0
                    ? sector.categories.map((c) => c.name).join(' · ')
                    : 'Voir le secteur'}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="featured-heading" className="flex flex-col gap-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="featured-heading"
            className="font-[family-name:var(--font-display)] text-2xl font-normal text-ink sm:text-3xl"
          >
            Articles mis en avant
          </h2>
          <Link to="/catalogue" className="text-sm font-medium text-accent-ink hover:underline">
            Voir le catalogue
          </Link>
        </div>

        {featuredQuery.isLoading ? (
          <StateBlock kind="loading" title="Chargement des articles mis en avant" />
        ) : featuredQuery.isError ? (
          <StateBlock
            kind="error"
            title="Catalogue indisponible"
            description="Impossible de charger les articles mis en avant."
          />
        ) : featured.length === 0 ? (
          <StateBlock
            kind="empty"
            title="Aucun article mis en avant"
            description="Marquez des produits comme mis en avant depuis l’administration."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-4 border-t border-border pt-10 sm:grid-cols-3">
        <div className="flex items-start gap-3">
          <Truck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-ink-muted" strokeWidth={1.5} />
          <div>
            <h3 className="text-sm font-medium text-ink">Livraison à Dakar</h3>
            <p className="mt-1 text-[13px] text-ink-secondary">
              Frais affichés avant validation selon votre zone de livraison.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <ShieldCheck
            className="mt-0.5 h-[18px] w-[18px] shrink-0 text-ink-muted"
            strokeWidth={1.5}
          />
          <div>
            <h3 className="text-sm font-medium text-ink">Paiement flexible</h3>
            <p className="mt-1 text-[13px] text-ink-secondary">
              Paiement à la livraison, Wave et Orange Money (simulés au MVP).
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Download
            className="mt-0.5 h-[18px] w-[18px] shrink-0 text-ink-muted"
            strokeWidth={1.5}
          />
          <div>
            <h3 className="text-sm font-medium text-ink">Produits numériques</h3>
            <p className="mt-1 text-[13px] text-ink-secondary">
              Téléchargement sécurisé immédiatement après confirmation du paiement.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
