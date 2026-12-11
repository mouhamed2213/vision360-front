import { Link, useParams } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { StateBlock } from '../../components/ui/StateBlock';
import { usePublicCategories, usePublicSector } from '../../hooks/useSectors';
import type { PublicCategoryTree } from '../../services/sectors.service';

function findCategoryInTree(
  nodes: PublicCategoryTree[],
  slug: string,
): PublicCategoryTree | undefined {
  for (const node of nodes) {
    if (node.slug === slug) {
      return node;
    }
    const found = findCategoryInTree(node.children, slug);
    if (found) {
      return found;
    }
  }
  return undefined;
}

export function CategoryPage() {
  const { slug, categorySlug } = useParams<{ slug: string; categorySlug: string }>();
  const sectorQuery = usePublicSector(slug);
  const categoriesQuery = usePublicCategories(slug);

  if (sectorQuery.isLoading || categoriesQuery.isLoading) {
    return <StateBlock kind="loading" title="Chargement de la catégorie" />;
  }

  if (sectorQuery.isError || categoriesQuery.isError) {
    return (
      <StateBlock
        kind="error"
        title="Impossible de charger cette catégorie"
        description="Vérifiez votre connexion et réessayez."
        action={
          <Button variant="secondary" onClick={() => void categoriesQuery.refetch()}>
            Réessayer
          </Button>
        }
      />
    );
  }

  const sector = sectorQuery.data;
  const category = categorySlug
    ? findCategoryInTree(categoriesQuery.data ?? [], categorySlug)
    : undefined;

  if (!sector || !category) {
    return (
      <StateBlock
        kind="empty"
        title="Catégorie introuvable"
        description="Cette catégorie n’existe pas ou appartient à un secteur désactivé."
        action={
          <Link to="/catalogue">
            <Button variant="secondary">Retour au catalogue</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <nav aria-label="Fil d'Ariane" className="text-xs text-ink-muted">
        <Link to="/" className="hover:text-ink">
          Accueil
        </Link>{' '}
        /{' '}
        <Link to={`/secteurs/${sector.slug}`} className="hover:text-ink">
          {sector.name}
        </Link>{' '}
        / <span className="text-ink-secondary">{category.name}</span>
      </nav>

      <header className="flex flex-col gap-2 border-b border-border pb-6">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink sm:text-4xl">
          {category.name}
        </h1>
        <p className="text-sm text-ink-secondary">Secteur {sector.name}</p>
      </header>

      {category.children.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-ink">Sous-catégories</h2>
          <div className="flex flex-wrap gap-2">
            {category.children.map((child) => (
              <Link
                key={child.id}
                to={`/secteurs/${sector.slug}/${child.slug}`}
                className="inline-flex h-9 items-center rounded-[var(--radius-control)] border border-border-strong bg-surface px-3.5 text-sm text-ink transition-colors duration-150 hover:bg-raised"
              >
                {child.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {category.attributes.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-ink">Filtres disponibles</h2>
          <div className="flex flex-wrap gap-2">
            {category.attributes.map((attr) => (
              <Badge key={attr.id} tone="neutral">
                {attr.label}
                {attr.options && attr.options.length > 0 ? ` (${attr.options.join(', ')})` : ''}
              </Badge>
            ))}
          </div>
        </section>
      ) : null}

      <StateBlock
        kind="empty"
        title="Catalogue produits en cours de connexion"
        description="Les produits de cette catégorie seront affichés ici à l’étape E6 (Catalogue)."
        action={
          <Link to={`/secteurs/${sector.slug}`}>
            <Button variant="secondary">Retour au secteur {sector.name}</Button>
          </Link>
        }
      />
    </div>
  );
}
