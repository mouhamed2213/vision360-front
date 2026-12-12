import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { SeoHead } from '../../components/shared/SeoHead';
import { StateBlock } from '../../components/ui/StateBlock';
import { formatXof } from '../../lib/format';
import { adminService } from '../../services/admin.service';

export function AdminDashboardPage() {
  const dashboardQuery = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminService.getDashboard(),
    retry: false,
  });

  if (dashboardQuery.isLoading) {
    return <StateBlock kind="loading" title="Chargement du tableau de bord" />;
  }

  if (dashboardQuery.isError || !dashboardQuery.data) {
    return (
      <StateBlock
        kind="error"
        title="Tableau de bord indisponible"
        description="Vérifiez que votre compte dispose des droits d’administration requis."
      />
    );
  }

  const data = dashboardQuery.data;
  const cards: Array<{ label: string; value: string; note: string; to: string }> = [];

  if (data.finance) {
    cards.push(
      {
        label: 'Chiffre d’affaires encaissé',
        value: formatXof(data.finance.collectedRevenueXof),
        note: `${data.finance.succeededPaymentsCount} paiement(s) validé(s)`,
        to: '/admin/paiements',
      },
      {
        label: 'Paiements COD à encaisser',
        value: String(data.finance.pendingCodCount),
        note: `${data.finance.pendingPaymentsCount} paiement(s) en attente au total`,
        to: '/admin/paiements',
      },
    );
  }

  if (data.logistics) {
    cards.push(
      {
        label: 'Commandes à préparer',
        value: String(data.logistics.ordersToPrepare),
        note: `${data.logistics.ordersShipped} expédiée(s)`,
        to: '/admin/commandes',
      },
      {
        label: 'Zones de livraison actives',
        value: String(data.logistics.activeZones),
        note: `${data.logistics.lowStockVariants} variante(s) stock faible (≤ 5)`,
        to: '/admin/livraisons',
      },
    );
  }

  if (data.catalog) {
    cards.push(
      {
        label: 'Produits actifs',
        value: String(data.catalog.activeProducts),
        note: `${data.catalog.activeSectors} secteur(s), ${data.catalog.activeCategories} catégorie(s)`,
        to: '/admin/produits',
      },
      {
        label: 'Alertes stock faible',
        value: String(data.catalog.lowStockVariants),
        note: 'Variantes avec stock ≤ 5 unités',
        to: '/admin/stock',
      },
    );
  }

  if (data.users) {
    cards.push({
      label: 'Utilisateurs actifs',
      value: String(data.users.activeUsers),
      note: `${data.users.totalUsers} compte(s) au total`,
      to: '/admin/utilisateurs',
    });
  }

  return (
    <div className="flex flex-col gap-8">
      <SeoHead title="Administration — Tableau de bord" />

      <header className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-admin-ink">Tableau de bord</h1>
          <p className="mt-1 text-sm text-admin-secondary">
            Indicateurs filtrés pour votre rôle ({data.role})
          </p>
        </div>
        <Link to="/admin/commandes" className="text-sm font-medium text-accent-ink hover:underline">
          Gérer les commandes
        </Link>
      </header>

      <section aria-label="Indicateurs clés" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((stat) => (
          <Link
            key={stat.label}
            to={stat.to}
            className="flex flex-col justify-between gap-3 rounded-[var(--radius-card)] border border-admin-border bg-admin-surface p-5 transition-colors hover:border-accent"
          >
            <span className="text-[13px] text-admin-secondary">{stat.label}</span>
            <span className="text-[28px] leading-none font-medium tabular-nums text-admin-ink">
              {stat.value}
            </span>
            <span className="text-xs text-admin-muted">{stat.note}</span>
          </Link>
        ))}
      </section>
    </div>
  );
}
