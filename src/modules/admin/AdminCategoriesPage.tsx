import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { StateBlock } from '../../components/ui/StateBlock';
import { ApiError } from '../../services/api-client';
import { sectorsService, type AttributeType } from '../../services/sectors.service';

export function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [selectedSectorId, setSelectedSectorId] = useState<string>('');
  const [catName, setCatName] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [attrKey, setAttrKey] = useState('');
  const [attrLabel, setAttrLabel] = useState('');
  const [attrType, setAttrType] = useState<AttributeType>('TEXT');
  const [attrOptionsRaw, setAttrOptionsRaw] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const sectorsQuery = useQuery({
    queryKey: ['admin-sectors'],
    queryFn: () => sectorsService.listAdminSectors(),
  });

  const categoriesQuery = useQuery({
    queryKey: ['admin-categories', selectedSectorId || 'all'],
    queryFn: () => sectorsService.listAdminCategories(selectedSectorId || undefined),
  });

  const attributesQuery = useQuery({
    queryKey: ['admin-attributes', selectedCategoryId],
    queryFn: () => sectorsService.listAdminAttributes(selectedCategoryId ?? undefined),
    enabled: Boolean(selectedCategoryId),
  });

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] }),
      queryClient.invalidateQueries({ queryKey: ['admin-sectors'] }),
      queryClient.invalidateQueries({ queryKey: ['public-sectors'] }),
      queryClient.invalidateQueries({ queryKey: ['public-categories'] }),
      queryClient.invalidateQueries({ queryKey: ['admin-attributes'] }),
    ]);
  };

  const createCategoryMutation = useMutation({
    mutationFn: () =>
      sectorsService.createCategory({
        sectorId: selectedSectorId || (sectorsQuery.data?.[0]?.id ?? ''),
        name: catName.trim(),
      }),
    onSuccess: async () => {
      setCatName('');
      setActionError(null);
      await invalidate();
    },
    onError: (err) => {
      setActionError(err instanceof ApiError ? err.message : 'Erreur lors de la création.');
    },
  });

  const toggleCategoryMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      sectorsService.updateCategory(id, { isActive }),
    onSuccess: invalidate,
    onError: (err) => {
      setActionError(err instanceof ApiError ? err.message : 'Mise à jour impossible.');
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (id: string) => sectorsService.deleteCategory(id),
    onSuccess: async () => {
      setActionError(null);
      await invalidate();
    },
    onError: (err) => {
      setActionError(err instanceof ApiError ? err.message : 'Suppression impossible.');
    },
  });

  const createAttributeMutation = useMutation({
    mutationFn: () => {
      if (!selectedCategoryId) {
        throw new Error('Sélectionnez une catégorie.');
      }
      const options =
        attrType === 'ENUM'
          ? attrOptionsRaw
              .split(',')
              .map((v) => v.trim())
              .filter(Boolean)
          : null;
      return sectorsService.createAttribute({
        categoryId: selectedCategoryId,
        key: attrKey.trim(),
        label: attrLabel.trim(),
        type: attrType,
        options,
        isFilterable: true,
      });
    },
    onSuccess: async () => {
      setAttrKey('');
      setAttrLabel('');
      setAttrOptionsRaw('');
      setActionError(null);
      await invalidate();
    },
    onError: (err) => {
      setActionError(err instanceof ApiError ? err.message : 'Impossible de créer cet attribut.');
    },
  });

  const deleteAttributeMutation = useMutation({
    mutationFn: (id: string) => sectorsService.deleteAttribute(id),
    onSuccess: invalidate,
  });

  const handleCreateCategory = (e: FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    createCategoryMutation.mutate();
  };

  const handleCreateAttribute = (e: FormEvent) => {
    e.preventDefault();
    if (!attrKey.trim() || !attrLabel.trim()) return;
    createAttributeMutation.mutate();
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-admin-ink">Catégories & attributs</h1>
          <p className="mt-1 text-sm text-admin-secondary">
            Organisez les catégories par secteur et définissez leurs attributs dynamiques.
          </p>
        </div>

        <select
          aria-label="Filtrer par secteur"
          value={selectedSectorId}
          onChange={(e) => setSelectedSectorId(e.target.value)}
          className="h-10 rounded-[var(--radius-control)] border border-admin-border bg-admin-surface px-3 text-sm text-admin-ink"
        >
          <option value="">Tous les secteurs</option>
          {sectorsQuery.data?.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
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
        onSubmit={handleCreateCategory}
        className="grid gap-4 rounded-[var(--radius-card)] border border-admin-border bg-admin-surface p-5 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-4">
          <label htmlFor="cat-sector" className="mb-1.5 block text-sm font-medium text-admin-ink">
            Secteur
          </label>
          <select
            id="cat-sector"
            value={selectedSectorId || (sectorsQuery.data?.[0]?.id ?? '')}
            onChange={(e) => setSelectedSectorId(e.target.value)}
            className="h-11 w-full rounded-[var(--radius-control)] border border-admin-border bg-admin-surface px-3 text-sm text-admin-ink"
          >
            {sectorsQuery.data?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-5">
          <Input
            label="Nom de la catégorie"
            placeholder="Ex. Montres & bijoux"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            required
          />
        </div>
        <div className="sm:col-span-3">
          <Button type="submit" fullWidth disabled={createCategoryMutation.isPending}>
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            Ajouter
          </Button>
        </div>
      </form>

      {categoriesQuery.isLoading ? (
        <StateBlock kind="loading" title="Chargement des catégories" />
      ) : categoriesQuery.isError ? (
        <StateBlock
          kind="error"
          title="Impossible de charger les catégories"
          description={
            categoriesQuery.error instanceof ApiError
              ? categoriesQuery.error.message
              : 'Connectez-vous avec un compte autorisé.'
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-card)] border border-admin-border bg-admin-surface">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-admin-border bg-admin-raised/50 text-xs font-medium text-admin-muted">
                <th className="px-4 py-3">Catégorie</th>
                <th className="px-4 py-3">Secteur</th>
                <th className="px-4 py-3">Attributs</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-border">
              {categoriesQuery.data?.map((cat) => (
                <tr key={cat.id} className="hover:bg-admin-raised/50">
                  <td className="px-4 py-3 font-medium text-admin-ink">{cat.name}</td>
                  <td className="px-4 py-3 text-admin-secondary">{cat.sector.name}</td>
                  <td className="px-4 py-3">
                    <Button
                      size="sm"
                      variant={selectedCategoryId === cat.id ? 'primary' : 'ghost'}
                      onClick={() => setSelectedCategoryId(cat.id)}
                    >
                      {cat.attributesCount} attribut{cat.attributesCount > 1 ? 's' : ''}
                    </Button>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={cat.isActive ? 'success' : 'neutral'}>
                      {cat.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          toggleCategoryMutation.mutate({ id: cat.id, isActive: !cat.isActive })
                        }
                      >
                        {cat.isActive ? 'Désactiver' : 'Activer'}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Supprimer ${cat.name}`}
                        onClick={() => deleteCategoryMutation.mutate(cat.id)}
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

      {selectedCategoryId ? (
        <section className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-admin-border bg-admin-surface p-5">
          <h2 className="text-base font-medium text-admin-ink">
            Attributs de la catégorie sélectionnée
          </h2>

          <form
            onSubmit={handleCreateAttribute}
            className="grid gap-3 sm:grid-cols-12 sm:items-end"
          >
            <div className="sm:col-span-3">
              <Input
                label="Clé"
                placeholder="ex. taille"
                value={attrKey}
                onChange={(e) => setAttrKey(e.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-3">
              <Input
                label="Libellé"
                placeholder="Ex. Taille"
                value={attrLabel}
                onChange={(e) => setAttrLabel(e.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="attr-type"
                className="mb-1.5 block text-sm font-medium text-admin-ink"
              >
                Type
              </label>
              <select
                id="attr-type"
                value={attrType}
                onChange={(e) => setAttrType(e.target.value as AttributeType)}
                className="h-11 w-full rounded-[var(--radius-control)] border border-admin-border bg-admin-surface px-2.5 text-sm"
              >
                <option value="TEXT">TEXT</option>
                <option value="NUMBER">NUMBER</option>
                <option value="ENUM">ENUM</option>
                <option value="BOOLEAN">BOOLEAN</option>
              </select>
            </div>
            {attrType === 'ENUM' ? (
              <div className="sm:col-span-2">
                <Input
                  label="Options (virgules)"
                  placeholder="S, M, L"
                  value={attrOptionsRaw}
                  onChange={(e) => setAttrOptionsRaw(e.target.value)}
                  required
                />
              </div>
            ) : null}
            <div className={attrType === 'ENUM' ? 'sm:col-span-2' : 'sm:col-span-4'}>
              <Button type="submit" fullWidth disabled={createAttributeMutation.isPending}>
                Ajouter
              </Button>
            </div>
          </form>

          <ul className="divide-y divide-admin-border text-sm">
            {attributesQuery.data?.map((attr) => (
              <li key={attr.id} className="flex items-center justify-between py-2.5">
                <div>
                  <span className="font-medium text-admin-ink">{attr.label}</span>{' '}
                  <span className="text-xs text-admin-muted">
                    ({attr.key} · {attr.type}
                    {attr.options ? ` : ${attr.options.join(', ')}` : ''})
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={`Supprimer attribut ${attr.label}`}
                  onClick={() => deleteAttributeMutation.mutate(attr.id)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-error" strokeWidth={1.5} />
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
