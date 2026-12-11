/**
 * Données de démonstration LOCALES AU FRONTEND pour l'aperçu design E4 uniquement.
 * Remplacées par les appels API réels à partir de E5 (secteurs), E6 (catalogue), E8 (panier), E9 (commandes).
 */

export interface DemoSector {
  slug: string;
  name: string;
  summary: string;
  categories: Array<{ slug: string; name: string }>;
}

export interface DemoProductVariant {
  id: string;
  label: string;
  sku: string;
  priceXof: number;
  stockAvailable: number;
}

export interface DemoProduct {
  id: string;
  slug: string;
  name: string;
  sectorSlug: string;
  categorySlug: string;
  categoryName: string;
  type: 'PHYSICAL' | 'DIGITAL';
  shortDescription: string;
  description: string;
  toneHex: string;
  imageAlt: string;
  attributes: Array<{ label: string; value: string }>;
  variants: DemoProductVariant[];
  isFeatured?: boolean;
}

export interface DemoOrder {
  reference: string;
  customerName: string;
  customerPhone: string;
  zone: string;
  status: 'PENDING_PAYMENT' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  paymentMethod: 'WAVE' | 'ORANGE_MONEY' | 'CASH_ON_DELIVERY';
  totalXof: number;
  createdAt: string;
  itemsCount: number;
}

export const DEMO_SECTORS: DemoSector[] = [
  {
    slug: 'mode',
    name: 'Mode',
    summary: 'Tenues en coton tissé, chaussures et maroquinerie conçues pour le quotidien.',
    categories: [
      { slug: 'vetements', name: 'Vêtements' },
      { slug: 'chaussures', name: 'Chaussures' },
      { slug: 'accessoires', name: 'Accessoires' },
    ],
  },
  {
    slug: 'maison',
    name: 'Maison',
    summary: 'Textiles en lin, arts de la table et objets durables pour l’intérieur.',
    categories: [
      { slug: 'decoration', name: 'Décoration' },
      { slug: 'cuisine', name: 'Cuisine' },
      { slug: 'linge-de-maison', name: 'Linge de maison' },
    ],
  },
  {
    slug: 'high-tech',
    name: 'High-tech',
    summary: 'Accessoires mobiles, bureautique et guides numériques téléchargeables.',
    categories: [
      { slug: 'smartphones', name: 'Smartphones' },
      { slug: 'informatique', name: 'Informatique' },
      { slug: 'audio-accessoires', name: 'Audio & accessoires' },
    ],
  },
  {
    slug: 'alimentation',
    name: 'Alimentation',
    summary: 'Café Touba torréfié, infusions de bissap et épicerie fine du Sénégal.',
    categories: [
      { slug: 'epicerie', name: 'Épicerie' },
      { slug: 'boissons', name: 'Boissons' },
      { slug: 'produits-locaux', name: 'Produits locaux' },
    ],
  },
];

