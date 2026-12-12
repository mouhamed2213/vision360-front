import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { StateBlock } from '../../components/ui/StateBlock';
import { ApiError } from '../../services/api-client';
import { authService } from '../../services/auth.service';

const registerSchema = z
  .object({
    firstName: z.string().trim().min(1, 'Prénom requis'),
    lastName: z.string().trim().min(1, 'Nom requis'),
    email: z.string().trim().email('Adresse e-mail invalide'),
    phone: z.string().trim().optional(),
    password: z.string().min(8, 'Au moins 8 caractères'),
    confirmPassword: z.string().min(1, 'Veuillez confirmer le mot de passe'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Les mots de passe ne correspondent pas',
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [createdEmail, setCreatedEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      await authService.register({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
        ...(values.phone ? { phone: values.phone } : {}),
      });
      setCreatedEmail(values.email);
    } catch (error) {
      if (error instanceof ApiError) {
        setServerError(error.message);
      } else {
        setServerError('Impossible de créer le compte pour le moment.');
      }
    }
  };

  if (createdEmail) {
    return (
      <section className="mx-auto max-w-md">
        <StateBlock
          kind="success"
          title="Compte créé"
          description={`Un e-mail de vérification a été envoyé à ${createdEmail}. Vous pouvez déjà vous connecter.`}
          action={
            <Link to="/connexion">
              <Button>Aller à la connexion</Button>
            </Link>
          }
        />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-md rounded-[var(--radius-panel)] border border-border bg-surface p-6 sm:p-8">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink">
        Créer un compte
      </h1>
      <p className="mt-2 text-sm text-ink-secondary">
        Enregistrez vos adresses à Dakar et suivez vos commandes en un endroit.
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Prénom"
            autoComplete="given-name"
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <Input
            label="Nom"
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
        </div>

        <Input
          label="Adresse e-mail"
          type="email"
          autoComplete="email"
          placeholder="nom@exemple.sn"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Téléphone (facultatif)"
          type="tel"
          autoComplete="tel"
          placeholder="+221 77 000 00 00"
          error={errors.phone?.message}
          {...register('phone')}
        />

        <Input
          label="Mot de passe"
          type="password"
          autoComplete="new-password"
          hint="8 caractères minimum"
          error={errors.password?.message}
          {...register('password')}
        />

        <Input
          label="Confirmer le mot de passe"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button type="submit" size="lg" fullWidth disabled={isSubmitting}>
          {isSubmitting ? 'Création en cours...' : 'Créer mon compte'}
        </Button>
      </form>

      <p className="mt-6 border-t border-border pt-5 text-sm text-ink-secondary">
        Déjà inscrit ?{' '}
        <Link to="/connexion" className="font-medium text-accent-ink hover:underline">
          Se connecter
        </Link>
      </p>
    </section>
  );
}
