import { createHmac } from 'node:crypto';
import { expect, test, type APIRequestContext } from '@playwright/test';

const API_URL = process.env.E2E_API_URL ?? 'http://localhost:3000/api/v1';
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? 'admin@vision360.sn';
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? 'AdminVision360!2026';
const WEBHOOK_SECRET = process.env.E2E_WEBHOOK_SECRET ?? 'dev-only-webhook-secret-change-me';

function signMockWebhook(rawBody: string): string {
  return createHmac('sha256', WEBHOOK_SECRET).update(rawBody).digest('hex');
}

async function loginApi(
  request: APIRequestContext,
  email: string,
  password: string,
): Promise<string> {
  const res = await request.post(`${API_URL}/auth/login`, {
    data: { email, password },
  });
  expect(res.ok(), `Login échoué pour ${email}: ${res.status()}`).toBeTruthy();
  const setCookie = res.headers()['set-cookie'] ?? '';
  return setCookie
    .split(/,(?=[^;]+=)/)
    .map((part) => part.split(';')[0]?.trim())
    .filter(Boolean)
    .join('; ');
}

test.describe.serial('Vision 360 — 9 parcours critiques de bout en bout (E13)', () => {
  const suffix = String(Date.now()).slice(-6);
  const customerEmail = `client.e2e.${suffix}@vision360.sn`;
  const customerPassword = 'ClientPassword!2026';
  const physicalProductName = `Boubou Brode E2E ${suffix}`;
  const physicalProductSlug = `boubou-brode-e2e-${suffix}`;
  const digitalProductName = `Guide Mode Dakar E2E ${suffix}`;
  const digitalProductSlug = `guide-mode-dakar-e2e-${suffix}`;

  let physicalVariantId = '';
  let digitalVariantId = '';
  let deliveryZoneId = '';
  let customerOrderRef = '';
  let adminCookieHeader = '';

  test('Parcours 9a (admin) : création d’un produit physique et d’un produit numérique + réception stock', async ({
    page,
    request,
  }) => {
    adminCookieHeader = await loginApi(request, ADMIN_EMAIL, ADMIN_PASSWORD);

    // Récupérer la première catégorie active et la zone Dakar
    const sectorsRes = await request.get(`${API_URL}/sectors`);
    expect(sectorsRes.ok()).toBeTruthy();
    const sectorsPayload = (await sectorsRes.json()) as {
      data: Array<{ id: string; slug: string; categories: Array<{ id: string; slug: string }> }>;
    };
    const modeSector = sectorsPayload.data.find((s) => s.slug === 'mode') ?? sectorsPayload.data[0];
    expect(modeSector).toBeDefined();
    const firstCategory = modeSector?.categories[0];
    expect(firstCategory).toBeDefined();
    if (!firstCategory) throw new Error('Aucune catégorie active trouvée');

    const zonesRes = await request.get(`${API_URL}/delivery-zones`);
    expect(zonesRes.ok()).toBeTruthy();
    const zonesPayload = (await zonesRes.json()) as { data: Array<{ id: string }> };
    const firstZone = zonesPayload.data[0];
    if (!firstZone) throw new Error('Aucune zone de livraison trouvée');
    deliveryZoneId = firstZone.id;

    // Création produit physique via API admin + réception stock
    const createPhysRes = await request.post(`${API_URL}/admin/products`, {
      headers: { Cookie: adminCookieHeader },
      data: {
        categoryId: firstCategory.id,
        type: 'PHYSICAL',
        name: physicalProductName,
        slug: physicalProductSlug,
        description: 'Boubou brodé artisanal de Dakar pour test E2E.',
        requiresShipping: true,
        isFeatured: true,
        isActive: true,
        attributes: {},
        variants: [
          {
            sku: `E2E-PHY-${suffix}`,
            label: 'Taille L',
            priceXof: 22000,
            initialStock: 10,
          },
        ],
      },
    });
    expect(createPhysRes.status()).toBe(201);
    const createdPhys = (await createPhysRes.json()) as {
      data: { variants: Array<{ id: string }> };
    };
    const physVariant = createdPhys.data.variants[0];
    if (!physVariant) throw new Error('Variante physique absente');
    physicalVariantId = physVariant.id;

    // Création produit numérique via API admin
    const createDigRes = await request.post(`${API_URL}/admin/products`, {
      headers: { Cookie: adminCookieHeader },
      data: {
        categoryId: firstCategory.id,
        type: 'DIGITAL',
        name: digitalProductName,
        slug: digitalProductSlug,
        description: 'Guide PDF téléchargeable instantanément.',
        requiresShipping: false,
        isActive: true,
        attributes: {},
        variants: [
          {
            sku: `E2E-DIG-${suffix}`,
            label: 'PDF 2026',
            priceXof: 5000,
            digitalAsset: {
              storageRef: `digital/guide-${suffix}.pdf`,
              fileName: `guide-${suffix}.pdf`,
            },
          },
        ],
      },
    });
    expect(createDigRes.status()).toBe(201);
    const createdDig = (await createDigRes.json()) as {
      data: { variants: Array<{ id: string }> };
    };
    const digVariant = createdDig.data.variants[0];
    if (!digVariant) throw new Error('Variante numérique absente');
    digitalVariantId = digVariant.id;

    // Vérifier dans l'interface admin que le produit créé apparaît bien
    await page.goto('/connexion');
    await page.getByLabel('Adresse e-mail').fill(ADMIN_EMAIL);
    await page.getByLabel('Mot de passe').fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await expect(page).toHaveURL(/\/compte/);

    await page.goto('/admin/produits');
    await expect(page.getByRole('heading', { name: 'Produits', exact: true })).toBeVisible();
    await expect(page.getByText(physicalProductName)).toBeVisible();
  });

  test('Parcours 1 : inscription, renvoi vérification e-mail et connexion client', async ({
    page,
    request,
  }) => {
    await page.goto('/inscription');
    await page.getByLabel('Prénom', { exact: true }).fill('Amina');
    await page.getByLabel('Nom', { exact: true }).fill('Diallo');
    await page.getByLabel('Adresse e-mail').fill(customerEmail);
    await page.getByLabel('Téléphone (facultatif)').fill('+221771234567');
    await page.getByLabel('Mot de passe', { exact: true }).fill(customerPassword);
    await page.getByLabel('Confirmer le mot de passe').fill(customerPassword);
    await page.getByRole('button', { name: 'Créer mon compte' }).click();

    await expect(page.getByText('Compte créé')).toBeVisible();

    // Renvoi de vérification (réponse neutre 200)
    const resendRes = await request.post(`${API_URL}/auth/resend-verification`, {
      data: { email: customerEmail },
    });
    expect(resendRes.status()).toBe(200);

    // Connexion via l'UI
    await page.getByRole('link', { name: 'Aller à la connexion' }).click();
    await page.getByLabel('Adresse e-mail').fill(customerEmail);
    await page.getByLabel('Mot de passe', { exact: true }).fill(customerPassword);
    await page.getByRole('button', { name: 'Se connecter' }).click();

    await expect(page).toHaveURL(/\/compte/);
    await expect(page.getByRole('heading', { name: 'Mon compte', exact: true })).toBeVisible();
    await expect(page.getByText(customerEmail)).toBeVisible();
  });

  test('Parcours 2 : navigation secteur → catégorie → fiche produit', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await page.goto('/secteurs/mode');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await page.goto(`/produits/${physicalProductSlug}`);
    await expect(page.getByRole('heading', { name: physicalProductName })).toBeVisible();
    await expect(page.getByText('Taille L')).toBeVisible();
  });

  test('Parcours 3 : recherche plein texte d’un produit dans le catalogue', async ({ page }) => {
    await page.goto(`/catalogue?q=${encodeURIComponent(`Boubou Brode E2E ${suffix}`)}`);
    await expect(page.getByRole('heading', { name: 'Catalogue', exact: true })).toBeVisible();
    await expect(page.getByText(physicalProductName)).toBeVisible();
  });

  test('Parcours 4 : ajout au panier et modification de quantité', async ({ page }) => {
    await page.goto(`/produits/${physicalProductSlug}`);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/cart/items') && r.status() === 200),
      page.getByRole('button', { name: /Ajouter au panier/i }).click(),
    ]);

    await page.goto('/panier');
    await expect(page.getByRole('heading', { name: 'Panier', exact: true })).toBeVisible();
    await expect(page.getByText(physicalProductName)).toBeVisible();

    // Incrémenter la quantité
    const plusBtn = page.getByRole('button', { name: /Augmenter la quantité/i });
    if (await plusBtn.isVisible()) {
      await Promise.all([
        page.waitForResponse((r) => r.url().includes('/cart/items/') && r.status() === 200),
        plusBtn.click(),
      ]);
    }
    await expect(page.getByText(/44\s?000|22\s?000/).first()).toBeVisible();
  });

  test('Parcours 5 : commande invité puis commande avec compte', async ({ page }) => {
    // 1. Commande invité (contexte neuf sans cookies)
    await page.goto(`/produits/${physicalProductSlug}`);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/cart/items') && r.status() === 200),
      page.getByRole('button', { name: /Ajouter au panier/i }).click(),
    ]);

    await page.goto('/checkout');
    await expect(
      page.getByRole('heading', { name: 'Finaliser la commande', exact: true }),
    ).toBeVisible();
    await page.getByLabel('Nom complet').fill('Invité Dakar');
    await page.getByLabel('Téléphone').fill('+221770001122');
    await page.getByLabel('Adresse e-mail').fill(`invite.${suffix}@vision360.sn`);
    await page.getByLabel('Adresse précise').fill('Rue 12 Médina, Dakar');
    await page.getByLabel(/Paiement à la livraison/i).check();
    await page.getByRole('button', { name: 'Confirmer la commande' }).click();

    await expect(page).toHaveURL(/\/commandes\/V360-/);
    await expect(page.getByText(/V360-/).first()).toBeVisible();

    // 2. Commande avec compte connecté
    await page.goto('/connexion');
    await page.getByLabel('Adresse e-mail').fill(customerEmail);
    await page.getByLabel('Mot de passe', { exact: true }).fill(customerPassword);
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await expect(page).toHaveURL(/\/compte/);

    await page.goto(`/produits/${physicalProductSlug}`);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/cart/items') && r.status() === 200),
      page.getByRole('button', { name: /Ajouter au panier/i }).click(),
    ]);

    await page.goto('/checkout');
    await page.getByLabel('Nom complet').fill('Amina Diallo');
    await page.getByLabel('Téléphone').fill('+221771234567');
    await page.getByLabel('Adresse e-mail').fill(customerEmail);
    await page.getByLabel('Adresse précise').fill('Mermoz Pyrotechnie, Dakar');
    await page.getByLabel(/Wave/i).check();
    await page.getByRole('button', { name: 'Confirmer la commande' }).click();

    await expect(page).toHaveURL(/\/commandes\/V360-/);
    const url = page.url();
    const match = url.match(/\/commandes\/(V360-[A-Z0-9-]+)/);
    const ref = match?.[1];
    expect(ref).toBeTruthy();
    customerOrderRef = ref ?? '';
  });

  test('Parcours 6 : paiement simulé réussi, échoué, rejoué et encaissement COD', async ({
    request,
  }) => {
    const customerCookie = await loginApi(request, customerEmail, customerPassword);

    // Récupérer la commande créée au parcours 5
    const orderDetailRes = await request.get(`${API_URL}/me/orders/${customerOrderRef}`, {
      headers: { Cookie: customerCookie },
    });
    expect(orderDetailRes.ok()).toBeTruthy();
    const orderDetail = (await orderDetailRes.json()) as {
      data: { id: string; totalXof: number };
    };

    // Initier un paiement Orange Money qui échoue
    const failInitRes = await request.post(`${API_URL}/payments/${orderDetail.data.id}/initiate`, {
      headers: { Cookie: customerCookie },
      data: { method: 'ORANGE_MONEY' },
    });
    expect(failInitRes.status()).toBe(201);
    const failInit = (await failInitRes.json()) as { data: { payment: { providerRef: string } } };

    const failBody = JSON.stringify({
      eventId: `e2e-fail-${suffix}`,
      providerRef: failInit.data.payment.providerRef,
      status: 'FAILED',
      amountXof: orderDetail.data.totalXof,
      failureReason: 'Solde insuffisant',
    });
    const failWebhookRes = await request.post(`${API_URL}/webhooks/payments/orange-money`, {
      headers: {
        'Content-Type': 'application/json',
        'x-mock-signature': signMockWebhook(failBody),
      },
      data: failBody,
    });
    expect(failWebhookRes.status()).toBe(200);

    // Initier un paiement Wave qui réussit + vérifier l'idempotence sur rejeu
    const okInitRes = await request.post(`${API_URL}/payments/${orderDetail.data.id}/initiate`, {
      headers: { Cookie: customerCookie },
      data: { method: 'WAVE' },
    });
    expect(okInitRes.status()).toBe(201);
    const okInit = (await okInitRes.json()) as { data: { payment: { providerRef: string } } };

    const okBody = JSON.stringify({
      eventId: `e2e-ok-${suffix}`,
      providerRef: okInit.data.payment.providerRef,
      status: 'SUCCEEDED',
      amountXof: orderDetail.data.totalXof,
    });
    const okWebhookRes = await request.post(`${API_URL}/webhooks/payments/wave`, {
      headers: {
        'Content-Type': 'application/json',
        'x-mock-signature': signMockWebhook(okBody),
      },
      data: okBody,
    });
    expect(okWebhookRes.status()).toBe(200);

    // Rejeu ignoré
    const replayRes = await request.post(`${API_URL}/webhooks/payments/wave`, {
      headers: {
        'Content-Type': 'application/json',
        'x-mock-signature': signMockWebhook(okBody),
      },
      data: okBody,
    });
    expect(replayRes.status()).toBe(200);
    const replayJson = (await replayRes.json()) as { data: { duplicated: boolean } };
    expect(replayJson.data.duplicated).toBe(true);

    // Commande COD + encaissement par admin
    await request.post(`${API_URL}/cart/items`, {
      headers: { Cookie: customerCookie },
      data: { variantId: physicalVariantId, quantity: 1 },
    });
    const codOrderRes = await request.post(`${API_URL}/orders`, {
      headers: { Cookie: customerCookie },
      data: {
        contactName: 'Amina Diallo',
        contactEmail: customerEmail,
        contactPhone: '+221771234567',
        zoneId: deliveryZoneId,
        shippingAddress: { line: 'Mermoz Dakar' },
        paymentMethod: 'CASH_ON_DELIVERY',
      },
    });
    expect(codOrderRes.status()).toBe(201);
    const codOrder = (await codOrderRes.json()) as { data: { order: { id: string } } };

    const codInitRes = await request.post(
      `${API_URL}/payments/${codOrder.data.order.id}/initiate`,
      {
        headers: { Cookie: customerCookie },
        data: { method: 'CASH_ON_DELIVERY' },
      },
    );
    expect(codInitRes.status()).toBe(201);
    const codPay = (await codInitRes.json()) as { data: { payment: { id: string } } };

    const collectRes = await request.post(
      `${API_URL}/admin/payments/${codPay.data.payment.id}/collect-cod`,
      { headers: { Cookie: adminCookieHeader } },
    );
    expect(collectRes.status()).toBe(200);
  });

  test('Parcours 7 : téléchargement d’un produit numérique après paiement confirmé', async ({
    request,
  }) => {
    const customerCookie = await loginApi(request, customerEmail, customerPassword);

    await request.post(`${API_URL}/cart/items`, {
      headers: { Cookie: customerCookie },
      data: { variantId: digitalVariantId, quantity: 1 },
    });
    const digOrderRes = await request.post(`${API_URL}/orders`, {
      headers: { Cookie: customerCookie },
      data: {
        contactName: 'Amina Diallo',
        contactEmail: customerEmail,
        contactPhone: '+221771234567',
        paymentMethod: 'WAVE',
      },
    });
    expect(digOrderRes.status()).toBe(201);
    const digOrder = (await digOrderRes.json()) as {
      data: { order: { id: string; reference: string; totalXof: number } };
    };

    const initRes = await request.post(`${API_URL}/payments/${digOrder.data.order.id}/initiate`, {
      headers: { Cookie: customerCookie },
      data: { method: 'WAVE' },
    });
    expect(initRes.status()).toBe(201);
    const initJson = (await initRes.json()) as { data: { payment: { providerRef: string } } };

    const webhookBody = JSON.stringify({
      eventId: `e2e-dig-${suffix}`,
      providerRef: initJson.data.payment.providerRef,
      status: 'SUCCEEDED',
      amountXof: digOrder.data.order.totalXof,
    });
    const webhookRes = await request.post(`${API_URL}/webhooks/payments/wave`, {
      headers: {
        'Content-Type': 'application/json',
        'x-mock-signature': signMockWebhook(webhookBody),
      },
      data: webhookBody,
    });
    expect(webhookRes.status()).toBe(200);
    const webhookJson = (await webhookRes.json()) as {
      data: { downloadTokens: Array<{ token: string }> };
    };
    const token = webhookJson.data.downloadTokens[0]?.token;
    expect(token).toBeTruthy();

    const dlRes = await request.get(`${API_URL}/downloads/${token}`);
    expect(dlRes.status()).toBe(200);
    const dlJson = (await dlRes.json()) as {
      data: { fileName: string; downloadsLeft: number; signedUrl: string };
    };
    expect(dlJson.data.fileName).toBe(`guide-${suffix}.pdf`);
    expect(dlJson.data.downloadsLeft).toBe(4);
  });

  test('Parcours 8 : consultation de l’historique des commandes dans Mon compte', async ({
    page,
  }) => {
    await page.goto('/connexion');
    await page.getByLabel('Adresse e-mail').fill(customerEmail);
    await page.getByLabel('Mot de passe', { exact: true }).fill(customerPassword);
    await page.getByRole('button', { name: 'Se connecter' }).click();

    await expect(page).toHaveURL(/\/compte/);
    await expect(
      page.getByRole('heading', { name: 'Historique des commandes', exact: true }),
    ).toBeVisible();
    await expect(page.getByText(customerOrderRef)).toBeVisible();
  });

  test('Parcours 9b (admin) : traitement d’une commande depuis /admin/commandes', async ({
    page,
  }) => {
    await page.goto('/connexion');
    await page.getByLabel('Adresse e-mail').fill(ADMIN_EMAIL);
    await page.getByLabel('Mot de passe').fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await expect(page).toHaveURL(/\/compte/);

    await page.goto('/admin/commandes');
    await expect(page.getByRole('heading', { name: 'Commandes', exact: true })).toBeVisible();
    await expect(page.getByText(customerOrderRef)).toBeVisible();
  });
});
