import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Boxes,
  CreditCard,
  FolderTree,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingCart,
  Store,
  Truck,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { DemoBanner } from '../../components/ui/DemoBanner';
import { StateBlock } from '../../components/ui/StateBlock';
import { authService, type UserRole } from '../../services/auth.service';

interface AdminNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end: boolean;
  group: 'main' | 'manage';
  roles: readonly UserRole[];
}

const ADMIN_ROLES: readonly UserRole[] = [
  'SUPER_ADMIN',
  'CATALOG_MANAGER',
  'LOGISTICS',
  'ACCOUNTANT',
];

const ADMIN_NAV: readonly AdminNavItem[] = [
  {
    to: '/admin',
    label: 'Tableau de bord',
    icon: LayoutDashboard,
    end: true,
    group: 'main',
    roles: ADMIN_ROLES,
  },
  {
    to: '/admin/commandes',
    label: 'Commandes',
    icon: ShoppingCart,
    end: false,
    group: 'main',
    roles: ['SUPER_ADMIN', 'LOGISTICS', 'ACCOUNTANT'],
  },
  {
    to: '/admin/produits',
    label: 'Produits',
    icon: Package,
    end: false,
    group: 'main',
    roles: ADMIN_ROLES,
  },
  {
    to: '/admin/stock',
    label: 'Stock',
    icon: Boxes,
    end: false,
    group: 'main',
    roles: ADMIN_ROLES,
  },
  {
    to: '/admin/secteurs',
    label: 'Secteurs',
    icon: Layers,
    end: false,
    group: 'main',
    roles: ['SUPER_ADMIN', 'CATALOG_MANAGER', 'LOGISTICS'],
  },
  {
    to: '/admin/categories',
    label: 'Catégories & attributs',
    icon: FolderTree,
    end: false,
    group: 'main',
    roles: ['SUPER_ADMIN', 'CATALOG_MANAGER', 'LOGISTICS'],
  },
  {
    to: '/admin/paiements',
    label: 'Paiements',
    icon: CreditCard,
    end: false,
    group: 'manage',
    roles: ['SUPER_ADMIN', 'LOGISTICS', 'ACCOUNTANT'],
  },
  {
    to: '/admin/livraisons',
    label: 'Livraisons',
    icon: Truck,
    end: false,
    group: 'manage',
    roles: ['SUPER_ADMIN', 'LOGISTICS', 'ACCOUNTANT'],
  },
  {
    to: '/admin/utilisateurs',
    label: 'Utilisateurs & rôles',
    icon: Users,
    end: false,
    group: 'manage',
    roles: ['SUPER_ADMIN'],
  },
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const authQuery = useQuery({
    queryKey: ['auth-me'],
    queryFn: () => authService.me(),
    retry: false,
  });

  if (authQuery.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-admin-bg p-6 text-admin-ink">
        <StateBlock kind="loading" title="Vérification de votre session" />
      </div>
    );
  }

  if (authQuery.isError || !authQuery.data?.user) {
    return <Navigate to="/connexion" replace state={{ from: location.pathname }} />;
  }

  const user = authQuery.data.user;

  if (!ADMIN_ROLES.includes(user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-admin-bg p-6 text-admin-ink">
        <div className="w-full max-w-md">
          <StateBlock
            kind="error"
            title="Accès réservé à l’administration"
            description="Votre compte client ne dispose pas des droits requis pour accéder à cet espace."
            action={
              <Link to="/">
                <Button variant="secondary">Retour à la boutique</Button>
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const allowedNav = ADMIN_NAV.filter((item) => item.roles.includes(user.role));
  const mainNav = allowedNav.filter((item) => item.group === 'main');
  const manageNav = allowedNav.filter((item) => item.group === 'manage');
  const initials =
    `${user.firstName.slice(0, 1)}${user.lastName.slice(0, 1)}`.toUpperCase() || 'AD';

  const handleLogout = async () => {
    try {
      await authService.logout();
    } finally {
      queryClient.clear();
      navigate('/connexion');
    }
  };

  const handleQuickSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = quickSearch.trim();
    if (!q) return;
    if (q.toUpperCase().startsWith('V360')) {
      navigate('/admin/commandes');
    } else {
      navigate('/admin/produits');
    }
  };

  const renderNavLink = ({ to, label, icon: Icon, end }: AdminNavItem, mobile = false) => (
    <NavLink
      key={to}
      to={to}
      end={end}
      onClick={mobile ? () => setSidebarOpen(false) : undefined}
      className={({ isActive }) =>
        [
          'flex items-center gap-3 rounded-[var(--radius-control)] px-3 text-sm font-medium transition-colors duration-150',
          mobile ? 'h-10' : 'h-9',
          isActive
            ? 'bg-accent-soft text-accent-ink'
            : 'text-admin-secondary hover:bg-admin-raised hover:text-admin-ink',
        ].join(' ')
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={['h-4 w-4 shrink-0', isActive ? 'text-accent' : 'text-admin-muted'].join(
              ' ',
            )}
            strokeWidth={1.75}
          />
          <span className="truncate">{label}</span>
        </>
      )}
    </NavLink>
  );

  return (
    <div className="flex min-h-screen w-full flex-col bg-admin-bg text-admin-ink">
      <DemoBanner />

      <div className="flex min-h-[calc(100vh-37px)] w-full flex-1">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-admin-border bg-admin-surface px-4 py-5 lg:flex">
          <Link to="/admin" className="flex items-center gap-2.5 px-2 pb-5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white">
              <Store className="h-4 w-4" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <span className="block truncate text-[15px] font-semibold leading-tight text-admin-ink">
                Vision 360
              </span>
              <span className="block truncate text-[11px] text-admin-muted">Administration</span>
            </div>
          </Link>

          <nav aria-label="Navigation administration" className="flex flex-1 flex-col gap-5">
            <div className="flex flex-col gap-1">
              <span className="px-3 pb-1 text-[11px] font-medium text-admin-muted">Principal</span>
              {mainNav.map((item) => renderNavLink(item))}
            </div>

            {manageNav.length > 0 ? (
              <div className="flex flex-col gap-1">
                <span className="px-3 pb-1 text-[11px] font-medium text-admin-muted">Gestion</span>
                {manageNav.map((item) => renderNavLink(item))}
              </div>
            ) : null}
          </nav>

          <div className="mt-6 flex flex-col gap-1 border-t border-admin-border pt-4">
            <Link
              to="/"
              className="flex h-9 items-center gap-3 rounded-[var(--radius-control)] px-3 text-sm text-admin-secondary hover:bg-admin-raised hover:text-admin-ink"
            >
              <ArrowLeft className="h-4 w-4 text-admin-muted" strokeWidth={1.75} />
              Retour à la boutique
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex h-9 items-center gap-3 rounded-[var(--radius-control)] px-3 text-left text-sm text-admin-secondary hover:bg-admin-raised hover:text-admin-ink"
            >
              <LogOut className="h-4 w-4 text-admin-muted" strokeWidth={1.75} />
              Déconnexion
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-admin-border bg-admin-surface/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen((prev) => !prev)}
                aria-label="Menu administration"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] text-admin-secondary hover:bg-admin-raised lg:hidden"
              >
                {sidebarOpen ? (
                  <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
                ) : (
                  <Menu className="h-[18px] w-[18px]" strokeWidth={1.5} />
                )}
              </button>
              <span className="text-sm font-semibold text-admin-ink lg:hidden">
                Vision 360 Admin
              </span>

              <form onSubmit={handleQuickSearch} className="relative hidden sm:block">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-admin-muted"
                  strokeWidth={1.5}
                />
                <input
                  type="search"
                  aria-label="Recherche rapide administration"
                  placeholder="Rechercher produits, commandes..."
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  className="h-9 w-64 rounded-full border border-admin-border bg-admin-bg pr-4 pl-9 text-sm text-admin-ink placeholder:text-admin-muted focus:border-accent focus:outline-none md:w-80"
                />
              </form>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-admin-raised text-xs font-semibold text-admin-ink">
                  {initials}
                </span>
                <div className="hidden text-left sm:block">
                  <span className="block text-sm font-medium leading-tight text-admin-ink">
                    {user.firstName} {user.lastName}
                  </span>
                  <span className="block text-xs text-admin-muted">
                    {user.email} · {user.role}
                  </span>
                </div>
              </div>
            </div>
          </header>

          {sidebarOpen ? (
            <nav className="border-b border-admin-border bg-admin-surface p-4 lg:hidden">
              <div className="flex flex-col gap-1">
                {allowedNav.map((item) => renderNavLink(item, true))}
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
