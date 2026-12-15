import { useState } from 'react';
import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { AuthModal } from './components/AuthModal';
import { CartAlert } from './components/CartAlert';
import { CartDrawer } from './components/CartDrawer';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { CategoriesPage } from './pages/CategoriesPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { DealsPage } from './pages/DealsPage';
import { HomePage } from './pages/HomePage';
import { OrderDetailPage } from './pages/OrderDetailPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';

function AppRoutes() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const navigate = useNavigate();

  const openAuth = () => setIsAuthModalOpen(true);

  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage onOpenAuth={openAuth} />} />
        <Route path="/shop" element={<ShopPage onOpenAuth={openAuth} />} />
        <Route
          path="/categories"
          element={<CategoriesPage onOpenAuth={openAuth} />}
        />
        <Route path="/deals" element={<DealsPage onOpenAuth={openAuth} />} />
        <Route
          path="/products/:id"
          element={<ProductDetailPage onOpenAuth={openAuth} />}
        />
        <Route
          path="/checkout"
          element={<CheckoutPage onOpenAuth={openAuth} />}
        />
        <Route path="/orders" element={<OrdersPage onOpenAuth={openAuth} />} />
        <Route
          path="/orders/:id"
          element={<OrderDetailPage onOpenAuth={openAuth} />}
        />
      </Routes>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
      <CartDrawer onCheckout={() => navigate('/checkout')} />
      <CartAlert />
    </>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
