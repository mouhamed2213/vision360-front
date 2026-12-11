import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { SeoHead } from '../../components/shared/SeoHead';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Price } from '../../components/ui/Price';
import { StateBlock } from '../../components/ui/StateBlock';
import { ApiError } from '../../services/api-client';
import type { PaymentMethod } from '../../services/orders.service';
import { paymentsService, type PaymentStatus } from '../../services/payments.service';

const METHOD_LABELS: Record<PaymentMethod, string> = {
  WAVE: 'Wave (simulé)',
  ORANGE_MONEY: 'Orange Money (simulé)',
  CASH_ON_DELIVERY: 'Paiement à la livraison',
};

const STATUS_BADGE: Record<
  PaymentStatus,
  { label: string; tone: 'neutral' | 'success' | 'warning' | 'error' }
> = {
  PENDING: { label: 'En attente', tone: 'warning' },
  SUCCEEDED: { label: 'Encaissé', tone: 'success' },
  FAILED: { label: 'Échoué', tone: 'error' },
  EXPIRED: { label: 'Expiré', tone: 'neutral' },
};

export function AdminPaymentsPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | ''>('');
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(
    null,
  );

  const settingsQuery = useQuery({
    queryKey: ['admin-payment-settings'],
    queryFn: () => paymentsService.getAdminSettings(),
  });

  const paymentsQuery = useQuery({
    queryKey: ['admin-payments', statusFilter],
    queryFn: () =>
      paymentsService.listAdminPayments({
        ...(statusFilter ? { status: statusFilter } : {}),
        page: 1,
        pageSize: 30,
      }),
  });

  const updateSettingsMutation = useMutation({
    mutationFn: (payload: {
      waveEnabled?: boolean;
      orangeMoneyEnabled?: boolean;
      cashOnDeliveryEnabled?: boolean;
    }) => paymentsService.updateAdminSettings(payload),
    onSuccess: async () => {
      setFeedback({
        kind: 'success',
        message: 'Réglages des moyens de paiement mis à jour.',
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-payment-settings'] });
      await queryClient.invalidateQueries({ queryKey: ['payment-methods'] });
    },
    onError: (err) => {
      setFeedback({
        kind: 'error',
        message:
          err instanceof ApiError
            ? err.message
            : 'Impossible de mettre à jour les réglages de paiement.',
      });
    },
  });

  const collectCodMutation = useMutation({
    mutationFn: (paymentId: string) => paymentsService.collectCod(paymentId),
    onSuccess: async () => {
      setFeedback({
        kind: 'success',
        message: 'Paiement à la livraison marqué comme encaissé.',
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-payments'] });
    },
    onError: (err) => {
      setFeedback({
        kind: 'error',
        message: err instanceof ApiError ? err.message : 'Échec de l’encaissement COD.',
      });
    },
  });

  const settings = settingsQuery.data;

  return (
    <div className="flex flex-col gap-6">
      <SeoHead title="Administration — Paiements" />

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-admin-ink">Paiements</h1>
          <p className="mt-1 text-sm text-admin-secondary">
            Activez ou désactivez le mobile money (Wave, Orange Money) et suivez les encaissements.
          </p>
        </div>
      </header>

      {feedback ? (
        <div
          role={feedback.kind === 'error' ? 'alert' : 'status'}
          className={[
            'rounded-[var(--radius-control)] px-4 py-3 text-sm',
            feedback.kind === 'error' ? 'bg-error-soft text-error' : 'bg-success-soft text-success',
          ].join(' ')}
        >
          {feedback.message}
        </div>
      ) : null}

      <section className="rounded-[var(--radius-card)] border border-admin-border bg-admin-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-admin-ink">
              Activation des moyens de paiement
            </h2>
            <p className="mt-1 text-xs text-admin-secondary">
              Si aucune API mobile money n’est disponible, désactivez Wave et Orange Money : seul le
              paiement à la livraison sera proposé sur le site.
            </p>
          </div>
          {settings && (settings.waveEnabled || settings.orangeMoneyEnabled) ? (
            <Button
              variant="secondary"
              size="sm"
              disabled={updateSettingsMutation.isPending}
              onClick={() => {
                setFeedback(null);
                updateSettingsMutation.mutate({
                  waveEnabled: false,
                  orangeMoneyEnabled: false,
                  cashOnDeliveryEnabled: true,
                });
              }}
            >
              Mode livraison seule (désactiver mobile money)
            </Button>
          ) : null}
        </div>

        {settingsQuery.isLoading ? (
          <div className="mt-4">
            <StateBlock kind="loading" title="Chargement des réglages" />
          </div>
        ) : settings ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {(
              [
                {
                  key: 'waveEnabled' as const,
                  label: 'Wave (simulé)',
                  desc: 'Paiement mobile money Wave.',
                  enabled: settings.waveEnabled,
                },
                {
                  key: 'orangeMoneyEnabled' as const,
                  label: 'Orange Money (simulé)',
                  desc: 'Paiement mobile money Orange Money.',
                  enabled: settings.orangeMoneyEnabled,
                },
                {
                  key: 'cashOnDeliveryEnabled' as const,
                  label: 'Paiement à la livraison',
                  desc: 'Encaissement au livreur à Dakar.',
                  enabled: settings.cashOnDeliveryEnabled,
                },
              ] as const
            ).map((item) => (
              <div
                key={item.key}
                className="flex flex-col justify-between gap-3 rounded-[var(--radius-control)] border border-admin-border bg-admin-bg p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-admin-ink">{item.label}</span>
                    <Badge tone={item.enabled ? 'success' : 'neutral'}>
                      {item.enabled ? 'Activé' : 'Désactivé'}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-admin-secondary">{item.desc}</p>
                </div>
                <Button
                  variant={item.enabled ? 'secondary' : 'primary'}
                  size="sm"
                  disabled={updateSettingsMutation.isPending}
                  onClick={() => {
                    setFeedback(null);
                    updateSettingsMutation.mutate({ [item.key]: !item.enabled });
                  }}
                >
                  {item.enabled ? 'Désactiver' : 'Activer'}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4">
            <StateBlock kind="error" title="Impossible de charger les réglages" />
          </div>
        )}
      </section>

      <section className="rounded-[var(--radius-card)] border border-admin-border bg-admin-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-admin-ink">Transactions récentes</h2>
          <select
            aria-label="Filtrer par statut de paiement"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as PaymentStatus | '')}
            className="h-9 rounded-[var(--radius-control)] border border-admin-border bg-admin-bg px-3 text-sm text-admin-ink"
          >
            <option value="">Tous les statuts</option>
            <option value="PENDING">En attente</option>
            <option value="SUCCEEDED">Encaissé</option>
            <option value="FAILED">Échoué</option>
            <option value="EXPIRED">Expiré</option>
          </select>
        </div>

        <div className="mt-4 overflow-x-auto">
          {paymentsQuery.isLoading ? (
            <StateBlock kind="loading" title="Chargement des paiements" />
          ) : paymentsQuery.data && paymentsQuery.data.data.length > 0 ? (
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-admin-border text-xs text-admin-muted">
                  <th className="py-2.5 pr-4 font-medium">Commande</th>
                  <th className="py-2.5 pr-4 font-medium">Client</th>
                  <th className="py-2.5 pr-4 font-medium">Méthode</th>
                  <th className="py-2.5 pr-4 font-medium">Statut</th>
                  <th className="py-2.5 pr-4 text-right font-medium">Montant</th>
                  <th className="py-2.5 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-border">
                {paymentsQuery.data.data.map((payment) => {
                  const statusMeta = STATUS_BADGE[payment.status];
                  return (
                    <tr key={payment.id}>
                      <td className="py-3 pr-4 font-mono text-xs text-admin-ink">
                        {payment.order.reference}
                      </td>
                      <td className="py-3 pr-4 text-admin-secondary">
                        {payment.order.contactName}
                      </td>
                      <td className="py-3 pr-4 text-admin-ink">{METHOD_LABELS[payment.method]}</td>
                      <td className="py-3 pr-4">
                        <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                      </td>
                      <td className="py-3 pr-4 text-right">
                        <Price amountXof={payment.amountXof} size="sm" />
                      </td>
                      <td className="py-3 text-right">
                        {payment.method === 'CASH_ON_DELIVERY' && payment.status === 'PENDING' ? (
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={collectCodMutation.isPending}
                            onClick={() => {
                              setFeedback(null);
                              collectCodMutation.mutate(payment.id);
                            }}
                          >
                            Encaisser COD
                          </Button>
                        ) : (
                          <span className="text-xs text-admin-muted">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <StateBlock
              kind="empty"
              title="Aucun paiement enregistré"
              description="Les paiements apparaîtront ici dès qu’une commande sera initiée."
            />
          )}
        </div>
      </section>
    </div>
  );
}
