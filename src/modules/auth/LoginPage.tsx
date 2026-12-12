import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ApiError } from '../../services/api-client';
import { authService } from '../../services/auth.service';

const loginSchema = z.object({
  email: z.string().trim().email('Adresse e-mail invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const { user } = await authService.login(values);
      await queryClient.invalidateQueries({ queryKey: ['cart'] });
      await queryClient.invalidateQueries({ queryKey: ['auth-me'] });
      const from = (location.state as { from?: string } | null)?.from;
      const isAdmin = user.role !== 'CUSTOMER';
      if (isAdmin) {
        navigate(from && from.startsWith('/admin') ? from : '/admin');
      } else {
        navigate('/compte');
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setServerError(error.message);
      } else {
        setServerError('Impossible de joindre le serveur pour le moment.');
      }
    }
  };

  return (
    <section className="mx-auto max-w-md rounded-[var(--radius-panel)] border border-border bg-surface p-6 sm:p-8">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink">
        Connexion
      </h1>
      <p className="mt-2 text-sm text-ink-secondary">
        Accédez à vos commandes, adresses de livraison et téléchargements numériques.
      </p>

      {serverError ? (
        <div
          role="alert"
          className="mt-5 rounded-[var(--radius-control)] bg-error-soft px-3.5 py-2.5 text-sm text-error"
        >
          {serverError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 flex flex-col gap-4">
        <Input
          label="Adresse e-mail"
          type="email"
          autoComplete="email"
          placeholder="nom@exemple.sn"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Mot de passe"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="flex justify-end">
          <Link to="/mot-de-passe-oublie" className="text-[13px] text-ink-secondary hover:text-ink">
            Mot de passe oublié
          </Link>
        </div>

        <Button type="submit" size="lg" fullWidth disabled={isSubmitting}>
          {isSubmitting ? 'Connexion en cours...' : 'Se connecter'}
        </Button>
      </form>

      <p className="mt-6 border-t border-border pt-5 text-sm text-ink-secondary">
        Pas encore de compte ?{' '}
        <Link to="/inscription" className="font-medium text-accent-ink hover:underline">
          Créer un compte
        </Link>
      </p>
    </section>
  );
}
