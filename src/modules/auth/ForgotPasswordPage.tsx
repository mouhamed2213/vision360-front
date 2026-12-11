import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { StateBlock } from '../../components/ui/StateBlock';
import { authService } from '../../services/auth.service';

const forgotSchema = z.object({
  email: z.string().trim().email('Adresse e-mail invalide'),
});

type ForgotFormValues = z.infer<typeof forgotSchema>;

export function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotFormValues>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (values: ForgotFormValues) => {
    try {
      await authService.forgotPassword(values.email);
    } finally {
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <section className="mx-auto max-w-md">
        <StateBlock
          kind="success"
          title="Demande enregistrée"
          description="Si un compte actif correspond à cette adresse, un lien de réinitialisation vient d’être envoyé."
          action={
            <Link to="/connexion">
              <Button variant="secondary">Retour à la connexion</Button>
            </Link>
          }
        />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-md rounded-[var(--radius-panel)] border border-border bg-surface p-6 sm:p-8">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink">
        Réinitialiser le mot de passe
      </h1>
      <p className="mt-2 text-sm text-ink-secondary">
        Indiquez votre adresse e-mail pour recevoir un lien à usage unique.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 flex flex-col gap-4">
        <Input
          label="Adresse e-mail"
          type="email"
          autoComplete="email"
          placeholder="nom@exemple.sn"
          error={errors.email?.message}
          {...register('email')}
        />

        <Button type="submit" size="lg" fullWidth disabled={isSubmitting}>
          {isSubmitting ? 'Envoi en cours...' : 'Envoyer le lien'}
        </Button>
      </form>
    </section>
  );
}
