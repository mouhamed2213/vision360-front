import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { SeoHead } from '../../components/shared/SeoHead';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Price } from '../../components/ui/Price';
import { StateBlock } from '../../components/ui/StateBlock';
import { adminService } from '../../services/admin.service';
import { ApiError } from '../../services/api-client';

export function AdminShippingPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [feeXof, setFeeXof] = useState('2000');
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(
    null,
  );

  const zonesQuery = useQuery({
    queryKey: ['admin-delivery-zones'],
    queryFn: () => adminService.listAdminZones(),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      adminService.createZone({
        name: name.trim(),
        feeXof: Number.parseInt(feeXof, 10) || 0,
        isActive: true,
      }),
    onSuccess: async () => {
      setName('');
      setFeeXof('2000');
      setFeedback({ kind: 'success', message: 'Zone de livraison créée.' });
      await queryClient.invalidateQueries({ queryKey: ['admin-delivery-zones'] });
    },
    onError: (err) => {
      setFeedback({
        kind: 'error',
        message: err instanceof ApiError ? err.message : 'Création impossible.',
      });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (params: { id: string; isActive: boolean }) =>
      adminService.updateZone(params.id, { isActive: params.isActive }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-delivery-zones'] });
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    createMutation.mutate();
  };

  return (
    <div className="flex flex-col gap-6">
      <SeoHead title="Administration — Zones de livraison" />

      <header>
        <h1 className="text-2xl font-semibold text-admin-ink">Zones de livraison</h1>
        <p className="mt-1 text-sm text-admin-secondary">
          Configurez les zones desservies à Dakar et leurs frais de livraison en XOF.
        </p>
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

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-[var(--radius-card)] border border-admin-border bg-admin-surface p-6 sm:grid-cols-3 sm:items-end"
      >
        <Input
          label="Nom de la zone"
          required
          placeholder="Dakar Plateau"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          label="Frais de livraison (XOF)"
          type="number"
          min={0}
          required
          value={feeXof}
          onChange={(e) => setFeeXof(e.target.value)}
        />
        <Button type="submit" disabled={createMutation.isPending}>
          Ajouter la zone
        </Button>
      </form>

      <section className="rounded-[var(--radius-card)] border border-admin-border bg-admin-surface p-6">
        {zonesQuery.isLoading ? (
          <StateBlock kind="loading" title="Chargement des zones" />
        ) : zonesQuery.data && zonesQuery.data.length > 0 ? (
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-admin-border text-xs text-admin-muted">
                <th className="py-2.5 pr-4 font-medium">Zone</th>
                <th className="py-2.5 pr-4 font-medium">Frais</th>
                <th className="py-2.5 pr-4 font-medium">Statut</th>
                <th className="py-2.5 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-border">
              {zonesQuery.data.map((zone) => (
                <tr key={zone.id}>
                  <td className="py-3 pr-4 font-medium text-admin-ink">{zone.name}</td>
                  <td className="py-3 pr-4">
                    <Price amountXof={zone.feeXof} size="sm" />
                  </td>
                  <td className="py-3 pr-4">
                    <Badge tone={zone.isActive ? 'success' : 'neutral'}>
                      {zone.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="py-3 text-right">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={toggleMutation.isPending}
                      onClick={() =>
                        toggleMutation.mutate({ id: zone.id, isActive: !zone.isActive })
                      }
                    >
                      {zone.isActive ? 'Désactiver' : 'Activer'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <StateBlock kind="empty" title="Aucune zone de livraison" />
        )}
      </section>
    </div>
  );
}
