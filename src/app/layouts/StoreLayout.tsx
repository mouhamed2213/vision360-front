import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { DemoBanner } from '../../components/ui/DemoBanner';
import { useCart } from '../../hooks/useCart';
import { usePublicSectors } from '../../hooks/useSectors';

export function StoreLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: sectors = [] } = usePublicSectors();
  const { data: cart } = useCart();
  const itemCount = cart?.itemCount ?? 0;

  return (
    <div className="flex min-h-screen flex-col bg-bg text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-[var(--radius-control)] focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Aller au contenu principal
      </a>
      <DemoBanner />

      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] text-ink-secondary hover:bg-raised hover:text-ink lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
              ) : (
                <Menu className="h-[18px] w-[18px]" strokeWidth={1.5} />
              )}
            </button>

            <Link
              to="/"
              className="text-[17px] font-semibold tracking-[-0.01em] text-ink"
              onClick={() => setMobileMenuOpen(false)}
            >
              Vision 360
            </Link>

            <nav aria-label="Secteurs" className="hidden items-center gap-1 lg:flex">
              {sectors.map((sector) => (
                <NavLink
                  key={sector.slug}
                  to={`/secteurs/${sector.slug}`}
                  className={({ isActive }) =>
                    [
                      'relative px-3 py-2 text-sm font-medium transition-colors duration-150',
                      isActive ? 'text-ink' : 'text-ink-secondary hover:text-ink',
                    ].join(' ')
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{sector.name}</span>
                      {isActive ? (
                        <span
                          aria-hidden="true"
                          className="absolute right-3 bottom-0 left-3 h-[3px] rounded-full bg-accent"
                        />
                      ) : null}
                    </>
                  )}
                </NavLink>
              ))}
              <NavLink
                to="/catalogue"
                className={({ isActive }) =>
                  [
                    'relative px-3 py-2 text-sm font-medium transition-colors duration-150',
                    isActive ? 'text-ink' : 'text-ink-secondary hover:text-ink',
                  ].join(' ')
                }
              >
                {({ isActive }) => (
                  <>
                    <span>Catalogue</span>
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="absolute right-3 bottom-0 left-3 h-[3px] rounded-full bg-accent"
                      />
                    ) : null}
                  </>
                )}
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/catalogue"
              aria-label="Rechercher dans le catalogue"
              className="inline-flex h-9 items-center gap-2 rounded-[var(--radius-control)] border border-border bg-bg px-3 text-sm text-ink-secondary transition-colors duration-150 hover:border-border-strong hover:text-ink"
            >
              <Search className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
              <span className="hidden sm:inline">Rechercher</span>
            </Link>

            <Link
              to="/panier"
              className="inline-flex h-9 items-center gap-2 rounded-[var(--radius-control)] px-2.5 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:bg-raised hover:text-ink"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
              <span className="hidden sm:inline">Panier</span>
              <span className="tabular-nums text-xs text-ink-muted">{itemCount}</span>
            </Link>

            <Link
              to="/compte"
              className="inline-flex h-9 items-center gap-2 rounded-[var(--radius-control)] px-2.5 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:bg-raised hover:text-ink"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.5} />
              <span className="hidden md:inline">Compte</span>
            </Link>

            <Link
              to="/connexion"
              className="hidden text-sm font-medium text-ink-secondary transition-colors duration-150 hover:text-ink sm:inline-block sm:px-2"
            >
              Connexion
            </Link>
          </div>
        </div>

        {mobileMenuOpen ? (
          <nav
            aria-label="Navigation mobile"
            className="border-t border-border bg-surface px-4 py-4 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {sectors.map((sector) => (
                <NavLink
                  key={sector.slug}
                  to={`/secteurs/${sector.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    [
                      'flex h-10 items-center rounded-[var(--radius-control)] px-3 text-sm font-medium',
                      isActive
                        ? 'border-l-[3px] border-accent bg-raised text-ink'
                        : 'text-ink-secondary hover:bg-raised hover:text-ink',
                    ].join(' ')
                  }
                >
                  {sector.name}
                </NavLink>
              ))}
              <NavLink
                to="/catalogue"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-10 items-center rounded-[var(--radius-control)] px-3 text-sm font-medium text-ink-secondary hover:bg-raised hover:text-ink"
              >
                Tout le catalogue
              </NavLink>
              <div className="my-2 border-t border-border" />
              <Link
                to="/connexion"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-10 items-center rounded-[var(--radius-control)] px-3 text-sm font-medium text-ink-secondary hover:bg-raised hover:text-ink"
              >
                Connexion
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-10 items-center rounded-[var(--radius-control)] px-3 text-sm font-medium text-ink-muted hover:bg-raised hover:text-ink"
              >
                Administration
              </Link>
            </div>
          </nav>
        ) : null}
      </header>

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
      >
        <Outlet />
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2">
            <span className="text-base font-semibold text-ink">Vision 360</span>
            <p className="max-w-xs text-sm text-ink-secondary">
              Boutique multi-secteurs au Sénégal. Prix affichés en FCFA, livraison à Dakar et
              produits numériques immédiats.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-ink">Secteurs</span>
            <div className="flex flex-col gap-1.5 text-sm text-ink-secondary">
              {sectors.map((sector) => (
                <Link key={sector.slug} to={`/secteurs/${sector.slug}`} className="hover:text-ink">
                  {sector.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-ink">Informations</span>
            <div className="flex flex-col gap-1.5 text-sm text-ink-secondary">
              <Link to="/compte" className="hover:text-ink">
                Mon compte
              </Link>
              <Link to="/contact" className="hover:text-ink">
                Contact
              </Link>
              <Link to="/cgv" className="hover:text-ink">
                Conditions générales de vente
              </Link>
              <Link to="/confidentialite" className="hover:text-ink">
                Confidentialité
              </Link>
              <Link to="/admin" className="hover:text-ink">
                Espace administration
              </Link>
              <span className="text-xs text-ink-muted">
                Paiements Wave et Orange Money en mode simulé au MVP.
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