export const DEMO_PRODUCTS: DemoProduct[] = [
  {
    id: 'demo-p1',
    slug: 'chemise-coton-tisse-dakar',
    name: 'Chemise en coton tissé',
    sectorSlug: 'mode',
    categorySlug: 'vetements',
    categoryName: 'Vêtements',
    type: 'PHYSICAL',
    shortDescription: 'Coton respirant 100 %, coupe droite, col officier.',
    description:
      'Confectionnée en coton peigné respirant adapté au climat de Dakar. Coutures renforcées et boutons en nacre naturelle.',
    toneHex: '#d9cfc2',
    imageAlt: 'Chemise en coton tissé sable clair pliée sur fond neutre',
    attributes: [
      { label: 'Matière', value: '100 % coton' },
      { label: 'Coupe', value: 'Droite' },
      { label: 'Entretien', value: 'Lavage 30 °C' },
    ],
    variants: [
      {
        id: 'v1-m',
        label: 'Sable — Taille M',
        sku: 'MOD-CHM-M',
        priceXof: 18500,
        stockAvailable: 7,
      },
      {
        id: 'v1-l',
        label: 'Sable — Taille L',
        sku: 'MOD-CHM-L',
        priceXof: 18500,
        stockAvailable: 4,
      },
      {
        id: 'v1-xl',
        label: 'Écru — Taille XL',
        sku: 'MOD-CHM-XL',
        priceXof: 19500,
        stockAvailable: 0,
      },
    ],
    isFeatured: true,
  },
  {
    id: 'demo-p2',
    slug: 'sandales-cuir-ngor',
    name: 'Sandales en cuir tannage végétal',
    sectorSlug: 'mode',
    categorySlug: 'chaussures',
    categoryName: 'Chaussures',
    type: 'PHYSICAL',
    shortDescription: 'Cuir pleine fleur cousu main, semelle crêpe souple.',
    description:
      'Sandales assemblées à la main avec brides en cuir souple et semelle amortissante conçue pour la marche urbaine.',
    toneHex: '#c8b29b',
    imageAlt: 'Paire de sandales en cuir brun naturel vue de dessus',
    attributes: [
      { label: 'Matière', value: 'Cuir pleine fleur' },
      { label: 'Semelle', value: 'Caoutchouc naturel' },
    ],
    variants: [
      { id: 'v2-41', label: 'Pointure 41', sku: 'MOD-SND-41', priceXof: 24000, stockAvailable: 5 },
      { id: 'v2-43', label: 'Pointure 43', sku: 'MOD-SND-43', priceXof: 24000, stockAvailable: 3 },
    ],
    isFeatured: true,
  },
  {
    id: 'demo-p3',
    slug: 'carafe-gres-mat',
    name: 'Carafe en grès mat 1,2 L',
    sectorSlug: 'maison',
    categorySlug: 'cuisine',
    categoryName: 'Cuisine',
    type: 'PHYSICAL',
    shortDescription: 'Grès tourné à la main, intérieur émaillé alimentaire.',
    description:
      'Carafe stable à bec verseur net, garde l’eau fraîche naturellement sur la table. Compatible lave-vaisselle.',
    toneHex: '#d5cbbd',
    imageAlt: 'Carafe en grès beige mat de 1,2 litre',
    attributes: [
      { label: 'Contenance', value: '1,2 litre' },
      { label: 'Finition', value: 'Grès mat extérieur' },
    ],
    variants: [
      {
        id: 'v3-std',
        label: 'Grès sable 1,2 L',
        sku: 'MAI-CRF-12',
        priceXof: 14500,
        stockAvailable: 9,
      },
    ],
    isFeatured: true,
  },
  {
    id: 'demo-p4',
    slug: 'batterie-externe-20000-usb-c',
    name: 'Batterie externe 20 000 mAh USB-C',
    sectorSlug: 'high-tech',
    categorySlug: 'smartphones',
    categoryName: 'Smartphones',
    type: 'PHYSICAL',
    shortDescription: 'Charge rapide 30 W, double port USB-C, affichage LED.',
    description:
      'Autonomie fiable pour recharger un smartphone jusqu’à quatre fois. Protection intégrée contre les surtensions.',
    toneHex: '#cfd2d6',
    imageAlt: 'Batterie externe compacte gris anthracite avec port USB-C',
    attributes: [
      { label: 'Capacité', value: '20 000 mAh' },
      { label: 'Puissance', value: '30 W Power Delivery' },
      { label: 'Garantie', value: '12 mois' },
    ],
    variants: [
      {
        id: 'v4-blk',
        label: 'Anthracite — 20 000 mAh',
        sku: 'TEC-PWR-20K',
        priceXof: 22000,
        stockAvailable: 12,
      },
    ],
    isFeatured: true,
  },
  {
    id: 'demo-p5',
    slug: 'guide-gestion-budget-pme-senegal',
    name: 'Guide pratique de gestion PME (PDF)',
    sectorSlug: 'high-tech',
    categorySlug: 'informatique',
    categoryName: 'Informatique',
    type: 'DIGITAL',
    shortDescription: 'Téléchargement immédiat après paiement, 84 pages + modèles.',
    description:
      'Manuel numérique complet sur la trésorerie, la facturation et le suivi de stock pour commerçants au Sénégal. Livré par lien de téléchargement sécurisé.',
    toneHex: '#d8d4cc',
    imageAlt: 'Couverture du guide pratique de gestion PME au format numérique',
    attributes: [
      { label: 'Format', value: 'PDF + feuilles de calcul' },
      { label: 'Livraison', value: 'Téléchargement immédiat' },
    ],
    variants: [
      {
        id: 'v5-pdf',
        label: 'Édition numérique complète',
        sku: 'DIG-PME-01',
        priceXof: 7500,
        stockAvailable: 999,
      },
    ],
  },
  {
    id: 'demo-p6',
    slug: 'cafe-touba-moulu-500g',
    name: 'Café Touba torréfié moulu 500 g',
    sectorSlug: 'alimentation',
    categorySlug: 'boissons',
    categoryName: 'Boissons',
    type: 'PHYSICAL',
    shortDescription: 'Torréfaction artisanale aux grains de diar, sachet hermétique.',
    description:
      'Mélange équilibré torréfié en petites fournées à Dakar et conditionné avec valve fraîcheur pour préserver les arômes.',
    toneHex: '#cabda9',
    imageAlt: 'Sachet kraft de 500 g de café Touba moulu',
    attributes: [
      { label: 'Poids net', value: '500 g' },
      { label: 'Origine', value: 'Torréfié au Sénégal' },
    ],
    variants: [
      {
        id: 'v6-500',
        label: 'Sachet 500 g',
        sku: 'ALI-CAF-500',
        priceXof: 4500,
        stockAvailable: 18,
      },
      { id: 'v6-1kg', label: 'Sachet 1 kg', sku: 'ALI-CAF-1KG', priceXof: 8500, stockAvailable: 6 },
    ],
  },
];

