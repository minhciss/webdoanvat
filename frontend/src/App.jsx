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
import AdminLoginGate from './components/AdminLoginGate';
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
    user,
    isAuthChecking,
    apiError,
    isLoadingData,
    retryConnection,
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
    if (isAuthChecking) {
      return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
          <div className="flex flex-col items-center gap-3 text-slate-600">
            <div className="w-8 h-8 border-3 border-orange-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-semibold">Đang kiểm tra phiên đăng nhập...</p>
          </div>
        </div>
      );
    }
    const isAdminAuthorized = Boolean(user && ['admin', 'staff'].includes(user.role));
    if (!isAdminAuthorized) {
      return <AdminLoginGate />;
    }
    return (
      <AdminLayout>
        {adminTab === 'dashboard' && <AdminDashboard />}
        {adminTab === 'reports' && <AdminReports />}
        {adminTab === 'products' && <AdminProducts />}
        {adminTab === 'orders' && <AdminOrders />}
        {adminTab === 'customers' && <AdminCustomers />}
        {adminTab === 'inventory' && <AdminInventory />}
        {['vouchers', 'promo-products', 'promo-invoices', 'promo-vouchers'].includes(adminTab) && (
          <AdminVouchers />
        )}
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

      {apiError && (
        <div className="bg-rose-600 text-white text-xs px-4 py-2.5 text-center font-semibold flex items-center justify-center gap-3">
          <span>⚠️ {apiError}</span>
          <button
            type="button"
            onClick={retryConnection}
            className="px-2.5 py-1 bg-white text-rose-700 rounded-lg font-bold hover:bg-rose-50 cursor-pointer"
          >
            Thử kết nối lại
          </button>
        </div>
      )}

      {isLoadingData && !apiError && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-800 text-xs px-4 py-1.5 text-center font-medium">
          Đang đồng bộ dữ liệu thực đơn và đơn hàng từ máy chủ MySQL...
        </div>
      )}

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
