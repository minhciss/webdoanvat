import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import HomeView from './components/HomeView';
import MenuView from './components/MenuView';
import CartView from './components/CartView';
import CheckoutView from './components/CheckoutView';
import OrderTrackingView from './components/OrderTrackingView';
import ProfileView from './components/ProfileView';
import ProductDetailView from './components/ProductDetailView';
import QuickCustomizeModal from './components/QuickCustomizeModal';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';
import Footer from './components/Footer';
import Toast from './components/Toast';

// Admin Components
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './components/admin/AdminDashboard';
import AdminReports from './components/admin/AdminReports';
import AdminProducts from './components/admin/AdminProducts';
import AdminCustomers from './components/admin/AdminCustomers';
import AdminOrders from './components/admin/AdminOrders';
import AdminInventory from './components/admin/AdminInventory';
import AdminVouchers from './components/admin/AdminVouchers';
import AdminReviews from './components/admin/AdminReviews';
import AdminLogs from './components/admin/AdminLogs';

function MainApp() {
  const {
    viewMode,
    customerTab,
    setCustomerTab,
    adminTab,
    selectedProduct,
    searchKeyword,
    setSearchKeyword,
    selectedCategory,
    setSelectedCategory,
    isCartDrawerOpen,
    customizingProduct,
    isAuthModalOpen,
  } = useApp();

  // Khóa cuộn màn hình trang chủ phía sau khi có Giỏ hàng, Bảng tùy chọn món ăn hoặc Modal đăng nhập đang mở
  useEffect(() => {
    const isAnyModalOpen = Boolean(isCartDrawerOpen || customizingProduct || isAuthModalOpen);

    if (isAnyModalOpen) {
      const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      if (scrollBarWidth > 0) {
        document.body.style.paddingRight = `${scrollBarWidth}px`;
      }
    } else {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    };
  }, [isCartDrawerOpen, customizingProduct, isAuthModalOpen]);

  // Switch to Menu with a specific category
  const handleViewAllMenu = () => {
    setCustomerTab('menu');
  };

  if (viewMode === 'admin') {
    return (
      <AdminLayout>
        {adminTab === 'dashboard' && <AdminDashboard />}
        {adminTab === 'reports' && <AdminReports />}
        {adminTab === 'products' && <AdminProducts />}
        {adminTab === 'orders' && <AdminOrders />}
        {adminTab === 'customers' && <AdminCustomers />}
        {adminTab === 'inventory' && <AdminInventory />}
        {adminTab === 'vouchers' && <AdminVouchers />}
        {adminTab === 'reviews' && <AdminReviews />}
        {adminTab === 'logs' && <AdminLogs />}
      </AdminLayout>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between selection:bg-orange-600 selection:text-white text-slate-800 pb-[env(safe-area-inset-bottom)]">
      {/* Customer Navbar */}
      <Navbar
        searchKeyword={searchKeyword}
        setSearchKeyword={setSearchKeyword}
      />

      {/* Main Customer View Content */}
      <main className="max-w-7xl mx-auto px-4 py-6 flex-1 w-full">
        {customerTab === 'home' && (
          <HomeView
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            onViewAllMenu={handleViewAllMenu}
          />
        )}

        {customerTab === 'menu' && (
          <MenuView
            searchKeyword={searchKeyword}
            setSearchKeyword={setSearchKeyword}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
          />
        )}

        {customerTab === 'cart' && <CartView />}

        {customerTab === 'checkout' && <CheckoutView />}

        {customerTab === 'tracking' && <OrderTrackingView />}

        {customerTab === 'profile' && <ProfileView />}

        {customerTab === 'product-detail' && (
          <ProductDetailView key={selectedProduct?.id || 'default'} />
        )}
      </main>

      {/* GrabFood Quick Customization Modal */}
      <QuickCustomizeModal />

      {/* Mini Cart Fly-out Drawer */}
      <CartDrawer />

      {/* Authentication Modal */}
      <AuthModal />

      {/* Customer Footer */}
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <MainApp />
        <Toast />
      </AppProvider>
    </ErrorBoundary>
  );
}
