import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { SeoHead } from '../../components/shared/SeoHead';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { StateBlock } from '../../components/ui/StateBlock';
import { adminService, type AdminUserRole } from '../../services/admin.service';
import { ApiError } from '../../services/api-client';

const ROLE_OPTIONS: AdminUserRole[] = [
  'SUPER_ADMIN',
  'CATALOG_MANAGER',
  'LOGISTICS',
  'ACCOUNTANT',
  'CUSTOMER',
];

export function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<AdminUserRole | ''>('');
  const [page, setPage] = useState(1);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(
    null,
  );

  const usersQuery = useQuery({
    queryKey: ['admin-users', search, roleFilter, page],
    queryFn: () =>
      adminService.listUsers({
        ...(search.trim() ? { q: search.trim() } : {}),
        ...(roleFilter ? { role: roleFilter } : {}),
        page,
        pageSize: 20,
      }),
  });

  const updateMutation = useMutation({
    mutationFn: (params: { id: string; role?: AdminUserRole; isActive?: boolean }) =>
      adminService.updateUser(params.id, {
        ...(params.role ? { role: params.role } : {}),
        ...(params.isActive !== undefined ? { isActive: params.isActive } : {}),
      }),
    onSuccess: async () => {
      setFeedback({ kind: 'success', message: 'Utilisateur mis à jour.' });
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err) => {
      setFeedback({
        kind: 'error',
        message: err instanceof ApiError ? err.message : 'Modification impossible.',
      });
    },
  });

  const data = usersQuery.data;

  return (
    <div className="flex flex-col gap-6">
      <SeoHead title="Administration — Utilisateurs" />

      <header>
        <h1 className="text-2xl font-semibold text-admin-ink">Utilisateurs & rôles</h1>
        <p className="mt-1 text-sm text-admin-secondary">
          Attribuez les rôles métier et gérez l’activation des comptes (SUPER_ADMIN uniquement).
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

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          aria-label="Rechercher un utilisateur"
          placeholder="Rechercher par nom ou e-mail..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="h-9 min-w-[240px] rounded-[var(--radius-control)] border border-admin-border bg-admin-surface px-3 text-sm text-admin-ink"
        />
        <select
          aria-label="Filtrer par rôle"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value as AdminUserRole | '');
            setPage(1);
          }}
          className="h-9 rounded-[var(--radius-control)] border border-admin-border bg-admin-surface px-3 text-sm text-admin-ink"
        >
          <option value="">Tous les rôles</option>
          {ROLE_OPTIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <section className="rounded-[var(--radius-card)] border border-admin-border bg-admin-surface p-6">
        {usersQuery.isLoading ? (
          <StateBlock kind="loading" title="Chargement des utilisateurs" />
        ) : data && data.data.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-admin-border text-xs text-admin-muted">
                    <th className="py-2.5 pr-4 font-medium">Utilisateur</th>
                    <th className="py-2.5 pr-4 font-medium">E-mail</th>
                    <th className="py-2.5 pr-4 font-medium">Rôle</th>
                    <th className="py-2.5 pr-4 font-medium">Statut</th>
                    <th className="py-2.5 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-admin-border">
                  {data.data.map((user) => (
                    <tr key={user.id}>
                      <td className="py-3 pr-4 font-medium text-admin-ink">
                        {user.firstName} {user.lastName}
                      </td>
                      <td className="py-3 pr-4 text-admin-secondary">{user.email}</td>
                      <td className="py-3 pr-4">
                        <select
                          aria-label={`Rôle de ${user.email}`}
                          value={user.role}
                          disabled={updateMutation.isPending}
                          onChange={(e) => {
                            setFeedback(null);
                            updateMutation.mutate({
                              id: user.id,
                              role: e.target.value as AdminUserRole,
                            });
                          }}
                          className="h-8 rounded-[var(--radius-control)] border border-admin-border bg-admin-bg px-2 text-xs text-admin-ink"
                        >
                          {ROLE_OPTIONS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 pr-4">
                        <Badge tone={user.isActive ? 'success' : 'neutral'}>
                          {user.isActive ? 'Actif' : 'Désactivé'}
                        </Badge>
                      </td>
                      <td className="py-3 text-right">
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={updateMutation.isPending}
                          onClick={() => {
                            setFeedback(null);
                            updateMutation.mutate({ id: user.id, isActive: !user.isActive });
                          }}
                        >
                          {user.isActive ? 'Désactiver' : 'Réactiver'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {data.meta.totalPages > 1 ? (
              <div className="mt-4 flex items-center justify-between text-xs text-admin-secondary">
                <span>
                  Page {data.meta.page} / {data.meta.totalPages} ({data.meta.total} comptes)
                </span>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Précédent
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={page >= data.meta.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Suivant
                  </Button>
                </div>
              </div>
            ) : null}
          </>
        ) : (
          <StateBlock kind="empty" title="Aucun utilisateur trouvé" />
        )}
      </section>
    </div>
  );
}
