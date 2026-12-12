import { Suspense, lazy } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { StateBlock } from '../components/ui/StateBlock';
import { AdminLayout } from './layouts/AdminLayout';
import { StoreLayout } from './layouts/StoreLayout';

const HomePage = lazy(() =>
  import('../modules/home/HomePage').then((m) => ({ default: m.HomePage })),
);
const SectorPage = lazy(() =>
  import('../modules/sectors/SectorPage').then((m) => ({ default: m.SectorPage })),
);
const CategoryPage = lazy(() =>
  import('../modules/sectors/CategoryPage').then((m) => ({ default: m.CategoryPage })),
);
const CatalogPage = lazy(() =>
  import('../modules/catalog/CatalogPage').then((m) => ({ default: m.CatalogPage })),
);
const ProductDetailPage = lazy(() =>
  import('../modules/products/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })),
);
const CartPage = lazy(() =>
  import('../modules/cart/CartPage').then((m) => ({ default: m.CartPage })),
);
const CheckoutPage = lazy(() =>
  import('../modules/checkout/CheckoutPage').then((m) => ({ default: m.CheckoutPage })),
);
const OrderConfirmationPage = lazy(() =>
  import('../modules/orders/OrderConfirmationPage').then((m) => ({
    default: m.OrderConfirmationPage,
  })),
);
const AccountPage = lazy(() =>
  import('../modules/account/AccountPage').then((m) => ({ default: m.AccountPage })),
);
const LoginPage = lazy(() =>
  import('../modules/auth/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import('../modules/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })),
);
const ForgotPasswordPage = lazy(() =>
  import('../modules/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })),
);
const AdminDashboardPage = lazy(() =>
  import('../modules/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);
const AdminSectorsPage = lazy(() =>
  import('../modules/admin/AdminSectorsPage').then((m) => ({ default: m.AdminSectorsPage })),
);
const AdminCategoriesPage = lazy(() =>
  import('../modules/admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage })),
);
const AdminProductsPage = lazy(() =>
  import('../modules/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage })),
);
const AdminStockPage = lazy(() =>
  import('../modules/admin/AdminStockPage').then((m) => ({ default: m.AdminStockPage })),
);
const AdminOrdersPage = lazy(() =>
  import('../modules/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage })),
);
const AdminPaymentsPage = lazy(() =>
  import('../modules/admin/AdminPaymentsPage').then((m) => ({ default: m.AdminPaymentsPage })),
);
const AdminShippingPage = lazy(() =>
  import('../modules/admin/AdminShippingPage').then((m) => ({ default: m.AdminShippingPage })),
);
const AdminUsersPage = lazy(() =>
  import('../modules/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage })),
);
const ContactPage = lazy(() =>
  import('../modules/legal/LegalPages').then((m) => ({ default: m.ContactPage })),
);
const TermsPage = lazy(() =>
  import('../modules/legal/LegalPages').then((m) => ({ default: m.TermsPage })),
);
const PrivacyPage = lazy(() =>
  import('../modules/legal/LegalPages').then((m) => ({ default: m.PrivacyPage })),
);

function RouteFallback() {
  return <StateBlock kind="loading" title="Chargement de la page" />;
}

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl">
      <StateBlock
        kind="empty"
        title="Page introuvable"
        description="L’adresse demandée ne correspond à aucune page de Vision 360."
        action={
          <Link to="/">
            <Button variant="secondary">Retour à l’accueil</Button>
          </Link>
        }
      />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<StoreLayout />}>
          <Route index element={<HomePage />} />
          <Route path="/secteurs/:slug" element={<SectorPage />} />
          <Route path="/secteurs/:slug/:categorySlug" element={<CategoryPage />} />
          <Route path="/catalogue" element={<CatalogPage />} />
          <Route path="/produits/:slug" element={<ProductDetailPage />} />
          <Route path="/panier" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/commandes/:reference" element={<OrderConfirmationPage />} />
          <Route path="/compte" element={<AccountPage />} />
          <Route path="/connexion" element={<LoginPage />} />
          <Route path="/inscription" element={<RegisterPage />} />
          <Route path="/mot-de-passe-oublie" element={<ForgotPasswordPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/cgv" element={<TermsPage />} />
          <Route path="/confidentialite" element={<PrivacyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="secteurs" element={<AdminSectorsPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="produits" element={<AdminProductsPage />} />
          <Route path="stock" element={<AdminStockPage />} />
          <Route path="commandes" element={<AdminOrdersPage />} />
          <Route path="paiements" element={<AdminPaymentsPage />} />
          <Route path="livraisons" element={<AdminShippingPage />} />
          <Route path="utilisateurs" element={<AdminUsersPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
