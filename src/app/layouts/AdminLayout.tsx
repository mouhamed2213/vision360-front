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
  ShoppingCart,
  Truck,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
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
    roles: ADMIN_ROLES,
  },
  {
    to: '/admin/secteurs',
    label: 'Secteurs',
    icon: Layers,
    end: false,
    roles: ['SUPER_ADMIN', 'CATALOG_MANAGER', 'LOGISTICS'],
  },
  {
    to: '/admin/categories',
    label: 'Catégories & attributs',
    icon: FolderTree,
    end: false,
    roles: ['SUPER_ADMIN', 'CATALOG_MANAGER', 'LOGISTICS'],
  },
  {
    to: '/admin/produits',
    label: 'Produits',
    icon: Package,
    end: false,
    roles: ADMIN_ROLES,
  },
  {
    to: '/admin/stock',
    label: 'Stock',
    icon: Boxes,
    end: false,
    roles: ADMIN_ROLES,
  },
  {
    to: '/admin/commandes',
    label: 'Commandes',
    icon: ShoppingCart,
    end: false,
    roles: ['SUPER_ADMIN', 'LOGISTICS', 'ACCOUNTANT'],
  },
  {
    to: '/admin/paiements',
    label: 'Paiements',
    icon: CreditCard,
    end: false,
    roles: ['SUPER_ADMIN', 'LOGISTICS', 'ACCOUNTANT'],
  },
  {
    to: '/admin/livraisons',
    label: 'Livraisons',
    icon: Truck,
    end: false,
    roles: ['SUPER_ADMIN', 'LOGISTICS', 'ACCOUNTANT'],
  },
  {
    to: '/admin/utilisateurs',
    label: 'Utilisateurs & rôles',
    icon: Users,
    end: false,
    roles: ['SUPER_ADMIN'],
  },
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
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

  const handleLogout = async (redirectToFrom = false) => {
    try {
      await authService.logout();
    } finally {
      queryClient.clear();
      navigate('/connexion', redirectToFrom ? { state: { from: location.pathname } } : undefined);
    }
  };

  if (!ADMIN_ROLES.includes(user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-admin-bg p-6 text-admin-ink">
        <div className="w-full max-w-md">
          <StateBlock
            kind="error"
            title="Accès réservé à l’administration"
            description="Votre compte client ne dispose pas des droits requis pour accéder à cet espace."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button onClick={() => void handleLogout(true)}>Changer de compte</Button>
                <Link to="/">
                  <Button variant="secondary">Retour à la boutique</Button>
                </Link>
              </div>
            }
          />
        </div>
      </div>
    );
  }

  const allowedNav = ADMIN_NAV.filter((item) => item.roles.includes(user.role));

  return (
    <div className="min-h-screen bg-admin-bg text-admin-ink">
      <DemoBanner />

      <div className="mx-auto flex min-h-[calc(100vh-37px)] max-w-[1440px]">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-admin-border bg-admin-surface p-4 lg:flex">
          <div className="flex flex-col px-2 py-2">
            <span className="text-base font-semibold text-admin-ink">Vision 360 Admin</span>
            <span className="mt-0.5 truncate text-xs text-admin-muted">
              {user.firstName} {user.lastName} · {user.role}
            </span>
          </div>

          <nav aria-label="Navigation administration" className="mt-4 flex flex-1 flex-col gap-1">
            {allowedNav.map(({ to, label, icon: Icon, end }) => (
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
          </nav>

          <div className="mt-4 flex flex-col gap-1 border-t border-admin-border pt-3">
            <Link
              to="/"
              className="flex h-9 items-center gap-2 rounded-[var(--radius-control)] px-3 text-sm text-admin-secondary hover:bg-admin-raised hover:text-admin-ink"
            >
              <ArrowLeft className="h-4 w-4 text-admin-muted" strokeWidth={1.5} />
              Retour à la boutique
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex h-9 items-center gap-2 rounded-[var(--radius-control)] px-3 text-left text-sm text-admin-secondary hover:bg-admin-raised hover:text-admin-ink"
            >
              <LogOut className="h-4 w-4 text-admin-muted" strokeWidth={1.5} />
              Déconnexion
            </button>
          </div>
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
                {allowedNav.map(({ to, label, end }) => (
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