export const DEMO_ORDERS: DemoOrder[] = [
  {
    reference: 'V360-261211-000142',
    customerName: 'Fatou Ndiaye',
    customerPhone: '+221 77 412 88 10',
    zone: 'Dakar — Mermoz',
    status: 'CONFIRMED',
    paymentMethod: 'WAVE',
    totalXof: 26000,
    createdAt: '2026-12-11T10:15:00Z',
    itemsCount: 2,
  },
  {
    reference: 'V360-261211-000141',
    customerName: 'Mamadou Sarr',
    customerPhone: '+221 76 305 19 44',
    zone: 'Dakar — Plateau',
    status: 'PROCESSING',
    paymentMethod: 'CASH_ON_DELIVERY',
    totalXof: 24000,
    createdAt: '2026-12-11T09:02:00Z',
    itemsCount: 1,
  },
  {
    reference: 'V360-261210-000140',
    customerName: 'Aïssatou Ba',
    customerPhone: '+221 78 190 42 03',
    zone: 'Numérique',
    status: 'DELIVERED',
    paymentMethod: 'ORANGE_MONEY',
    totalXof: 7500,
    createdAt: '2026-12-10T17:40:00Z',
    itemsCount: 1,
  },
  {
    reference: 'V360-261210-000139',
    customerName: 'Ibrahima Fall',
    customerPhone: '+221 77 880 11 29',
    zone: 'Dakar — Almadies',
    status: 'PENDING_PAYMENT',
    paymentMethod: 'WAVE',
    totalXof: 40500,
    createdAt: '2026-12-10T15:12:00Z',
    itemsCount: 3,
  },
];

export const ORDER_STATUS_LABELS: Record<
  DemoOrder['status'],
  { label: string; tone: 'neutral' | 'accent' | 'success' | 'warning' | 'error' }
> = {
  PENDING_PAYMENT: { label: 'En attente de paiement', tone: 'warning' },
  CONFIRMED: { label: 'Confirmée', tone: 'accent' },
  PROCESSING: { label: 'En préparation', tone: 'neutral' },
  SHIPPED: { label: 'Expédiée', tone: 'neutral' },
  DELIVERED: { label: 'Livrée', tone: 'success' },
  CANCELLED: { label: 'Annulée', tone: 'error' },
};

export const PAYMENT_METHOD_LABELS: Record<DemoOrder['paymentMethod'], string> = {
  WAVE: 'Wave (simulé)',
  ORANGE_MONEY: 'Orange Money (simulé)',
  CASH_ON_DELIVERY: 'Paiement à la livraison',
};
