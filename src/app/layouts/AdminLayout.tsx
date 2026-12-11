import {
  ArrowLeft,
  Boxes,
  CreditCard,
  FolderTree,
  Layers,
  LayoutDashboard,
  Menu,
  Package,
  ShoppingCart,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { DemoBanner } from '../../components/ui/DemoBanner';

const ADMIN_NAV = [
  { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/admin/secteurs', label: 'Secteurs', icon: Layers, end: false },
  { to: '/admin/categories', label: 'Catégories & attributs', icon: FolderTree, end: false },
  { to: '/admin/produits', label: 'Produits', icon: Package, end: false },
  { to: '/admin/stock', label: 'Stock', icon: Boxes, end: false },
  { to: '/admin/commandes', label: 'Commandes', icon: ShoppingCart, end: false },
  { to: '/admin/paiements', label: 'Paiements', icon: CreditCard, end: false },
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-admin-bg text-admin-ink">
      <DemoBanner />

      <div className="mx-auto flex min-h-[calc(100vh-37px)] max-w-[1440px]">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-admin-border bg-admin-surface p-4 lg:flex">
          <div className="flex h-12 items-center justify-between px-2">
            <span className="text-base font-semibold text-admin-ink">Vision 360 Admin</span>
          </div>

          <nav aria-label="Navigation administration" className="mt-4 flex flex-1 flex-col gap-1">
            {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  [
                    'flex h-9 items-center gap-2.5 rounded-[var(--radius-control)] px-3 text-sm font-medium transition-colors duration-150',
                    isActive
                      ? 'border-l-[3px] border-accent bg-admin-raised text-admin-ink'
                      : 'text-admin-secondary hover:bg-admin-raised hover:text-admin-ink',
                  ].join(' ')
                }
              >
                <Icon className="h-4 w-4 text-admin-muted" strokeWidth={1.5} />
                <span>{label}</span>
              </NavLink>
            ))}

            <div className="mt-6 px-3 text-xs font-medium text-admin-muted">Prochaines étapes</div>
            <span className="flex h-9 items-center gap-2.5 px-3 text-sm text-admin-muted">
              <Package className="h-4 w-4" strokeWidth={1.5} />
              Catalogue & stock (E5–E7)
            </span>
            <span className="flex h-9 items-center gap-2.5 px-3 text-sm text-admin-muted">
              <Users className="h-4 w-4" strokeWidth={1.5} />
              Utilisateurs & rôles (E12)
            </span>
          </nav>

          <Link
            to="/"
            className="mt-4 flex h-9 items-center gap-2 rounded-[var(--radius-control)] px-3 text-sm text-admin-secondary hover:bg-admin-raised hover:text-admin-ink"
          >
            <ArrowLeft className="h-4 w-4 text-admin-muted" strokeWidth={1.5} />
            Retour à la boutique
          </Link>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 items-center justify-between border-b border-admin-border bg-admin-surface px-4 lg:hidden">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Menu administration"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] text-admin-secondary hover:bg-admin-raised"
            >
              {sidebarOpen ? (
                <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
              ) : (
                <Menu className="h-[18px] w-[18px]" strokeWidth={1.5} />
              )}
            </button>
            <span className="text-sm font-semibold">Vision 360 Admin</span>
            <Link to="/" className="text-xs font-medium text-admin-secondary">
              Boutique
            </Link>
          </header>

          {sidebarOpen ? (
            <nav className="border-b border-admin-border bg-admin-surface p-4 lg:hidden">
              <div className="flex flex-col gap-1">
                {ADMIN_NAV.map(({ to, label, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      [
                        'flex h-10 items-center rounded-[var(--radius-control)] px-3 text-sm font-medium',
                        isActive
                          ? 'border-l-[3px] border-accent bg-admin-raised text-admin-ink'
                          : 'text-admin-secondary',
                      ].join(' ')
                    }
                  >
                    {label}
                  </NavLink>
                ))}
              </div>
            </nav>
          ) : null}

          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
