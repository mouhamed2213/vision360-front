import { SeoHead } from '../../components/shared/SeoHead';

export function ContactPage() {
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-6">
      <SeoHead
        title="Contact"
        description="Contacter le service client Vision 360 à Dakar (Sénégal)."
      />
      <header className="border-b border-border pb-5">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink sm:text-4xl">
          Contact
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Une question sur une commande, une livraison à Dakar ou un produit numérique ?
        </p>
      </header>

      <section className="grid gap-4 rounded-[var(--radius-card)] border border-border bg-surface p-6 text-sm text-ink-secondary sm:grid-cols-2">
        <div>
          <h2 className="font-medium text-ink">Service client</h2>
          <p className="mt-1">Du lundi au samedi, de 9 h à 19 h (GMT).</p>
          <p className="mt-2 font-medium text-ink">contact@vision360.sn</p>
          <p className="text-ink">+221 77 000 00 00</p>
        </div>
        <div>
          <h2 className="font-medium text-ink">Zone de livraison</h2>
          <p className="mt-1">
            Livraison assurée dans les zones actives de Dakar, tarifs fixes affichés en FCFA avant
            validation.
          </p>
        </div>
      </section>
    </article>
  );
}

export function TermsPage() {
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-6">
      <SeoHead
        title="Conditions générales de vente"
        description="Conditions générales de vente de la boutique Vision 360 (Sénégal, FCFA)."
      />
      <header className="border-b border-border pb-5">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink sm:text-4xl">
          Conditions générales de vente
        </h1>
      </header>
      <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-border bg-surface p-6 text-sm leading-6 text-ink-secondary">
        <section>
          <h2 className="font-medium text-ink">1. Prix et devise</h2>
          <p className="mt-1">
            Tous les prix sont exprimés en francs CFA (XOF), toutes taxes comprises. Les frais de
            livraison à Dakar sont fixes par zone et indiqués avant la confirmation de commande.
          </p>
        </section>
        <section>
          <h2 className="font-medium text-ink">2. Paiement</h2>
          <p className="mt-1">
            Le paiement à la livraison est disponible pour les articles physiques à Dakar. Les
            moyens mobile money (Wave, Orange Money) peuvent être activés ou désactivés par
            l’administration.
          </p>
        </section>
        <section>
          <h2 className="font-medium text-ink">3. Produits numériques</h2>
          <p className="mt-1">
            Les fichiers numériques sont accessibles via un lien personnel temporaire à nombre de
            téléchargements limité dès confirmation du paiement.
          </p>
        </section>
      </div>
    </article>
  );
}

export function PrivacyPage() {
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-6">
      <SeoHead
        title="Politique de confidentialité"
        description="Protection des données personnelles des clients Vision 360."
      />
      <header className="border-b border-border pb-5">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-normal text-ink sm:text-4xl">
          Politique de confidentialité
        </h1>
      </header>
      <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-border bg-surface p-6 text-sm leading-6 text-ink-secondary">
        <section>
          <h2 className="font-medium text-ink">1. Données collectées</h2>
          <p className="mt-1">
            Nous collectons uniquement les informations nécessaires au traitement de vos commandes,
            à la livraison à Dakar et à l’accès à votre espace client (nom, e-mail, téléphone,
            adresses).
          </p>
        </section>
        <section>
          <h2 className="font-medium text-ink">2. Sécurité et sessions</h2>
          <p className="mt-1">
            Les mots de passe sont chiffrés (Argon2id) et les sessions protégées par cookies
            HttpOnly sécurisés.
          </p>
        </section>
        <section>
          <h2 className="font-medium text-ink">3. Suppression de compte</h2>
          <p className="mt-1">
            Vous pouvez demander la suppression de votre compte depuis l’espace « Mon compte ». Vos
            données de profil et adresses sont anonymisées et effacées, tandis que les pièces
            comptables des commandes passées sont conservées conformément aux obligations légales.
          </p>
        </section>
      </div>
    </article>
  );
}
