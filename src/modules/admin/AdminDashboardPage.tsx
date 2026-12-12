import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowUpRight,
  Banknote,
  Package,
  ShoppingCart,
  Truck,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../../components/shared/SeoHead';
import { Badge } from '../../components/ui/Badge';
import { Price } from '../../components/ui/Price';
import { StateBlock } from '../../components/ui/StateBlock';
import { ORDER_STATUS_LABELS } from '../../lib/demo-data';
import { formatDateFr, formatXof } from '../../lib/format';
import { adminService } from '../../services/admin.service';

const DONUT_COLORS = ['#b44a27', '#d97757', '#2f6f4e', '#6c665f', '#a89f94'] as const;

function MiniSparkline({ values, light = false }: { values: number[]; light?: boolean }) {
  const safe = values.length >= 2 ? values : [0, 1, 0, 2, 1, 3, 2];
  const max = Math.max(...safe, 1);
  const width = 84;
  const height = 30;
  const points = safe
    .map((v, i) => {
      const x = (i / Math.max(safe.length - 1, 1)) * width;
      const y = height - (v / max) * (height - 6) - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className="shrink-0 overflow-visible"
    >
      <polyline
        fill="none"
        stroke={light ? 'rgba(255,255,255,0.85)' : '#b44a27'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

function SalesAreaChart({
  data,
}: {
  data: Array<{ date: string; label: string; revenueXof: number; ordersCount: number }>;
}) {
  const total7d = data.reduce((sum, d) => sum + d.revenueXof, 0);
  const maxVal = Math.max(...data.map((d) => d.revenueXof), 1);
  const width = 620;
  const height = 210;
  const padX = 28;
  const padTop = 24;
  const padBottom = 30;
  const chartW = width - padX * 2;
  const chartH = height - padTop - padBottom;

  const coords = data.map((d, i) => {
    const x = padX + (i / Math.max(data.length - 1, 1)) * chartW;
    const y = padTop + chartH - (d.revenueXof / maxVal) * chartH;
    return { ...d, x, y };
  });

  const linePath = coords
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1]?.x.toFixed(1)} ${(padTop + chartH).toFixed(1)} L ${coords[0]?.x.toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`
      : '';

  const peak = coords.reduce(
    (best, cur) => (cur.revenueXof > best.revenueXof ? cur : best),
    coords[0] ?? {
      date: '',
      label: '',
      revenueXof: 0,
      ordersCount: 0,
      x: padX,
      y: padTop + chartH,
    },
  );

  return (
    <div className="flex h-full flex-col justify-between rounded-[var(--radius-card)] border border-admin-border bg-admin-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-medium text-admin-secondary">Ventes des 7 derniers jours</h2>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-admin-ink">
            {formatXof(total7d)}
          </p>
        </div>
        <span className="rounded-full bg-admin-raised px-2.5 py-1 text-xs font-medium text-admin-secondary">
          7 jours glissants
        </span>
      </div>

      <div className="mt-4 w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-52 w-full min-w-[420px]">
          <defs>
            <linearGradient id="v360SalesArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b44a27" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#b44a27" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {[0, 0.5, 1].map((ratio) => {
            const y = padTop + chartH - ratio * chartH;
            return (
              <line
                key={ratio}
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="#e5e0d8"
                strokeDasharray="3 3"
              />
            );
          })}

          {areaPath ? <path d={areaPath} fill="url(#v360SalesArea)" /> : null}
          {linePath ? (
            <path
              d={linePath}
              fill="none"
              stroke="#b44a27"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : null}

          {coords.map((pt) => (
            <g key={pt.date}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={pt.date === peak.date && peak.revenueXof > 0 ? 5 : 3.5}
                fill={pt.date === peak.date && peak.revenueXof > 0 ? '#b44a27' : '#ffffff'}
                stroke="#b44a27"
                strokeWidth="2"
              />
              <text
                x={pt.x}
                y={height - 8}
                textAnchor="middle"
                className="fill-admin-muted text-[11px]"
              >
                {pt.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

function SectorDonutChart({
  data,
}: {
  data: Array<{ sectorName: string; revenueXof: number; unitsSold: number }>;
}) {
  const total = data.reduce((sum, item) => sum + item.revenueXof, 0);
  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  const segments = data.reduce<
    Array<{
      sectorName: string;
      revenueXof: number;
      dash: number;
      offset: number;
      color: string;
    }>
  >((acc, item, index) => {
    const ratio = total > 0 ? item.revenueXof / total : 0;
    const dash = ratio * circumference;
    const prevUsed = acc.reduce((sum, seg) => sum + seg.dash, 0);
    acc.push({
      sectorName: item.sectorName,
      revenueXof: item.revenueXof,
      dash,
      offset: -prevUsed,
      color: DONUT_COLORS[index % DONUT_COLORS.length] ?? '#b44a27',
    });
    return acc;
  }, []);

  return (
    <div className="flex h-full flex-col justify-between rounded-[var(--radius-card)] border border-admin-border bg-admin-surface p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium text-admin-secondary">Ventes par secteur</h2>
        <span className="text-xs text-admin-muted">{data.length} secteur(s)</span>
      </div>

      {data.length > 0 && total > 0 ? (
        <>
          <div className="my-4 flex items-center justify-center">
            <div className="relative flex h-40 w-40 items-center justify-center">
              <svg viewBox="0 0 150 150" className="h-full w-full -rotate-90">
                <circle cx="75" cy="75" r={radius} fill="none" stroke="#eee9e2" strokeWidth="18" />
                {segments.map((seg) => (
                  <circle
                    key={seg.sectorName}
                    cx="75"
                    cy="75"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="18"
                    strokeDasharray={`${seg.dash} ${circumference}`}
                    strokeDashoffset={seg.offset}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] text-admin-muted">Total</span>
                <span className="text-sm font-semibold tabular-nums text-admin-ink">
                  {formatXof(total)}
                </span>
              </div>
            </div>
          </div>

          <ul className="grid grid-cols-2 gap-2.5 text-xs">
            {segments.map((seg) => (
              <li key={seg.sectorName} className="flex items-start gap-2">
                <span
                  className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                <div className="min-w-0">
                  <span className="block truncate font-medium text-admin-ink">
                    {seg.sectorName}
                  </span>
                  <span className="tabular-nums text-admin-muted">{formatXof(seg.revenueXof)}</span>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="my-auto py-8 text-center text-xs text-admin-muted">
          Aucune vente enregistrée pour le moment.
        </div>
      )}
    </div>
  );
}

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
  const sparklineValues = (data.salesLast7Days ?? []).map((d) => d.revenueXof);

  const cards: Array<{
    label: string;
    value: string;
    note: string;
    to: string;
    icon: LucideIcon;
    featured?: boolean;
  }> = [];

  if (data.finance) {
    cards.push({
      label: 'Chiffre d’affaires encaissé',
      value: formatXof(data.finance.collectedRevenueXof),
      note: `${data.finance.succeededPaymentsCount} paiement(s) validé(s) · ${data.finance.pendingCodCount} COD à encaisser`,
      to: '/admin/paiements',
      icon: Banknote,
      featured: true,
    });
  }

  if (data.logistics) {
    cards.push({
      label: 'Commandes à préparer',
      value: String(data.logistics.ordersToPrepare),
      note: `${data.logistics.ordersShipped} expédiée(s) · ${data.logistics.activeZones} zone(s) actives`,
      to: '/admin/commandes',
      icon: ShoppingCart,
      featured: cards.length === 0,
    });
  }

  if (data.catalog) {
    cards.push({
      label: 'Produits actifs',
      value: String(data.catalog.activeProducts),
      note: `${data.catalog.activeSectors} secteur(s) · ${data.catalog.lowStockVariants} stock faible`,
      to: '/admin/produits',
      icon: Package,
      featured: cards.length === 0,
    });
  }

  if (data.users) {
    cards.push({
      label: 'Utilisateurs actifs',
      value: String(data.users.activeUsers),
      note: `${data.users.totalUsers} compte(s) enregistrés`,
      to: '/admin/utilisateurs',
      icon: Users,
    });
  } else if (data.logistics && cards.length < 4) {
    cards.push({
      label: 'Zones de livraison',
      value: String(data.logistics.activeZones),
      note: `${data.logistics.lowStockVariants} variante(s) stock ≤ 5`,
      to: '/admin/livraisons',
      icon: Truck,
    });
  }

  const topProducts = data.topProducts ?? [];
  const lowStockItems = data.lowStockItems ?? [];
  const recentOrders = data.recentOrders ?? [];

  return (
    <div className="flex flex-col gap-6">
      <SeoHead title="Administration — Tableau de bord" />

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-admin-ink">Tableau de bord</h1>
          <p className="mt-1 text-sm text-admin-secondary">
            Vue d’ensemble de votre boutique Vision 360 ({data.role})
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/admin/commandes"
            className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-control)] border border-admin-border bg-admin-surface px-3 text-xs font-medium text-admin-ink hover:bg-admin-raised"
          >
            Voir les commandes
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* Rangée 1 : 4 cartes KPI */}
      <section aria-label="Indicateurs clés" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const featured = Boolean(card.featured);
          return (
            <Link
              key={card.label}
              to={card.to}
              className={[
                'group flex flex-col justify-between gap-4 rounded-[var(--radius-card)] border p-5 transition-all',
                featured
                  ? 'border-accent bg-accent text-white shadow-xs'
                  : 'border-admin-border bg-admin-surface text-admin-ink hover:border-accent/50',
              ].join(' ')}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={[
                      'flex h-8 w-8 items-center justify-center rounded-full',
                      featured ? 'bg-white/20 text-white' : 'bg-accent-soft text-accent',
                    ].join(' ')}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                  <span
                    className={[
                      'text-xs font-medium',
                      featured ? 'text-white/90' : 'text-admin-secondary',
                    ].join(' ')}
                  >
                    {card.label}
                  </span>
                </div>
                <span
                  className={[
                    'flex h-7 w-7 items-center justify-center rounded-full transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5',
                    featured ? 'bg-white/15 text-white' : 'bg-admin-raised text-admin-secondary',
                  ].join(' ')}
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <span className="block truncate text-2xl font-semibold leading-none tabular-nums">
                    {card.value}
                  </span>
                  <span
                    className={[
                      'mt-2 block truncate text-xs',
                      featured ? 'text-white/80' : 'text-admin-muted',
                    ].join(' ')}
                  >
                    {card.note}
                  </span>
                </div>
                <MiniSparkline values={sparklineValues} light={featured} />
              </div>
            </Link>
          );
        })}
      </section>

      {/* Rangée 2 : Graphique ventes 7j + Donut par secteur */}
      {data.salesLast7Days || data.salesBySector ? (
        <section className="grid gap-4 lg:grid-cols-12">
          {data.salesLast7Days ? (
            <div className={data.salesBySector ? 'lg:col-span-8' : 'lg:col-span-12'}>
              <SalesAreaChart data={data.salesLast7Days} />
            </div>
          ) : null}
          {data.salesBySector ? (
            <div className={data.salesLast7Days ? 'lg:col-span-4' : 'lg:col-span-12'}>
              <SectorDonutChart data={data.salesBySector} />
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Rangée 3 : Top produits / Alertes stock + Commandes récentes */}
      <section className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-[var(--radius-card)] border border-admin-border bg-admin-surface p-5 lg:col-span-4">
          <div className="flex items-center justify-between gap-2 pb-4">
            <h2 className="text-sm font-semibold text-admin-ink">
              {topProducts.length > 0 ? 'Top produits' : 'Alertes stock faible'}
            </h2>
            <Link
              to={topProducts.length > 0 ? '/admin/produits' : '/admin/stock'}
              className="text-xs font-medium text-accent-ink hover:underline"
            >
              Tout voir
            </Link>
          </div>

          {topProducts.length > 0 ? (
            <ul className="flex flex-col gap-2.5">
              {topProducts.map((prod) => (
                <li
                  key={prod.productName}
                  className="flex items-center justify-between gap-3 rounded-[var(--radius-control)] bg-admin-bg px-3.5 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <span className="block truncate font-medium text-admin-ink">
                      {prod.productName}
                    </span>
                    <span className="text-xs text-admin-muted">
                      {prod.unitsSold} unité(s) vendue(s)
                    </span>
                  </div>
                  <Price amountXof={prod.revenueXof} size="sm" />
                </li>
              ))}
            </ul>
          ) : lowStockItems.length > 0 ? (
            <ul className="flex flex-col gap-2.5">
              {lowStockItems.map((item) => (
                <li
                  key={item.variantId}
                  className="flex items-center justify-between gap-3 rounded-[var(--radius-control)] bg-admin-bg px-3.5 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <span className="flex items-center gap-1.5 truncate font-medium text-admin-ink">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-warning" />
                      {item.productName}
                    </span>
                    <span className="text-xs text-admin-muted">
                      {item.sku}
                      {item.label ? ` · ${item.label}` : ''}
                    </span>
                  </div>
                  <Badge tone={item.onHand - item.reserved <= 0 ? 'error' : 'warning'}>
                    {Math.max(0, item.onHand - item.reserved)} dispo
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-xs text-admin-muted">
              Aucune vente ni alerte stock à signaler.
            </p>
          )}
        </div>

        <div className="rounded-[var(--radius-card)] border border-admin-border bg-admin-surface p-5 lg:col-span-8">
          <div className="flex items-center justify-between gap-2 pb-4">
            <h2 className="text-sm font-semibold text-admin-ink">Commandes récentes</h2>
            <Link
              to="/admin/commandes"
              className="text-xs font-medium text-accent-ink hover:underline"
            >
              Gérer les commandes
            </Link>
          </div>

          {recentOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-admin-border text-xs text-admin-muted">
                    <th className="py-2 pr-4 font-medium">Référence</th>
                    <th className="py-2 pr-4 font-medium">Client</th>
                    <th className="py-2 pr-4 font-medium">Date</th>
                    <th className="py-2 pr-4 font-medium">Statut</th>
                    <th className="py-2 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-admin-border">
                  {recentOrders.map((order) => {
                    const status =
                      order.status === 'EXPIRED'
                        ? { label: 'Expirée', tone: 'neutral' as const }
                        : ORDER_STATUS_LABELS[order.status];
                    return (
                      <tr key={order.id} className="hover:bg-admin-bg/70">
                        <td className="py-3 pr-4 font-mono text-xs font-medium text-admin-ink">
                          {order.reference}
                        </td>
                        <td className="py-3 pr-4 text-admin-secondary">{order.contactName}</td>
                        <td className="py-3 pr-4 text-xs text-admin-muted">
                          {formatDateFr(order.createdAt)}
                        </td>
                        <td className="py-3 pr-4">
                          <Badge tone={status.tone}>{status.label}</Badge>
                        </td>
                        <td className="py-3 text-right">
                          <Price amountXof={order.totalXof} size="sm" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="py-8 text-center text-xs text-admin-muted">
              Aucune commande enregistrée pour le moment.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
