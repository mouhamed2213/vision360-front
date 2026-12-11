import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Price } from '../../components/ui/Price';
import { StateBlock } from '../../components/ui/StateBlock';
import { ApiError } from '../../services/api-client';
import { productsService, type ProductType } from '../../services/products.service';
import { sectorsService } from '../../services/sectors.service';

export function AdminProductsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [type, setType] = useState<ProductType>('PHYSICAL');
  const [sku, setSku] = useState('');
  const [priceXof, setPriceXof] = useState('15000');
  const [initialStock, setInitialStock] = useState('5');
  const [digitalFileName, setDigitalFileName] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const categoriesQuery = useQuery({
    queryKey: ['admin-categories', 'all'],
    queryFn: () => sectorsService.listAdminCategories(),
  });

  const productsQuery = useQuery({
    queryKey: ['admin-products', search],
    queryFn: () => productsService.listAdmin({ q: search.trim() || undefined }),
  });

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin-products'] }),
      queryClient.invalidateQueries({ queryKey: ['public-products'] }),
    ]);
  };

  const createMutation = useMutation({
    mutationFn: () => {
      const targetCategoryId = categoryId || (categoriesQuery.data?.[0]?.id ?? '');
      return productsService.createProduct({
        categoryId: targetCategoryId,
        type,
        name: name.trim(),
        variants: [
          {
            sku: sku.trim(),
            priceXof: Number.parseInt(priceXof, 10) || 0,
            ...(type === 'PHYSICAL'
              ? { initialStock: Number.parseInt(initialStock, 10) || 0 }
              : digitalFileName.trim()
                ? {
                    digitalAsset: {
                      storageRef: `vision360/private/${digitalFileName.trim()}`,
                      fileName: digitalFileName.trim(),
                    },
                  }
                : {}),
          },
        ],
      });
    },
    onSuccess: async () => {
      setName('');
      setSku('');
      setDigitalFileName('');
      setActionError(null);
      await invalidate();
    },
    onError: (err) => {
      setActionError(err instanceof ApiError ? err.message : 'Erreur lors de la création.');
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      productsService.updateProduct(id, { isActive }),
    onSuccess: invalidate,
    onError: (err) => {
      setActionError(err instanceof ApiError ? err.message : 'Mise à jour impossible.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => productsService.deleteProduct(id),
    onSuccess: async () => {
      setActionError(null);
      await invalidate();
    },
    onError: (err) => {
      setActionError(err instanceof ApiError ? err.message : 'Suppression impossible.');
    },
  });

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !sku.trim()) return;
    createMutation.mutate();
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-admin-ink">Produits</h1>
          <p className="mt-1 text-sm text-admin-secondary">
            Créer des produits physiques ou numériques, gérer leur visibilité et leurs variantes.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-admin-muted"
            strokeWidth={1.5}
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nom, slug ou SKU"
            aria-label="Rechercher un produit"
            className="h-10 w-full rounded-[var(--radius-control)] border border-admin-border bg-admin-surface pr-3 pl-9 text-sm text-admin-ink placeholder:text-admin-muted"
          />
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

      <form
        onSubmit={handleCreate}
        className="grid gap-4 rounded-[var(--radius-card)] border border-admin-border bg-admin-surface p-5 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-4">
          <Input
            label="Nom du produit"
            placeholder="Ex. Chemise en coton"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="sm:col-span-3">
          <label htmlFor="prod-cat" className="mb-1.5 block text-sm font-medium text-admin-ink">
            Catégorie
          </label>
          <select
            id="prod-cat"
            value={categoryId || (categoriesQuery.data?.[0]?.id ?? '')}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-11 w-full rounded-[var(--radius-control)] border border-admin-border bg-admin-surface px-3 text-sm"
          >
            {categoriesQuery.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.sector.name} — {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="prod-type" className="mb-1.5 block text-sm font-medium text-admin-ink">
            Type
          </label>
          <select
            id="prod-type"
            value={type}
            onChange={(e) => setType(e.target.value as ProductType)}
            className="h-11 w-full rounded-[var(--radius-control)] border border-admin-border bg-admin-surface px-3 text-sm"
          >
            <option value="PHYSICAL">Physique</option>
            <option value="DIGITAL">Numérique</option>
          </select>
        </div>
        <div className="sm:col-span-3">
          <Input
            label="SKU initial"
            placeholder="EX-SKU-01"
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            required
          />
        </div>
        <div className="sm:col-span-3">
          <Input
            label="Prix (FCFA)"
            type="number"
            min="0"
            value={priceXof}
            onChange={(e) => setPriceXof(e.target.value)}
            required
          />
        </div>
        {type === 'PHYSICAL' ? (
          <div className="sm:col-span-3">
            <Input
              label="Stock initial"
              type="number"
              min="0"
              value={initialStock}
              onChange={(e) => setInitialStock(e.target.value)}
            />
          </div>
        ) : (
          <div className="sm:col-span-3">
            <Input
              label="Nom fichier numérique"
              placeholder="guide.pdf"
              value={digitalFileName}
              onChange={(e) => setDigitalFileName(e.target.value)}
            />
          </div>
        )}
        <div className="sm:col-span-3">
          <Button type="submit" fullWidth disabled={createMutation.isPending}>
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            {createMutation.isPending ? 'Création...' : 'Créer le produit'}
          </Button>
        </div>
      </form>

      {productsQuery.isLoading ? (
        <StateBlock kind="loading" title="Chargement des produits" />
      ) : productsQuery.isError ? (
        <StateBlock
          kind="error"
          title="Impossible de charger les produits"
          description={
            productsQuery.error instanceof ApiError
              ? productsQuery.error.message
              : 'Connectez-vous avec un compte autorisé.'
          }
        />
      ) : (productsQuery.data?.data.length ?? 0) === 0 ? (
        <StateBlock
          kind="empty"
          title="Aucun produit"
          description="Créez un premier produit physique ou numérique ci-dessus."
        />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-card)] border border-admin-border bg-admin-surface">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-admin-border bg-admin-raised/50 text-xs font-medium text-admin-muted">
                <th className="px-4 py-3">Produit</th>
                <th className="px-4 py-3">Catégorie</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Prix</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-border">
              {productsQuery.data?.data.map((product) => (
                <tr key={product.id} className="hover:bg-admin-raised/50">
                  <td className="px-4 py-3 font-medium text-admin-ink">{product.name}</td>
                  <td className="px-4 py-3 text-admin-secondary">
                    {product.category.sector.name} · {product.category.name}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={product.type === 'DIGITAL' ? 'accent' : 'neutral'}>
                      {product.type === 'DIGITAL' ? 'Numérique' : 'Physique'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Price amountXof={product.variants[0]?.priceXof ?? 0} size="sm" />
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={product.isActive ? 'success' : 'neutral'}>
                      {product.isActive ? 'Actif' : 'Inactif'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          toggleMutation.mutate({ id: product.id, isActive: !product.isActive })
                        }
                      >
                        {product.isActive ? 'Désactiver' : 'Activer'}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Supprimer ${product.name}`}
                        onClick={() => deleteMutation.mutate(product.id)}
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
