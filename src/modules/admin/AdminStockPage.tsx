import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { StateBlock } from '../../components/ui/StateBlock';
import { formatDateFr } from '../../lib/format';
import { ApiError } from '../../services/api-client';
import { inventoryService, type AdminStockRow } from '../../services/inventory.service';

const REASON_LABELS: Record<string, string> = {
  RECEIPT: 'Réception',
  ADJUSTMENT: 'Ajustement',
  SALE: 'Vente',
  CANCELLATION: 'Annulation',
};

export function AdminStockPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [selectedRow, setSelectedRow] = useState<AdminStockRow | null>(null);
  const [mode, setMode] = useState<'receipt' | 'adjustment'>('receipt');
  const [qtyInput, setQtyInput] = useState('5');
  const [note, setNote] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const stockQuery = useQuery({
    queryKey: ['admin-stock', search, lowStockOnly],
    queryFn: () =>
      inventoryService.listStock({
        q: search.trim() || undefined,
        lowStockOnly,
      }),
  });

  const movementsQuery = useQuery({
    queryKey: ['admin-stock-movements', selectedRow?.variantId ?? 'all'],
    queryFn: () => inventoryService.listMovements(selectedRow?.variantId),
  });

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin-stock'] }),
      queryClient.invalidateQueries({ queryKey: ['admin-stock-movements'] }),
      queryClient.invalidateQueries({ queryKey: ['public-products'] }),
    ]);
  };

  const mutation = useMutation({
    mutationFn: () => {
      if (!selectedRow) {
        throw new Error('Sélectionnez une variante.');
      }
      const parsed = Number.parseInt(qtyInput, 10);
      if (mode === 'receipt') {
        return inventoryService.receiveStock({
          variantId: selectedRow.variantId,
          quantity: parsed,
          ...(note.trim() ? { note: note.trim() } : {}),
        });
      }
      return inventoryService.adjustStock({
        variantId: selectedRow.variantId,
        delta: parsed,
        note: note.trim(),
      });
    },
    onSuccess: async () => {
      setNote('');
      setActionError(null);
      await invalidate();
    },
    onError: (err) => {
      setActionError(err instanceof ApiError ? err.message : 'Opération de stock impossible.');
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    mutation.mutate();
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-admin-ink">Stock</h1>
          <p className="mt-1 text-sm text-admin-secondary">
            Suivi du stock physique, réservations en cours, réceptions et ajustements tracés.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-sm text-admin-secondary">
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(e) => setLowStockOnly(e.target.checked)}
              className="accent-[var(--color-accent)]"
            />
            Stock bas (≤ 5)
          </label>

          <div className="relative w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-admin-muted"
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Produit ou SKU"
              aria-label="Rechercher dans le stock"
              className="h-10 w-full rounded-[var(--radius-control)] border border-admin-border bg-admin-surface pr-3 pl-9 text-sm text-admin-ink placeholder:text-admin-muted"
            />
          </div>
        </div>
      </header>

      {actionError ? (
        <div
          role="alert"
          className="rounded-[var(--radius-control)] bg-error-soft px-4 py-3 text-sm text-error"
        >
          {actionError}
        </div>
      ) : null}

      {selectedRow ? (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-admin-border bg-admin-surface p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-medium text-admin-ink">
                {selectedRow.variant.product.name} — {selectedRow.variant.sku}
              </h2>
              <p className="text-xs text-admin-muted tabular-nums">
                En main : {selectedRow.onHand} · Réservé : {selectedRow.reserved} · Disponible :{' '}
                {selectedRow.available}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={mode === 'receipt' ? 'primary' : 'secondary'}
                onClick={() => {
                  setMode('receipt');
                  setQtyInput('5');
                }}
              >
                Réception (+)
              </Button>
              <Button
                size="sm"
                variant={mode === 'adjustment' ? 'primary' : 'secondary'}
                onClick={() => {
                  setMode('adjustment');
                  setQtyInput('-1');
                }}
              >
                Ajustement (+/-)
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-3">
              <Input
                label={mode === 'receipt' ? 'Quantité reçue' : 'Variation (ex. -2 ou +3)'}
                type="number"
                value={qtyInput}
                onChange={(e) => setQtyInput(e.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-6">
              <Input
                label={mode === 'receipt' ? 'Note (facultative)' : 'Motif (obligatoire)'}
                placeholder={
                  mode === 'receipt' ? 'Ex. Livraison fournisseur' : 'Ex. Écart inventaire'
                }
                value={note}
                onChange={(e) => setNote(e.target.value)}
                required={mode === 'adjustment'}
              />
            </div>
            <div className="sm:col-span-3">
              <Button type="submit" fullWidth disabled={mutation.isPending}>
                {mutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
              </Button>
            </div>
          </div>
        </form>
      ) : null}

      {stockQuery.isLoading ? (
        <StateBlock kind="loading" title="Chargement des niveaux de stock" />
      ) : stockQuery.isError ? (
        <StateBlock
          kind="error"
          title="Impossible de charger le stock"
          description={
            stockQuery.error instanceof ApiError
              ? stockQuery.error.message
              : 'Connectez-vous avec un compte autorisé.'
          }
        />
      ) : (stockQuery.data?.data.length ?? 0) === 0 ? (
        <StateBlock
          kind="empty"
          title="Aucune ligne de stock"
          description="Créez un produit physique pour gérer son stock ici."
        />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-card)] border border-admin-border bg-admin-surface">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-admin-border bg-admin-raised/50 text-xs font-medium text-admin-muted">
                <th className="px-4 py-3">Produit</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3 text-right">En main</th>
                <th className="px-4 py-3 text-right">Réservé</th>
                <th className="px-4 py-3 text-right">Disponible</th>
                <th className="px-4 py-3">État</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-border">
              {stockQuery.data?.data.map((row) => (
                <tr key={row.variantId} className="hover:bg-admin-raised/50">
                  <td className="px-4 py-3 font-medium text-admin-ink">
                    {row.variant.product.name}
                    {row.variant.label ? (
                      <span className="ml-1.5 text-xs font-normal text-admin-muted">
                        ({row.variant.label})
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-admin-secondary">{row.variant.sku}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-admin-ink">{row.onHand}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-admin-secondary">
                    {row.reserved}
                  </td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums text-admin-ink">
                    {row.available}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      tone={
                        row.available === 0 ? 'error' : row.available <= 5 ? 'warning' : 'success'
                      }
                    >
                      {row.available === 0 ? 'Rupture' : row.available <= 5 ? 'Bas' : 'Disponible'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      size="sm"
                      variant={selectedRow?.variantId === row.variantId ? 'primary' : 'secondary'}
                      onClick={() => {
                        setSelectedRow(row);
                        setActionError(null);
                      }}
                    >
                      Gérer
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <section className="rounded-[var(--radius-card)] border border-admin-border bg-admin-surface p-5">
        <h2 className="text-base font-medium text-admin-ink">Derniers mouvements</h2>
        {(movementsQuery.data?.data.length ?? 0) === 0 ? (
          <p className="mt-3 text-sm text-admin-muted">Aucun mouvement enregistré.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-admin-border text-xs font-medium text-admin-muted">
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">SKU</th>
                  <th className="py-2 pr-4">Motif</th>
                  <th className="py-2 pr-4 text-right">Variation</th>
                  <th className="py-2">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-border">
                {movementsQuery.data?.data.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2.5 pr-4 text-admin-secondary">
                      {formatDateFr(m.createdAt)}
                    </td>
                    <td className="py-2.5 pr-4 tabular-nums text-admin-ink">{m.variant.sku}</td>
                    <td className="py-2.5 pr-4 text-admin-secondary">
                      {REASON_LABELS[m.reason] ?? m.reason}
                    </td>
                    <td className="py-2.5 pr-4 text-right font-medium tabular-nums text-admin-ink">
                      {m.delta > 0 ? `+${m.delta}` : m.delta}
                    </td>
                    <td className="py-2.5 text-admin-secondary">{m.note ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
