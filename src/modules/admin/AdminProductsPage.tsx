import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Image as ImageIcon, Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Price } from '../../components/ui/Price';
import { StateBlock } from '../../components/ui/StateBlock';
import { ApiError } from '../../services/api-client';
import {
  productsService,
  type ProductType,
  type ProductVariantSummary,
  type PublicProduct,
} from '../../services/products.service';
import { sectorsService } from '../../services/sectors.service';

interface VariantDraft {
  id: string;
  sku: string;
  label: string;
  priceXof: string;
}

export function AdminProductsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Modale de création
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [type, setType] = useState<ProductType>('PHYSICAL');
  const [isFeatured, setIsFeatured] = useState(false);
  const [sku, setSku] = useState('');
  const [variantLabel, setVariantLabel] = useState('');
  const [priceXof, setPriceXof] = useState('15000');
  const [initialStock, setInitialStock] = useState('5');
  const [digitalFileName, setDigitalFileName] = useState('');
  const [createImageFile, setCreateImageFile] = useState<File | null>(null);
  const [createImageAlt, setCreateImageAlt] = useState('');
  const [createImagePreview, setCreateImagePreview] = useState<string | null>(null);

  // Modale d'édition
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editIsFeatured, setEditIsFeatured] = useState(false);
  const [editIsActive, setEditIsActive] = useState(true);
  const [variantDrafts, setVariantDrafts] = useState<VariantDraft[]>([]);
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editImageAlt, setEditImageAlt] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  const categoriesQuery = useQuery({
    queryKey: ['admin-categories', 'all'],
    queryFn: () => sectorsService.listAdminCategories(),
  });

  const productsQuery = useQuery({
    queryKey: ['admin-products', search],
    queryFn: () => productsService.listAdmin({ q: search.trim() || undefined }),
  });

  const editingProduct: PublicProduct | null =
    editingProductId !== null
      ? (productsQuery.data?.data.find((p) => p.id === editingProductId) ?? null)
      : null;

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin-products'] }),
      queryClient.invalidateQueries({ queryKey: ['public-products'] }),
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] }),
    ]);
  };

  const resetCreateForm = () => {
    setName('');
    setDescription('');
    setCategoryId('');
    setType('PHYSICAL');
    setIsFeatured(false);
    setSku('');
    setVariantLabel('');
    setPriceXof('15000');
    setInitialStock('5');
    setDigitalFileName('');
    if (createImagePreview) {
      URL.revokeObjectURL(createImagePreview);
    }
    setCreateImageFile(null);
    setCreateImageAlt('');
    setCreateImagePreview(null);
  };

  const openEditModal = (product: PublicProduct) => {
    setEditingProductId(product.id);
    setEditName(product.name);
    setEditCategoryId(product.category.id);
    setEditDescription(product.description ?? '');
    setEditIsFeatured(product.isFeatured);
    setEditIsActive(product.isActive);
    setVariantDrafts(
      product.variants.map((v: ProductVariantSummary) => ({
        id: v.id,
        sku: v.sku,
        label: v.label ?? '',
        priceXof: String(v.priceXof),
      })),
    );
    setEditImageFile(null);
    setEditImageAlt('');
    setEditError(null);
  };

  const closeEditModal = () => {
    setEditingProductId(null);
    setEditImageFile(null);
    setEditImageAlt('');
    setEditError(null);
  };

  const handleCreateFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (createImagePreview) {
      URL.revokeObjectURL(createImagePreview);
    }
    setCreateImageFile(file);
    if (file) {
      setCreateImagePreview(URL.createObjectURL(file));
      if (!createImageAlt.trim() && name.trim()) {
        setCreateImageAlt(name.trim());
      }
    } else {
      setCreateImagePreview(null);
    }
  };

  const createMutation = useMutation({
    mutationFn: async () => {
      const targetCategoryId = categoryId || (categoriesQuery.data?.[0]?.id ?? '');
      const created = await productsService.createProduct({
        categoryId: targetCategoryId,
        type,
        name: name.trim(),
        description: description.trim() || null,
        isFeatured,
        variants: [
          {
            sku: sku.trim(),
            label: variantLabel.trim() || null,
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

      if (createImageFile) {
        const altText =
          createImageAlt.trim().length >= 2 ? createImageAlt.trim() : created.name.slice(0, 180);
        await productsService.uploadImage(created.id, createImageFile, altText, 0);
      }

      return created;
    },
    onSuccess: async (created) => {
      resetCreateForm();
      setIsCreateOpen(false);
      setActionError(null);
      setActionSuccess(`Produit « ${created.name} » créé avec succès.`);
      await invalidate();
    },
    onError: (err) => {
      setActionError(err instanceof ApiError ? err.message : 'Erreur lors de la création.');
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: async () => {
      if (!editingProduct) return;
      await productsService.updateProduct(editingProduct.id, {
        name: editName.trim(),
        categoryId: editCategoryId,
        description: editDescription.trim() || null,
        isFeatured: editIsFeatured,
        isActive: editIsActive,
      });

      for (const draft of variantDrafts) {
        const original = editingProduct.variants.find((v) => v.id === draft.id);
        const parsedPrice = Number.parseInt(draft.priceXof, 10);
        if (
          original &&
          (draft.sku.trim() !== original.sku ||
            (draft.label.trim() || null) !== (original.label ?? null) ||
            (!Number.isNaN(parsedPrice) && parsedPrice !== original.priceXof))
        ) {
          await productsService.updateVariant(draft.id, {
            sku: draft.sku.trim(),
            label: draft.label.trim() || null,
            priceXof: Number.isNaN(parsedPrice) ? original.priceXof : parsedPrice,
          });
        }
      }
    },
    onSuccess: async () => {
      setEditError(null);
      setActionSuccess(`Produit « ${editName.trim()} » mis à jour.`);
      await invalidate();
      closeEditModal();
    },
    onError: (err) => {
      setEditError(err instanceof ApiError ? err.message : 'Mise à jour impossible.');
    },
  });

  const uploadImageMutation = useMutation({
    mutationFn: async () => {
      if (!editingProduct || !editImageFile) return;
      const altText =
        editImageAlt.trim().length >= 2 ? editImageAlt.trim() : editingProduct.name.slice(0, 180);
      return productsService.uploadImage(
        editingProduct.id,
        editImageFile,
        altText,
        editingProduct.images.length,
      );
    },
    onSuccess: async () => {
      setEditImageFile(null);
      setEditImageAlt('');
      setEditError(null);
      await invalidate();
    },
    onError: (err) => {
      setEditError(
        err instanceof ApiError ? err.message : "Erreur lors de l'envoi de l'image (Cloudinary).",
      );
    },
  });

  const deleteImageMutation = useMutation({
    mutationFn: ({ productId, imageId }: { productId: string; imageId: string }) =>
      productsService.deleteImage(productId, imageId),
    onSuccess: async () => {
      setEditError(null);
      await invalidate();
    },
    onError: (err) => {
      setEditError(err instanceof ApiError ? err.message : "Impossible de supprimer l'image.");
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
      setActionSuccess('Produit supprimé.');
      await invalidate();
    },
    onError: (err) => {
      setActionError(err instanceof ApiError ? err.message : 'Suppression impossible.');
    },
  });

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !sku.trim()) return;
    setActionError(null);
    createMutation.mutate();
  };

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    setEditError(null);
    updateProductMutation.mutate();
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-admin-ink">Produits</h1>
          <p className="mt-1 text-sm text-admin-secondary">
            Gérez vos produits physiques et numériques, leurs images, variantes et prix.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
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

          <Button
            type="button"
            onClick={() => {
              setActionError(null);
              setActionSuccess(null);
              setIsCreateOpen(true);
            }}
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            Ajouter un produit
          </Button>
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

      {actionSuccess ? (
        <div
          role="status"
          className="flex items-center justify-between rounded-[var(--radius-control)] bg-success-soft px-4 py-3 text-sm text-success"
        >
          <span>{actionSuccess}</span>
          <button
            type="button"
            onClick={() => setActionSuccess(null)}
            aria-label="Fermer la notification"
            className="text-success/80 hover:text-success"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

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
          description="Cliquez sur « Ajouter un produit » pour créer votre premier article."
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
              {productsQuery.data?.data.map((product) => {
                const thumb = product.images[0];
                return (
                  <tr key={product.id} className="hover:bg-admin-raised/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-admin-border bg-admin-raised">
                          {thumb ? (
                            <img
                              src={thumb.url}
                              alt={thumb.alt}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="h-4 w-4 text-admin-muted" strokeWidth={1.5} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-admin-ink">{product.name}</p>
                          <p className="text-xs text-admin-muted">
                            {product.variants.length} variante
                            {product.variants.length > 1 ? 's' : ''} · {product.images.length} photo
                            {product.images.length > 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>
                    </td>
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
                          onClick={() => openEditModal(product)}
                        >
                          <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                          Modifier
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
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
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modale d'ajout de produit */}
      {isCreateOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-product-title"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-admin-border bg-admin-surface p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-admin-border pb-4">
              <div>
                <h2 id="create-product-title" className="text-lg font-medium text-admin-ink">
                  Ajouter un produit
                </h2>
                <p className="mt-0.5 text-xs text-admin-muted">
                  Renseignez les informations du produit, sa variante initiale et une photo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetCreateForm();
                  setIsCreateOpen(false);
                }}
                aria-label="Fermer la fenêtre"
                className="rounded-lg p-1.5 text-admin-muted hover:bg-admin-raised hover:text-admin-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-5 flex flex-col gap-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Input
                    label="Nom du produit"
                    placeholder="Ex. Chemise en lin sable"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-cat"
                    className="mb-1.5 block text-sm font-medium text-admin-ink"
                  >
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

                <div>
                  <label
                    htmlFor="prod-type"
                    className="mb-1.5 block text-sm font-medium text-admin-ink"
                  >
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

                <div className="sm:col-span-2">
                  <label
                    htmlFor="prod-desc"
                    className="mb-1.5 block text-sm font-medium text-admin-ink"
                  >
                    Description
                  </label>
                  <textarea
                    id="prod-desc"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Décrivez la matière, les dimensions, l'usage..."
                    className="w-full rounded-[var(--radius-control)] border border-admin-border bg-admin-surface p-3 text-sm text-admin-ink placeholder:text-admin-muted"
                  />
                </div>

                <Input
                  label="SKU initial"
                  placeholder="EX-SKU-01"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  required
                />
                <Input
                  label="Libellé variante (optionnel)"
                  placeholder="Ex. Taille M / 500 g"
                  value={variantLabel}
                  onChange={(e) => setVariantLabel(e.target.value)}
                />
                <Input
                  label="Prix (FCFA)"
                  type="number"
                  min="0"
                  value={priceXof}
                  onChange={(e) => setPriceXof(e.target.value)}
                  required
                />
                {type === 'PHYSICAL' ? (
                  <Input
                    label="Stock initial"
                    type="number"
                    min="0"
                    value={initialStock}
                    onChange={(e) => setInitialStock(e.target.value)}
                  />
                ) : (
                  <Input
                    label="Nom fichier numérique"
                    placeholder="guide.pdf"
                    value={digitalFileName}
                    onChange={(e) => setDigitalFileName(e.target.value)}
                  />
                )}
              </div>

              <label className="flex items-center gap-2 text-sm text-admin-ink">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 accent-brand-600"
                />
                Mettre en avant sur la page d&apos;accueil
              </label>

              {/* Upload image optionnel à la création */}
              <div className="rounded-xl border border-dashed border-admin-border bg-admin-raised/40 p-4">
                <p className="text-sm font-medium text-admin-ink">Image produit (optionnelle)</p>
                <p className="mt-0.5 text-xs text-admin-muted">
                  Formats JPG, PNG ou WebP (max 5 Mo). Envoyée vers Cloudinary dès la création.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-4">
                  {createImagePreview ? (
                    <img
                      src={createImagePreview}
                      alt="Aperçu"
                      className="h-16 w-16 rounded-lg border border-admin-border object-cover"
                    />
                  ) : null}
                  <div className="flex flex-1 flex-col gap-2">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleCreateFileChange}
                      className="text-xs text-admin-secondary file:mr-3 file:rounded-lg file:border-0 file:bg-admin-surface file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-admin-ink"
                    />
                    {createImageFile ? (
                      <Input
                        label="Texte alternatif (accessibilité)"
                        placeholder="Ex. Chemise en lin sable vue de face"
                        value={createImageAlt}
                        onChange={(e) => setCreateImageAlt(e.target.value)}
                      />
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-admin-border pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    resetCreateForm();
                    setIsCreateOpen(false);
                  }}
                >
                  Annuler
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  <Plus className="h-4 w-4" strokeWidth={1.75} />
                  {createMutation.isPending ? 'Création...' : 'Créer le produit'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Modale de modification de produit + images */}
      {editingProduct ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-product-title"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-admin-border bg-admin-surface p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-admin-border pb-4">
              <div>
                <h2 id="edit-product-title" className="text-lg font-medium text-admin-ink">
                  Modifier le produit
                </h2>
                <p className="mt-0.5 text-xs text-admin-muted">
                  Slug : <span className="font-mono">{editingProduct.slug}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                aria-label="Fermer la fenêtre"
                className="rounded-lg p-1.5 text-admin-muted hover:bg-admin-raised hover:text-admin-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {editError ? (
              <div
                role="alert"
                className="mt-4 rounded-[var(--radius-control)] bg-error-soft px-4 py-3 text-sm text-error"
              >
                {editError}
              </div>
            ) : null}

            <form onSubmit={handleSaveEdit} className="mt-5 flex flex-col gap-6">
              {/* Infos générales */}
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Nom du produit"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
                <div>
                  <label
                    htmlFor="edit-prod-cat"
                    className="mb-1.5 block text-sm font-medium text-admin-ink"
                  >
                    Catégorie
                  </label>
                  <select
                    id="edit-prod-cat"
                    value={editCategoryId}
                    onChange={(e) => setEditCategoryId(e.target.value)}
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
                  <label
                    htmlFor="edit-prod-desc"
                    className="mb-1.5 block text-sm font-medium text-admin-ink"
                  >
                    Description
                  </label>
                  <textarea
                    id="edit-prod-desc"
                    rows={3}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full rounded-[var(--radius-control)] border border-admin-border bg-admin-surface p-3 text-sm text-admin-ink"
                  />
                </div>

                <label className="flex items-center gap-2 text-sm text-admin-ink">
                  <input
                    type="checkbox"
                    checked={editIsActive}
                    onChange={(e) => setEditIsActive(e.target.checked)}
                    className="h-4 w-4 accent-brand-600"
                  />
                  Produit actif (visible en boutique)
                </label>

                <label className="flex items-center gap-2 text-sm text-admin-ink">
                  <input
                    type="checkbox"
                    checked={editIsFeatured}
                    onChange={(e) => setEditIsFeatured(e.target.checked)}
                    className="h-4 w-4 accent-brand-600"
                  />
                  Mis en avant sur l&apos;accueil
                </label>
              </div>

              {/* Variantes */}
              <div className="flex flex-col gap-3 border-t border-admin-border pt-4">
                <h3 className="text-sm font-medium text-admin-ink">Variantes et prix</h3>
                <div className="flex flex-col gap-3">
                  {variantDrafts.map((draft, idx) => (
                    <div
                      key={draft.id}
                      className="grid gap-3 rounded-xl border border-admin-border bg-admin-raised/40 p-3 sm:grid-cols-3"
                    >
                      <Input
                        label="SKU"
                        value={draft.sku}
                        onChange={(e) =>
                          setVariantDrafts((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, sku: e.target.value } : item,
                            ),
                          )
                        }
                        required
                      />
                      <Input
                        label="Libellé"
                        value={draft.label}
                        onChange={(e) =>
                          setVariantDrafts((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, label: e.target.value } : item,
                            ),
                          )
                        }
                      />
                      <Input
                        label="Prix (FCFA)"
                        type="number"
                        min="0"
                        value={draft.priceXof}
                        onChange={(e) =>
                          setVariantDrafts((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, priceXof: e.target.value } : item,
                            ),
                          )
                        }
                        required
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Galerie & ajout d'images */}
              <div className="flex flex-col gap-3 border-t border-admin-border pt-4">
                <h3 className="text-sm font-medium text-admin-ink">
                  Images du produit ({editingProduct.images.length})
                </h3>

                {editingProduct.images.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {editingProduct.images.map((img) => (
                      <div
                        key={img.id}
                        className="group relative overflow-hidden rounded-xl border border-admin-border bg-admin-raised"
                      >
                        <img src={img.url} alt={img.alt} className="h-24 w-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            deleteImageMutation.mutate({
                              productId: editingProduct.id,
                              imageId: img.id,
                            })
                          }
                          disabled={deleteImageMutation.isPending}
                          aria-label={`Supprimer l'image ${img.alt}`}
                          className="absolute top-1.5 right-1.5 rounded-full bg-black/70 p-1 text-white opacity-90 hover:bg-error"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-admin-muted">
                    Aucune image enregistrée pour ce produit.
                  </p>
                )}

                <div className="flex flex-col gap-3 rounded-xl border border-dashed border-admin-border bg-admin-raised/40 p-4">
                  <div className="grid gap-3 sm:grid-cols-2 sm:items-end">
                    <div>
                      <label
                        htmlFor="edit-image-file"
                        className="mb-1.5 block text-xs font-medium text-admin-ink"
                      >
                        Ajouter une image (JPG, PNG, WebP — max 5 Mo)
                      </label>
                      <input
                        id="edit-image-file"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => {
                          const f = e.target.files?.[0] ?? null;
                          setEditImageFile(f);
                          if (f && !editImageAlt.trim()) {
                            setEditImageAlt(editingProduct.name);
                          }
                        }}
                        className="w-full text-xs text-admin-secondary file:mr-3 file:rounded-lg file:border-0 file:bg-admin-surface file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-admin-ink"
                      />
                    </div>
                    <Input
                      label="Texte alternatif (alt)"
                      placeholder="Description courte de la photo"
                      value={editImageAlt}
                      onChange={(e) => setEditImageAlt(e.target.value)}
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      disabled={!editImageFile || uploadImageMutation.isPending}
                      onClick={() => uploadImageMutation.mutate()}
                    >
                      <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {uploadImageMutation.isPending ? 'Envoi...' : "Téléverser l'image"}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-admin-border pt-4">
                <Button type="button" variant="secondary" onClick={closeEditModal}>
                  Annuler
                </Button>
                <Button type="submit" disabled={updateProductMutation.isPending}>
                  {updateProductMutation.isPending
                    ? 'Enregistrement...'
                    : 'Enregistrer les modifications'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
