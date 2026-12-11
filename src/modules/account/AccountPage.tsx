import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SeoHead } from '../../components/shared/SeoHead';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Price } from '../../components/ui/Price';
import { StateBlock } from '../../components/ui/StateBlock';
import { ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from '../../lib/demo-data';
import { formatDateFr, formatXof } from '../../lib/format';
import { accountService } from '../../services/account.service';
import { ApiError } from '../../services/api-client';
import { ordersService } from '../../services/orders.service';

export function AccountPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const profileQuery = useQuery({
    queryKey: ['account-profile'],
    queryFn: () => accountService.getProfile(),
    retry: false,
  });

  const addressesQuery = useQuery({
    queryKey: ['account-addresses'],
    queryFn: () => accountService.listAddresses(),
    enabled: profileQuery.isSuccess,
  });

  const ordersQuery = useQuery({
    queryKey: ['account-orders'],
    queryFn: () => accountService.listOrders(1, 20),
    enabled: profileQuery.isSuccess,
  });

  const zonesQuery = useQuery({
    queryKey: ['delivery-zones'],
    queryFn: () => ordersService.listPublicZones(),
    enabled: profileQuery.isSuccess,
  });

  const [selectedOrderRef, setSelectedOrderRef] = useState<string | null>(null);
  const orderDetailQuery = useQuery({
    queryKey: ['account-order-detail', selectedOrderRef],
    queryFn: () => accountService.getOrderDetail(selectedOrderRef as string),
    enabled: Boolean(selectedOrderRef),
  });

  const [firstName, setFirstName] = useState<string | null>(null);
  const [lastName, setLastName] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);

  const [addrZoneId, setAddrZoneId] = useState('');
  const [addrRecipient, setAddrRecipient] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrLine, setAddrLine] = useState('');
  const [addrLandmark, setAddrLandmark] = useState('');
  const [addrDefault, setAddrDefault] = useState(true);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(
    null,
  );
  const [lastDownloadUrl, setLastDownloadUrl] = useState<{
    fileName: string;
    signedUrl: string;
  } | null>(null);

  const updateProfileMutation = useMutation({
    mutationFn: () => {
      const profile = profileQuery.data;
      return accountService.updateProfile({
        firstName: (firstName ?? profile?.firstName ?? '').trim(),
        lastName: (lastName ?? profile?.lastName ?? '').trim(),
        phone: (phone ?? profile?.phone ?? '').trim() || null,
      });
    },
    onSuccess: async () => {
      setFeedback({ kind: 'success', message: 'Profil mis à jour.' });
      await queryClient.invalidateQueries({ queryKey: ['account-profile'] });
    },
    onError: (err) => {
      setFeedback({
        kind: 'error',
        message: err instanceof ApiError ? err.message : 'Impossible de mettre à jour le profil.',
      });
    },
  });

  const createAddressMutation = useMutation({
    mutationFn: () => {
      const zones = zonesQuery.data ?? [];
      const effectiveZoneId = addrZoneId || zones[0]?.id || '';
      return accountService.createAddress({
        zoneId: effectiveZoneId,
        recipient: addrRecipient.trim(),
        phone: addrPhone.trim(),
        line: addrLine.trim(),
        landmark: addrLandmark.trim() || null,
        isDefault: addrDefault,
      });
    },
    onSuccess: async () => {
      setAddrRecipient('');
      setAddrPhone('');
      setAddrLine('');
      setAddrLandmark('');
      setFeedback({ kind: 'success', message: 'Adresse ajoutée.' });
      await queryClient.invalidateQueries({ queryKey: ['account-addresses'] });
    },
    onError: (err) => {
      setFeedback({
        kind: 'error',
        message: err instanceof ApiError ? err.message : 'Impossible d’ajouter l’adresse.',
      });
    },
  });

  const deleteAddressMutation = useMutation({
    mutationFn: (id: string) => accountService.deleteAddress(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['account-addresses'] });
    },
  });

  const setDefaultAddressMutation = useMutation({
    mutationFn: (id: string) => accountService.updateAddress(id, { isDefault: true }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['account-addresses'] });
    },
  });

  const downloadMutation = useMutation({
    mutationFn: (params: { reference: string; orderItemId: string }) =>
      accountService.downloadOrderItem(params.reference, params.orderItemId),
    onSuccess: async (data) => {
      setLastDownloadUrl({ fileName: data.fileName, signedUrl: data.signedUrl });
      await queryClient.invalidateQueries({
        queryKey: ['account-order-detail', selectedOrderRef],
      });
    },
    onError: (err) => {
      setFeedback({
        kind: 'error',
        message: err instanceof ApiError ? err.message : 'Téléchargement indisponible.',
      });
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: () => accountService.deleteAccount(),
    onSuccess: async () => {
      await queryClient.clear();
      navigate('/');
    },
    onError: (err) => {
      setFeedback({
        kind: 'error',
        message: err instanceof ApiError ? err.message : 'Impossible de supprimer le compte.',
      });
    },
  });

  if (profileQuery.isLoading) {
    return <StateBlock kind="loading" title="Chargement de votre compte" />;
  }

  if (profileQuery.isError || !profileQuery.data) {
    return (
      <div className="mx-auto max-w-xl">
        <SeoHead title="Mon compte" />
        <StateBlock
          kind="empty"
          title="Connectez-vous pour accéder à votre espace"
          description="Retrouvez vos adresses enregistrées, votre historique de commandes et vos téléchargements numériques."
          action={
            <Link to="/connexion">
              <Button>Se connecter</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const profile = profileQuery.data;
  const addresses = addressesQuery.data ?? [];
  const orders = ordersQuery.data?.data ?? [];
  const zones = zonesQuery.data ?? [];

  const handleProfileSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    updateProfileMutation.mutate();
  };

  const handleAddressSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    createAddressMutation.mutate();
  };

  return (
    <div className="flex flex-col gap-8">
      <SeoHead title="Mon compte" />

      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink sm:text-4xl">
            Mon compte
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {profile.firstName} {profile.lastName} · {profile.email}
          </p>
        </div>
        <Link to="/catalogue">
          <Button variant="secondary" size="sm">
            Continuer mes achats
          </Button>
        </Link>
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

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-5">
          <section className="rounded-[var(--radius-card)] border border-border bg-surface p-6">
            <h2 className="text-base font-medium text-ink">Profil</h2>
            <form onSubmit={handleProfileSubmit} className="mt-4 flex flex-col gap-4">
              <Input
                label="Prénom"
                required
                value={firstName ?? profile.firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
              <Input
                label="Nom"
                required
                value={lastName ?? profile.lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
              <Input
                label="Téléphone"
                type="tel"
                placeholder="+221 77 000 00 00"
                value={phone ?? profile.phone ?? ''}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Button type="submit" size="sm" disabled={updateProfileMutation.isPending}>
                {updateProfileMutation.isPending ? 'Enregistrement...' : 'Enregistrer le profil'}
              </Button>
            </form>
          </section>

          <section className="rounded-[var(--radius-card)] border border-border bg-surface p-6">
            <h2 className="text-base font-medium text-ink">Mes adresses</h2>

            {addresses.length > 0 ? (
              <ul className="mt-4 flex flex-col gap-3">
                {addresses.map((addr) => (
                  <li
                    key={addr.id}
                    className="rounded-[var(--radius-control)] border border-border bg-bg/60 p-3.5 text-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-medium text-ink">{addr.recipient}</span>
                        {addr.isDefault ? (
                          <Badge tone="success" className="ml-2">
                            Par défaut
                          </Badge>
                        ) : null}
                        <p className="mt-1 text-xs text-ink-secondary">
                          {addr.line}
                          {addr.landmark ? ` (${addr.landmark})` : ''} · {addr.zone.name}
                        </p>
                        <p className="text-xs text-ink-muted">{addr.phone}</p>
                      </div>
                      <div className="flex shrink-0 gap-1.5">
                        {!addr.isDefault ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDefaultAddressMutation.mutate(addr.id)}
                          >
                            Défaut
                          </Button>
                        ) : null}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteAddressMutation.mutate(addr.id)}
                        >
                          Supprimer
                        </Button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-ink-muted">Aucune adresse enregistrée.</p>
            )}

            <form
              onSubmit={handleAddressSubmit}
              className="mt-5 flex flex-col gap-3 border-t border-border pt-4"
            >
              <h3 className="text-xs font-medium text-ink-secondary">Ajouter une adresse</h3>
              <select
                aria-label="Zone de livraison"
                value={addrZoneId || zones[0]?.id || ''}
                onChange={(e) => setAddrZoneId(e.target.value)}
                className="h-10 rounded-[var(--radius-control)] border border-border-strong bg-surface px-3 text-sm text-ink"
              >
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name} ({formatXof(z.feeXof)})
                  </option>
                ))}
              </select>
              <Input
                label="Destinataire"
                required
                value={addrRecipient}
                onChange={(e) => setAddrRecipient(e.target.value)}
              />
              <Input
                label="Téléphone"
                type="tel"
                required
                value={addrPhone}
                onChange={(e) => setAddrPhone(e.target.value)}
              />
              <Input
                label="Adresse"
                required
                value={addrLine}
                onChange={(e) => setAddrLine(e.target.value)}
              />
              <Input
                label="Point de repère (facultatif)"
                value={addrLandmark}
                onChange={(e) => setAddrLandmark(e.target.value)}
              />
              <label className="flex items-center gap-2 text-xs text-ink-secondary">
                <input
                  type="checkbox"
                  checked={addrDefault}
                  onChange={(e) => setAddrDefault(e.target.checked)}
                />
                Définir comme adresse par défaut
              </label>
              <Button
                type="submit"
                variant="secondary"
                size="sm"
                disabled={createAddressMutation.isPending}
              >
                Ajouter l’adresse
              </Button>
            </form>
          </section>

          <section className="rounded-[var(--radius-card)] border border-border bg-surface p-6">
            <h2 className="text-base font-medium text-ink">Suppression du compte</h2>
            <p className="mt-1 text-xs text-ink-secondary">
              Votre profil et vos adresses seront anonymisés et supprimés. L’historique comptable de
              vos commandes passées est conservé.
            </p>
            {!confirmDelete ? (
              <Button
                variant="secondary"
                size="sm"
                className="mt-4"
                onClick={() => setConfirmDelete(true)}
              >
                Supprimer mon compte
              </Button>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  disabled={deleteAccountMutation.isPending}
                  onClick={() => deleteAccountMutation.mutate()}
                >
                  Confirmer la suppression
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
                  Annuler
                </Button>
              </div>
            )}
          </section>
        </div>

        <section className="flex flex-col gap-6 lg:col-span-7">
          <div className="rounded-[var(--radius-card)] border border-border bg-surface p-6">
            <h2 className="text-base font-medium text-ink">Historique des commandes</h2>
            {orders.length > 0 ? (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs font-medium text-ink-muted">
                      <th className="py-2.5 pr-4">Référence</th>
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5 pr-4">Paiement</th>
                      <th className="py-2.5 pr-4">Statut</th>
                      <th className="py-2.5 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {orders.map((order) => {
                      const status =
                        order.status === 'EXPIRED'
                          ? { label: 'Expirée', tone: 'neutral' as const }
                          : ORDER_STATUS_LABELS[order.status];
                      return (
                        <tr key={order.id} className="hover:bg-raised/40">
                          <td className="py-3 pr-4 font-medium tabular-nums">
                            <button
                              type="button"
                              onClick={() => {
                                setLastDownloadUrl(null);
                                setSelectedOrderRef(order.reference);
                              }}
                              className="text-ink underline-offset-2 hover:text-accent-ink hover:underline"
                            >
                              {order.reference}
                            </button>
                          </td>
                          <td className="py-3 pr-4 text-ink-secondary">
                            {formatDateFr(order.createdAt)}
                          </td>
                          <td className="py-3 pr-4 text-ink-secondary">
                            {order.latestPayment
                              ? PAYMENT_METHOD_LABELS[order.latestPayment.method]
                              : '—'}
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
              <div className="mt-4">
                <StateBlock
                  kind="empty"
                  title="Aucune commande pour l’instant"
                  description="Vos prochaines commandes apparaîtront ici."
                />
              </div>
            )}
          </div>

          {selectedOrderRef && orderDetailQuery.data ? (
            <div className="rounded-[var(--radius-card)] border border-border bg-surface p-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-base font-medium text-ink">
                  Détail {orderDetailQuery.data.reference}
                </h3>
                <Link
                  to={`/commandes/${encodeURIComponent(orderDetailQuery.data.reference)}`}
                  className="text-xs font-medium text-accent-ink hover:underline"
                >
                  Ouvrir le suivi complet
                </Link>
              </div>
              <ul className="mt-4 divide-y divide-border text-sm">
                {orderDetailQuery.data.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <span className="font-medium text-ink">
                        {item.quantity} × {item.productName}
                      </span>
                      {item.variantLabel ? (
                        <span className="ml-1 text-xs text-ink-secondary">
                          ({item.variantLabel})
                        </span>
                      ) : null}
                      {item.digitalDownload ? (
                        <p className="mt-0.5 text-xs text-ink-muted">
                          Numérique · {item.digitalDownload.downloadsLeft} téléchargement(s)
                          restant(s)
                        </p>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-3">
                      <Price amountXof={item.lineTotalXof} size="sm" />
                      {item.digitalDownload && item.digitalDownload.downloadsLeft > 0 ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={downloadMutation.isPending}
                          onClick={() =>
                            downloadMutation.mutate({
                              reference: orderDetailQuery.data.reference,
                              orderItemId: item.id,
                            })
                          }
                        >
                          Télécharger
                        </Button>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
              {lastDownloadUrl ? (
                <div className="mt-4 rounded-[var(--radius-control)] bg-success-soft px-4 py-3 text-xs text-success">
                  Lien temporaire généré pour <strong>{lastDownloadUrl.fileName}</strong> :{' '}
                  <a href={lastDownloadUrl.signedUrl} className="underline">
                    Télécharger maintenant
                  </a>
                </div>
              ) : null}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
