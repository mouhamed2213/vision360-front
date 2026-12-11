import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { StateBlock } from '../../components/ui/StateBlock';
import { ApiError } from '../../services/api-client';
import { sectorsService, type AdminSector } from '../../services/sectors.service';

export function AdminSectorsPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const sectorsQuery = useQuery({
    queryKey: ['admin-sectors'],
    queryFn: () => sectorsService.listAdminSectors(),
  });

  const invalidateAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin-sectors'] }),
      queryClient.invalidateQueries({ queryKey: ['public-sectors'] }),
      queryClient.invalidateQueries({ queryKey: ['public-sector'] }),
    ]);
  };

  const createMutation = useMutation({
    mutationFn: () =>
      sectorsService.createSector({
        name: name.trim(),
        description: description.trim() || null,
      }),
    onSuccess: async () => {
      setName('');
      setDescription('');
      setActionError(null);
      await invalidateAll();
    },
    onError: (err) => {
      setActionError(err instanceof ApiError ? err.message : 'Erreur lors de la création.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { name?: string; isActive?: boolean } }) =>
      sectorsService.updateSector(id, payload),
    onSuccess: async () => {
      setEditingId(null);
      setEditingName('');
      setActionError(null);
      await invalidateAll();
    },
    onError: (err) => {
      setActionError(err instanceof ApiError ? err.message : 'Erreur lors de la mise à jour.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => sectorsService.deleteSector(id),
    onSuccess: async () => {
      setActionError(null);
      await invalidateAll();
    },
    onError: (err) => {
      setActionError(err instanceof ApiError ? err.message : 'Suppression impossible.');
    },
  });

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createMutation.mutate();
  };

  const startRename = (sector: AdminSector) => {
    setEditingId(sector.id);
    setEditingName(sector.name);
    setActionError(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-medium text-admin-ink">Secteurs</h1>
        <p className="mt-1 text-sm text-admin-secondary">
          Créer, renommer, désactiver ou supprimer un secteur vide. Les changements actifs sont
          immédiatement visibles sur la boutique.
        </p>
      </header>

      {actionError ? (
        <div
          role="alert"
          className="rounded-[var(--radius-control)] bg-error-soft px-4 py-3 text-sm text-error"
        >
          {actionError}
        </div>
      ) : null}

      <form
        onSubmit={handleCreate}
        className="grid gap-4 rounded-[var(--radius-card)] border border-admin-border bg-admin-surface p-5 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-4">
          <Input
            label="Nom du secteur"
            placeholder="Ex. Beauté & Bien-être"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="sm:col-span-5">
          <Input
            label="Description (facultative)"
            placeholder="Courte présentation du secteur"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="sm:col-span-3">
          <Button type="submit" fullWidth disabled={createMutation.isPending}>
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            {createMutation.isPending ? 'Création...' : 'Ajouter'}
          </Button>
        </div>
      </form>

      {sectorsQuery.isLoading ? (
        <StateBlock kind="loading" title="Chargement des secteurs" />
      ) : sectorsQuery.isError ? (
        <StateBlock
          kind="error"
          title="Accès refusé ou erreur serveur"
          description={
            sectorsQuery.error instanceof ApiError
              ? sectorsQuery.error.message
              : 'Connectez-vous avec un compte autorisé pour gérer les secteurs.'
          }
          action={
            <Button variant="secondary" onClick={() => void sectorsQuery.refetch()}>
              Réessayer
            </Button>
          }
        />
      ) : (sectorsQuery.data?.length ?? 0) === 0 ? (
        <StateBlock
          kind="empty"
          title="Aucun secteur"
          description="Ajoutez un premier secteur ci-dessus."
        />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-card)] border border-admin-border bg-admin-surface">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-admin-border bg-admin-raised/50 text-xs font-medium text-admin-muted">
                <th className="px-4 py-3">Nom</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Catégories</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-border">
              {sectorsQuery.data?.map((sector) => (
                <tr key={sector.id} className="hover:bg-admin-raised/50">
                  <td className="px-4 py-3 font-medium text-admin-ink">
                    {editingId === sector.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          aria-label="Nouveau nom du secteur"
                          className="h-9 rounded-[var(--radius-control)] border border-admin-border bg-admin-surface px-2.5 text-sm"
                        />
                        <Button
                          size="sm"
                          onClick={() =>
                            updateMutation.mutate({
                              id: sector.id,
                              payload: { name: editingName.trim() },
                            })
                          }
                        >
                          Valider
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                          Annuler
                        </Button>
                      </div>
                    ) : (
                      sector.name
                    )}
                  </td>
                  <td className="px-4 py-3 text-admin-secondary">{sector.slug}</td>
                  <td className="px-4 py-3 tabular-nums text-admin-secondary">
                    {sector.categoriesCount}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={sector.isActive ? 'success' : 'neutral'}>
                      {sector.isActive ? 'Actif' : 'Inactif'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Renommer ${sector.name}`}
                        onClick={() => startRename(sector)}
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          updateMutation.mutate({
                            id: sector.id,
                            payload: { isActive: !sector.isActive },
                          })
                        }
                      >
                        {sector.isActive ? 'Désactiver' : 'Activer'}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Supprimer ${sector.name}`}
                        onClick={() => deleteMutation.mutate(sector.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-error" strokeWidth={1.5} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
