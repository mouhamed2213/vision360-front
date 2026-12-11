import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Price } from '../../components/ui/Price';

type PaymentChoice = 'WAVE' | 'ORANGE_MONEY' | 'CASH_ON_DELIVERY';

export function CheckoutPage() {
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState<PaymentChoice>('WAVE');
  const [zone, setZone] = useState('Dakar — Plateau / Mermoz');

  const subtotalXof = 26000;
  const shippingFeeXof = 2000;
  const totalXof = subtotalXof + shippingFeeXof;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    navigate('/commandes/V360-261211-000142');
  };

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink sm:text-4xl">
          Finaliser la commande
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Commande invité activée par défaut. Aucun compte obligatoire.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <section className="rounded-[var(--radius-card)] border border-border bg-surface p-6">
            <h2 className="text-base font-medium text-ink">1. Coordonnées</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input label="Nom complet" required defaultValue="Fatou Ndiaye" />
              <Input label="Téléphone" type="tel" required defaultValue="+221 77 412 88 10" />
              <div className="sm:col-span-2">
                <Input
                  label="Adresse e-mail"
                  type="email"
                  required
                  defaultValue="fatou.ndiaye@exemple.sn"
                  hint="Utilisée pour le reçu et vos liens de téléchargement"
                />
              </div>
            </div>
          </section>

          <section className="rounded-[var(--radius-card)] border border-border bg-surface p-6">
            <h2 className="text-base font-medium text-ink">2. Livraison à Dakar</h2>
            <div className="mt-4 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="delivery-zone" className="text-sm font-medium text-ink">
                  Zone de livraison
                </label>
                <select
                  id="delivery-zone"
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  className="h-11 rounded-[var(--radius-control)] border border-border-strong bg-surface px-3 text-sm text-ink"
                >
                  <option value="Dakar — Plateau / Mermoz">
                    Dakar — Plateau / Mermoz (2 000 FCFA)
                  </option>
                  <option value="Dakar — Almadies / Ngor">
                    Dakar — Almadies / Ngor (2 000 FCFA)
                  </option>
                </select>
              </div>
              <Input
                label="Adresse précise et point de repère"
                required
                defaultValue="Rue MZ-42, près de la boulangerie"
              />
            </div>
          </section>

          <section className="rounded-[var(--radius-card)] border border-border bg-surface p-6">
            <h2 className="text-base font-medium text-ink">3. Moyen de paiement</h2>
            <p className="mt-1 text-xs text-ink-muted">
              Wave et Orange Money fonctionnent en mode simulé durant le MVP.
            </p>
            <div className="mt-4 flex flex-col gap-2.5" role="radiogroup" aria-label="Paiement">
              {[
                {
                  id: 'WAVE' as const,
                  title: 'Wave (simulé)',
                  desc: 'Confirmation instantanée en environnement de démonstration.',
                },
                {
                  id: 'ORANGE_MONEY' as const,
                  title: 'Orange Money (simulé)',
                  desc: 'Confirmation instantanée en environnement de démonstration.',
                },
                {
                  id: 'CASH_ON_DELIVERY' as const,
                  title: 'Paiement à la livraison',
                  desc: 'Réglez en espèces ou mobile money au livreur à Dakar.',
                },
              ].map((option) => {
                const selected = paymentMethod === option.id;
                return (
                  <label
                    key={option.id}
                    className={[
                      'flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] border p-4 transition-colors duration-150',
                      selected
                        ? 'border-accent bg-accent-soft/50'
                        : 'border-border-strong bg-bg/50 hover:bg-raised',
                    ].join(' ')}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={option.id}
                      checked={selected}
                      onChange={() => setPaymentMethod(option.id)}
                      className="mt-1 accent-[var(--color-accent)]"
                    />
                    <div>
                      <span className="block text-sm font-medium text-ink">{option.title}</span>
                      <span className="block text-xs text-ink-secondary">{option.desc}</span>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-[var(--radius-panel)] border border-border-strong bg-surface p-6 shadow-[var(--shadow-xs)]">
            <div className="flex items-baseline justify-between border-b border-dashed border-border-strong pb-4">
              <h2 className="text-base font-medium text-ink">Ticket de commande</h2>
              <span className="text-xs text-ink-muted">Aperçu E4</span>
            </div>

            <ul className="divide-y divide-border py-3 text-sm">
              <li className="flex justify-between gap-4 py-2.5">
                <span className="text-ink-secondary">1 × Chemise en coton tissé (M)</span>
                <Price amountXof={18500} size="sm" />
              </li>
              <li className="flex justify-between gap-4 py-2.5">
                <span className="text-ink-secondary">1 × Guide pratique PME (PDF)</span>
                <Price amountXof={7500} size="sm" />
              </li>
            </ul>

            <dl className="flex flex-col gap-2 border-t border-dashed border-border-strong pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-secondary">Sous-total</dt>
                <dd>
                  <Price amountXof={subtotalXof} size="sm" />
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-secondary">Livraison ({zone})</dt>
                <dd>
                  <Price amountXof={shippingFeeXof} size="sm" />
                </dd>
              </div>
              <div className="mt-2 flex items-baseline justify-between border-t border-border pt-3">
                <dt className="text-base font-medium text-ink">Total à payer</dt>
                <dd>
                  <Price amountXof={totalXof} size="lg" />
                </dd>
              </div>
            </dl>

            <Button type="submit" size="lg" fullWidth className="mt-6">
              Confirmer la commande
            </Button>
          </div>
        </aside>
      </form>
    </div>
  );
}
