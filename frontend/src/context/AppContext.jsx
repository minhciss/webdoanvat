import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { api, getAuthToken, setAuthToken } from '../services/api';
import {
  getProductEffectivePricing,
  getMatchedInvoiceTier,
  calculateTierDiscount,
  isVoucherExpired,
} from '../utils/promotions';

const AppContext = createContext();

// Cờ nhận biết đang chạy bản đóng gói Mobile (chỉ hiển thị cho Khách hàng, ẩn Admin)
export const IS_MOBILE_APP = import.meta.env.VITE_MOBILE_APP === 'true';

// Helper to parse current URL hash into viewMode and active tabs
export const parseHashRoute = (hashString) => {
  const hash = hashString || (typeof window !== 'undefined' ? window.location.hash : '') || '#home';

  if (hash.startsWith('#admin') && !IS_MOBILE_APP) {
    const tab = hash.replace('#admin-', '').trim() || 'dashboard';
    const validAdminTabs = [
      'dashboard',
      'reports',
      'products',
      'orders',
      'customers',
      'inventory',
      'vouchers',
      'promo-products',
      'promo-invoices',
      'promo-vouchers',
      'reviews',
      'logs',
    ];
    return {
      viewMode: 'admin',
      adminTab: validAdminTabs.includes(tab) ? tab : 'dashboard',
      customerTab: 'home',
      activeTrackingId: 'AV-89211',
      productId: null,
    };
  }

  if (hash.startsWith('#product-')) {
    const prodId = hash.replace('#product-', '').trim();
    return {
      viewMode: 'customer',
      adminTab: 'dashboard',
      customerTab: 'product-detail',
      activeTrackingId: 'AV-89211',
      productId: prodId,
    };
  }

  if (hash.startsWith('#tracking')) {
    const match = hash.match(/\?id=([^&]+)/);
    const trackingId = match && match[1] ? decodeURIComponent(match[1]) : 'AV-89211';
    return {
      viewMode: 'customer',
      adminTab: 'dashboard',
      customerTab: 'tracking',
      activeTrackingId: trackingId,
      productId: null,
    };
  }

  const cleanCustomer = hash.replace('#', '').trim();
  const validCustomerTabs = ['home', 'menu', 'cart', 'checkout', 'profile', 'product-detail'];
  if (validCustomerTabs.includes(cleanCustomer)) {
    return {
      viewMode: 'customer',
      adminTab: 'dashboard',
      customerTab: cleanCustomer,
      activeTrackingId: 'AV-89211',
      productId: null,
    };
  }

  return {
    viewMode: 'customer',
    adminTab: 'dashboard',
    customerTab: 'home',
    activeTrackingId: 'AV-89211',
    productId: null,
  };
};

export function AppProvider({ children }) {
  const initialRoute = useRef(
    parseHashRoute(typeof window !== 'undefined' ? window.location.hash : '')
  ).current;

  const [viewMode, setViewModeState] = useState(initialRoute.viewMode);
  const [customerTab, setCustomerTab] = useState(initialRoute.customerTab);
  const [adminTab, setAdminTab] = useState(initialRoute.adminTab);

  // Dữ liệu thực tế lấy từ Backend Express + MySQL (không lưu dữ liệu nghiệp vụ vào localStorage)
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [vouchers, setVouchers] = useState([]);
  const [productPromotions, setProductPromotions] = useState([]);
  const [invoiceTiers, setInvoiceTiers] = useState([]);
  const [singleUseCampaigns, setSingleUseCampaigns] = useState([]);
  const [selectedPromotionId, setSelectedPromotionId] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  const [isLoadingData, setIsLoadingData] = useState(true);
  const [apiError, setApiError] = useState('');

  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherError, setVoucherError] = useState('');
  const [activeTrackingId, setActiveTrackingId] = useState(initialRoute.activeTrackingId || 'AV-89211');
  const [user, setUser] = useState(null);
  const [isAuthChecking, setIsAuthChecking] = useState(() => Boolean(getAuthToken()));
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Giỏ hàng hiện tại của phiên mua sắm trước khi checkout
  const [cart, setCart] = useState(() => {
    try {
      const saved = sessionStorage.getItem('anvat_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem('anvat_cart', JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  }, []);

  const loadAdminData = useCallback(async () => {
    try {
      const [custRes, logsRes] = await Promise.all([
        api.customers.list(),
        api.reports.auditLogs(150),
      ]);
      setCustomers(custRes.data || []);
      setAuditLogs(logsRes.data || []);
    } catch {
      // Admin endpoints require admin token
    }
  }, []);

  const refreshPublicData = useCallback(async () => {
    setIsLoadingData(true);
    setApiError('');
    try {
      const [prodRes, catRes, ordRes, vouchRes, promoRes, revRes] = await Promise.all([
        api.products.list(),
        api.products.categories(),
        api.orders.list(),
        api.vouchers.list(),
        api.promotions.getAll(),
        api.reviews.list(),
      ]);
      const loadedProds = prodRes.data || [];
      setProducts(loadedProds);
      setCategories(catRes.data || []);
      setOrders(ordRes.data || []);
      setVouchers(vouchRes.data || []);
      setProductPromotions(promoRes.data?.productPromotions || []);
      setInvoiceTiers(promoRes.data?.invoiceTiers || []);
      setSingleUseCampaigns(promoRes.data?.singleUseCampaigns || []);
      setReviews(revRes.data || []);

      if (initialRoute.productId) {
        const foundProd = loadedProds.find((p) => p.id === initialRoute.productId);
        if (foundProd) setSelectedProduct(foundProd);
      }
    } catch (err) {
      setApiError(
        err.message || 'Không thể kết nối Backend API / MySQL. Vui lòng kiểm tra server!'
      );
    } finally {
      setIsLoadingData(false);
    }
  }, [initialRoute.productId]);

  // Khởi tạo dữ liệu & xác thực token song song ngay khi tải trang (tránh chớp màn hình đăng nhập khi F5)
  useEffect(() => {
    let mounted = true;
    async function verifySession() {
      const token = getAuthToken();
      if (!token) {
        if (mounted) setIsAuthChecking(false);
        return;
      }
      try {
        const profRes = await api.auth.profile();
        if (profRes.user && mounted) {
          setUser(profRes.user);
          if (['admin', 'staff'].includes(profRes.user.role)) {
            await loadAdminData();
          }
        }
      } catch {
        setAuthToken('');
        if (mounted) setUser(null);
      } finally {
        if (mounted) setIsAuthChecking(false);
      }
    }

    Promise.all([verifySession(), refreshPublicData()]);
    return () => {
      mounted = false;
    };
  }, [refreshPublicData, loadAdminData]);

  // Bảo vệ chuyển hướng vào #admin
  const setViewMode = useCallback(
    (nextMode) => {
      setViewModeState(nextMode);
      if (nextMode === 'admin' && (!user || !['admin', 'staff'].includes(user.role))) {
        showToast('Vui lòng đăng nhập bằng tài khoản Quản trị viên để vào #admin!', 'info');
      }
    },
    [user, showToast]
  );

  // Search & Category Filters
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [lastViewedProduct, setLastViewedProduct] = useState(() => {
    try {
      const saved = sessionStorage.getItem('anvat_last_viewed_product');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [lastViewedTab, setLastViewedTab] = useState(() => {
    try {
      return sessionStorage.getItem('anvat_last_viewed_tab') || 'menu';
    } catch {
      return 'menu';
    }
  });

  const recordProductInteraction = (product, tab = null) => {
    if (!product) return;
    setLastViewedProduct(product);
    try {
      sessionStorage.setItem('anvat_last_viewed_product', JSON.stringify(product));
    } catch {}

    const targetTab =
      tab || (customerTab !== 'cart' && customerTab !== 'checkout' ? customerTab : 'menu');
    if (targetTab !== 'cart' && targetTab !== 'checkout') {
      setLastViewedTab(targetTab);
      try {
        sessionStorage.setItem('anvat_last_viewed_tab', targetTab);
      } catch {}
    }
  };

  const [selectedProduct, setSelectedProduct] = useState(null);
  const viewProductDetail = (product) => {
    setSelectedProduct(product);
    recordProductInteraction(product, 'product-detail');
    setCustomerTab('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const [customizingProduct, setCustomizingProduct] = useState(null);
  const openQuickCustomize = (product) => {
    setCustomizingProduct(product);
    recordProductInteraction(product, customerTab);
  };
  const closeQuickCustomize = () => setCustomizingProduct(null);

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  const continueShopping = (customTargetProduct = null) => {
    setIsCartDrawerOpen(false);
    const target =
      customTargetProduct ||
      lastViewedProduct ||
      (cart.length > 0 ? cart[cart.length - 1].product : products[0]);

    if (!target) {
      setCustomerTab('menu');
      return;
    }
    recordProductInteraction(target);

    let destTab = customerTab;
    if (customerTab === 'cart' || customerTab === 'checkout' || customerTab === 'product-detail') {
      destTab = lastViewedTab === 'home' || lastViewedTab === 'menu' ? lastViewedTab : 'menu';
      setCustomerTab(destTab);
    }

    if (destTab === 'menu') {
      if (selectedCategory !== 'all' && target.categoryId && selectedCategory !== target.categoryId) {
        setSelectedCategory(target.categoryId);
      }
      if (searchKeyword && searchKeyword.trim()) {
        setSearchKeyword('');
      }
    }

    const scrollToProduct = (attempts = 0) => {
      const element =
        document.querySelector(`[data-product-id="${target.id}"]`) ||
        document.getElementById(`product-card-${target.id}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.remove('highlight-recent-product');
        void element.offsetWidth;
        element.classList.add('highlight-recent-product');
        setTimeout(() => element.classList.remove('highlight-recent-product'), 2500);
      } else if (attempts < 6) {
        setTimeout(() => scrollToProduct(attempts + 1), 100);
      }
    };
    setTimeout(() => scrollToProduct(0), 100);
    showToast(`Đã quay lại sản phẩm vừa xem: "${target.name}"`, 'info');
  };

  // URL Hash Sync
  const isPopStateRef = useRef(false);
  const isInitialMountRef = useRef(true);

  const getHash = () => {
    if (viewMode === 'admin') return `#admin-${adminTab || 'dashboard'}`;
    if (customerTab === 'product-detail' && selectedProduct) return `#product-${selectedProduct.id}`;
    if (customerTab === 'tracking') return activeTrackingId ? `#tracking?id=${activeTrackingId}` : '#tracking';
    if (customerTab === 'home') return '#home';
    return `#${customerTab}`;
  };

  useEffect(() => {
    const targetHash = getHash();
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      if (!window.location.hash || window.location.hash === '#') {
        window.history.replaceState(
          { viewMode, customerTab, adminTab, selectedProductId: selectedProduct?.id, activeTrackingId },
          '',
          '#home'
        );
      }
      return;
    }
    if (isPopStateRef.current) {
      isPopStateRef.current = false;
      return;
    }
    if (window.location.hash !== targetHash) {
      window.history.pushState(
        { viewMode, customerTab, adminTab, selectedProductId: selectedProduct?.id, activeTrackingId },
        '',
        targetHash
      );
    }
  }, [viewMode, customerTab, adminTab, selectedProduct, activeTrackingId]);

  useEffect(() => {
    const handlePopState = () => {
      isPopStateRef.current = true;
      const parsed = parseHashRoute(window.location.hash);
      setViewModeState(parsed.viewMode);
      setAdminTab(parsed.adminTab);
      setCustomerTab(parsed.customerTab);
      if (parsed.activeTrackingId) setActiveTrackingId(parsed.activeTrackingId);
      if (parsed.productId) {
        const found = products.find((p) => p.id === parsed.productId);
        if (found) setSelectedProduct(found);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [products]);

  // Helper giá hiệu lực CTKM Theo Sản Phẩm
  const getProductPromoPrice = useCallback(
    (product) => getProductEffectivePricing(product, productPromotions),
    [productPromotions]
  );

  // Cart Operations (áp dụng giá CTKM sản phẩm)
  const addToCart = (product, spiceLevel = 'Cay vừa', quantity = 1, extraPrice = 0) => {
    if (product.stock <= 0) {
      showToast('Sản phẩm đã hết hàng trong kho!', 'error');
      return;
    }

    const promoInfo = getProductPromoPrice(product);
    const effectivePrice = promoInfo.effectivePrice + (Number(extraPrice) || 0);
    const itemProduct = {
      ...product,
      basePrice: product.price,
      price: effectivePrice,
      promoTag: promoInfo.activePromo?.bannerTag || null,
    };

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.spiceLevel === spiceLevel &&
          item.product.price === effectivePrice
      );

      if (existingIndex > -1) {
        const updated = [...prevCart];
        const newQty = updated[existingIndex].quantity + quantity;
        if (newQty > product.stock) {
          showToast(`Chỉ còn ${product.stock} phần trong kho!`, 'error');
          return prevCart;
        }
        updated[existingIndex] = { ...updated[existingIndex], quantity: newQty };
        return updated;
      }
      return [
        ...prevCart,
        {
          cartItemId: `${product.id}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          product: itemProduct,
          spiceLevel,
          quantity: Math.min(quantity, product.stock),
        },
      ];
    });

    showToast(
      promoInfo.activePromo
        ? `Đã thêm "${product.name}" (Ưu đãi CTKM -${
            promoInfo.activePromo.discountType === 'fixed'
              ? `${Number(promoInfo.activePromo.discountValue).toLocaleString('vi-VN')}đ`
              : `${promoInfo.activePromo.discountValue}%`
          }) vào giỏ hàng!`
        : `Đã thêm "${product.name}" vào giỏ hàng!`
    );
    recordProductInteraction(product);
  };

  const updateCartQuantity = (cartItemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.cartItemId === cartItemId) {
          if (newQuantity > item.product.stock) {
            showToast(`Số lượng tồn chỉ còn ${item.product.stock}!`, 'error');
            return item;
          }
          return { ...item, quantity: newQuantity };
        }
        return item;
      })
    );
  };

  const removeFromCart = (cartItemId) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
    showToast('Đã xóa món khỏi giỏ hàng!', 'info');
  };

  const clearCart = () => {
    setCart([]);
    setAppliedVoucher(null);
    setVoucherError('');
  };

  // Calculations (ÁP DỤNG ĐÚNG CHIẾT KHẤU CTKM MỨC HÓA ĐƠN + VOUCHER VÀO cartTotal)
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + (Number(item.product.price) || 0) * (Number(item.quantity) || 0),
    0
  );
  const shippingFee = cartSubtotal > 0 ? (cartSubtotal >= 250000 ? 0 : 20000) : 0;

  const matchedInvoiceTier = getMatchedInvoiceTier(cartSubtotal, invoiceTiers, productPromotions);
  const tierDiscountAmount = calculateTierDiscount(cartSubtotal, matchedInvoiceTier);

  const calculateVoucherDiscount = () => {
    if (!appliedVoucher) return { subtotalDisc: 0, shippingDisc: 0 };
    if (cartSubtotal < (appliedVoucher.minOrder || 0)) return { subtotalDisc: 0, shippingDisc: 0 };
    if (isVoucherExpired(appliedVoucher.expiry)) return { subtotalDisc: 0, shippingDisc: 0 };

    if (appliedVoucher.type === 'percent') {
      const discount = Math.round((cartSubtotal * appliedVoucher.value) / 100);
      return {
        subtotalDisc: Math.min(discount, appliedVoucher.maxDiscount || cartSubtotal, cartSubtotal),
        shippingDisc: 0,
      };
    }
    if (appliedVoucher.type === 'shipping') {
      return {
        subtotalDisc: 0,
        shippingDisc: Math.min(appliedVoucher.value, shippingFee),
      };
    }
    return {
      subtotalDisc: Math.min(appliedVoucher.value, cartSubtotal),
      shippingDisc: 0,
    };
  };

  const { subtotalDisc: voucherSubtotalDiscount, shippingDisc: voucherShippingDiscount } =
    calculateVoucherDiscount();
  const voucherDiscountAmount = voucherSubtotalDiscount + voucherShippingDiscount;
  const totalSubtotalDiscount = Math.min(cartSubtotal, tierDiscountAmount + voucherSubtotalDiscount);
  const discountAmount = totalSubtotalDiscount + voucherShippingDiscount;
  const cartTotal = Math.max(0, cartSubtotal + shippingFee - discountAmount);

  // Kiểm tra voucher qua API (check hạn dùng, trạng thái, lượt dùng, đơn tối thiểu)
  const applyVoucher = async (code) => {
    setVoucherError('');
    const cleanCode = String(code || '').trim().toUpperCase();
    if (!cleanCode) return false;

    try {
      const res = await api.vouchers.check(cleanCode, cartSubtotal);
      setAppliedVoucher(res.data);
      showToast(`Áp dụng thành công mã ${res.data.code}!`);
      return true;
    } catch (err) {
      setVoucherError(err.message);
      showToast(err.message, 'error');
      return false;
    }
  };

  const removeVoucher = () => {
    setAppliedVoucher(null);
    setVoucherError('');
    showToast('Đã hủy áp dụng voucher.', 'info');
  };

  // Order Operations (Gọi API Backend -> Transaction MySQL)
  const createOrder = async (orderData) => {
    try {
      const res = await api.orders.create({
        customerName: orderData.customerName || user?.name || 'Khách vãng lai',
        customerPhone: orderData.customerPhone || user?.phone || '',
        shippingAddress: orderData.shippingAddress || user?.address || '',
        paymentMethod: orderData.paymentMethod || 'vietqr',
        voucherCode: appliedVoucher ? appliedVoucher.code : null,
        note: orderData.note || '',
        userId: user?.id || null,
        items: cart.map((item) => ({
          id: item.product.id,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          spiceLevel: item.spiceLevel,
          image: item.product.image,
        })),
      });

      const createdOrder = res.data;
      setOrders((prev) => [createdOrder, ...prev]);
      setActiveTrackingId(createdOrder.id);

      // Đồng bộ lại tồn kho sản phẩm, CTKM, khách hàng & nhật ký từ DB
      await refreshPublicData();
      if (user && ['admin', 'staff'].includes(user.role)) {
        await loadAdminData();
      } else if (user) {
        try {
          const prof = await api.auth.profile();
          if (prof.user) setUser(prof.user);
        } catch {}
      }

      clearCart();
      try {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      } catch {}

      showToast(`Đặt hàng thành công! Mã đơn: ${createdOrder.id}`);
      setCustomerTab('tracking');
      return createdOrder.id;
    } catch (err) {
      showToast(err.message || 'Đặt hàng thất bại!', 'error');
      return null;
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await api.orders.updateStatus(orderId, { status: newStatus });
      setOrders((prev) => prev.map((o) => (o.id === res.data.id ? res.data : o)));
      if (newStatus === 'cancelled') {
        const prodRes = await api.products.list();
        setProducts(prodRes.data || []);
        showToast(`Đã hủy đơn ${orderId} và hoàn tồn kho!`);
      } else {
        showToast(`Cập nhật đơn ${orderId} sang trạng thái "${newStatus}"!`);
      }
      await loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const cancelOrder = async (orderId, reason = 'Khách yêu cầu hủy') => {
    try {
      const res = await api.orders.cancel(orderId, reason);
      setOrders((prev) => prev.map((o) => (o.id === res.data.id ? res.data : o)));
      const prodRes = await api.products.list();
      setProducts(prodRes.data || []);
      if (user && ['admin', 'staff'].includes(user.role)) {
        await loadAdminData();
      }
      showToast(`Đã hủy đơn hàng ${orderId} và hoàn kho thành công!`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const reviewOrder = async (orderId, rating, comment) => {
    try {
      const res = await api.orders.reviewOrder(orderId, { rating, comment });
      setOrders((prev) => prev.map((o) => (o.id === res.data.id ? res.data : o)));
      const revRes = await api.reviews.list();
      setReviews(revRes.data || []);
      if (user) {
        try {
          const prof = await api.auth.profile();
          if (prof.user) setUser(prof.user);
        } catch {}
      }
      try {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      } catch {}
      showToast('Đã gửi đánh giá thành công! Bạn nhận được +20 Xu ĂnVặt.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Customer Management (Admin -> API)
  const addCustomer = async (customerData) => {
    try {
      const res = await api.customers.create(customerData);
      setCustomers((prev) => [res.data, ...prev]);
      await loadAdminData();
      showToast(`Đã thêm khách hàng "${res.data.name}" thành công!`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const updateCustomer = async (id, customerData) => {
    try {
      const res = await api.customers.update(id, customerData);
      setCustomers((prev) => prev.map((c) => (c.id === id ? res.data : c)));
      if (user && user.id === id) setUser(res.data);
      await loadAdminData();
      showToast('Cập nhật thông tin khách hàng thành công!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleCustomerStatus = async (id) => {
    try {
      const res = await api.customers.toggleStatus(id);
      setCustomers((prev) => prev.map((c) => (c.id === id ? res.data : c)));
      await loadAdminData();
      showToast(
        `Đã ${res.data.status === 'blocked' ? 'khóa' : 'mở khóa'} tài khoản ${res.data.name}!`,
        res.data.status === 'blocked' ? 'error' : 'success'
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const adjustCustomerPoints = async (id, diff, reason) => {
    try {
      const res = await api.customers.adjustPoints(id, { diff, reason });
      setCustomers((prev) => prev.map((c) => (c.id === id ? res.data : c)));
      if (user && user.id === id) setUser(res.data);
      await loadAdminData();
      showToast(`Đã ${diff > 0 ? 'cộng' : 'trừ'} ${Math.abs(diff)} Xu thành công!`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteCustomer = async (id) => {
    try {
      await api.customers.remove(id);
      setCustomers((prev) => prev.filter((c) => c.id !== id));
      await loadAdminData();
      showToast('Đã xóa tài khoản khách hàng khỏi hệ thống!', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Product Management (Admin -> API)
  const addProduct = async (newProd) => {
    try {
      const res = await api.products.create(newProd);
      setProducts((prev) => [res.data, ...prev]);
      await loadAdminData();
      showToast(`Thêm món "${res.data.name}" thành công!`);
      return res.data;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const importProductsFromExcel = async (excelRows) => {
    try {
      const res = await api.products.importBulk(excelRows);
      const prodRes = await api.products.list();
      setProducts(prodRes.data || []);
      await loadAdminData();
      showToast(res.message || `Đã import ${res.count} món ăn vào CSDL!`, 'success');
      return res.data;
    } catch (err) {
      showToast(err.message || 'Lỗi import Excel vào CSDL', 'error');
      throw err;
    }
  };

  const updateProduct = async (updatedProd) => {
    try {
      const res = await api.products.update(updatedProd.id, updatedProd);
      setProducts((prev) => prev.map((p) => (p.id === updatedProd.id ? res.data : p)));
      await loadAdminData();
      showToast(`Đã cập nhật món "${res.data.name}"!`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteProduct = async (productId) => {
    try {
      await api.products.remove(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      await loadAdminData();
      showToast('Đã xóa món ăn khỏi thực đơn!', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleProductStatus = async (productId) => {
    try {
      const res = await api.products.toggleStatus(productId);
      setProducts((prev) => prev.map((p) => (p.id === productId ? res.data : p)));
      await loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Voucher & CTKM Management (API)
  const syncPromotions = async () => {
    const promoRes = await api.promotions.getAll();
    setProductPromotions(promoRes.data?.productPromotions || []);
    setInvoiceTiers(promoRes.data?.invoiceTiers || []);
    setSingleUseCampaigns(promoRes.data?.singleUseCampaigns || []);
  };

  const addVoucher = async (newVoucher) => {
    try {
      const res = await api.vouchers.create(newVoucher);
      setVouchers((prev) => [res.data, ...prev]);
      await loadAdminData();
      showToast(`Đã phát hành mã ${res.data.code}!`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteVoucher = async (code) => {
    try {
      await api.vouchers.remove(code);
      setVouchers((prev) => prev.filter((v) => v.code !== code));
      await loadAdminData();
      showToast(`Đã xóa voucher ${code}!`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const addProductPromotion = async (promo) => {
    try {
      const res = await api.promotions.addProductPromo(promo);
      await syncPromotions();
      await loadAdminData();
      if (res?.data?.id) {
        setSelectedPromotionId(res.data.id);
      }
      showToast(`Tạo thành công CTKM "${promo.name}"!`);
      return res?.data || null;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const updateProductPromotion = async (promoId, updatedData) => {
    try {
      await api.promotions.updateProductPromo(promoId, updatedData);
      await syncPromotions();
      await loadAdminData();
      showToast('Đã cập nhật thông tin chương trình khuyến mãi!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteProductPromotion = async (promoId) => {
    try {
      await api.promotions.deleteProductPromo(promoId);
      await syncPromotions();
      await loadAdminData();
      showToast('Đã xóa chương trình khuyến mãi!', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleProductPromotionStatus = async (promoId) => {
    try {
      await api.promotions.toggleProductPromoStatus(promoId);
      await syncPromotions();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleProductInPromotion = async (promoId, productId, opts = {}) => {
    try {
      await api.promotions.toggleProductInPromo(promoId, productId, opts);
      await syncPromotions();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const upsertProductInPromotion = async (promoId, productId, data) => {
    try {
      await api.promotions.upsertProductInPromo(promoId, productId, data);
      await syncPromotions();
      showToast('Đã cập nhật ưu đãi sản phẩm trong chương trình!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const removeProductFromPromotion = async (promoId, productId) => {
    try {
      await api.promotions.removeProductFromPromo(promoId, productId);
      await syncPromotions();
      showToast('Đã gỡ sản phẩm khỏi chương trình!', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const createInvoiceTier = async (tierData) => {
    try {
      const res = await api.promotions.createInvoiceTier(tierData);
      await syncPromotions();
      await loadAdminData();
      showToast(`Đã thêm mức giảm hóa đơn "${res.data.title}"!`);
      return res.data;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const updateInvoiceTier = async (tierId, updatedData) => {
    try {
      const res = await api.promotions.updateInvoiceTier(tierId, updatedData);
      setInvoiceTiers((prev) => prev.map((t) => (t.id === tierId ? res.data : t)));
      showToast('Đã lưu cấu hình mức hóa đơn giảm giá!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteInvoiceTier = async (tierId) => {
    try {
      await api.promotions.deleteInvoiceTier(tierId);
      await syncPromotions();
      await loadAdminData();
      showToast('Đã xóa mức giảm hóa đơn!', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // ĐÃ SỬA BUG CRASH `return p;` -> `return t;` & kết nối API
  const toggleInvoiceTier = async (tierId) => {
    try {
      const res = await api.promotions.toggleInvoiceTier(tierId);
      setInvoiceTiers((prev) =>
        prev.map((t) => {
          if (t.id === tierId) {
            return res.data;
          }
          return t;
        })
      );
      showToast(
        `${res.data.title} đã chuyển sang: ${res.data.active ? 'Kích hoạt' : 'Tạm ngưng'}`
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const createSingleUseCampaign = async (payload) => {
    try {
      const res = await api.promotions.createSingleUseCampaign(payload);
      await syncPromotions();
      await loadAdminData();
      showToast(`Đã phát hành đợt ${res.data.totalCount} voucher dùng 1 lần thành công!`);
      return res.data;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const toggleSingleUseCampaignStatus = async (campaignId) => {
    try {
      await api.promotions.toggleSingleUseCampaign(campaignId);
      await syncPromotions();
      showToast('Đã đổi trạng thái đợt phát hành voucher!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteSingleUseCampaign = async (campaignId) => {
    try {
      await api.promotions.deleteSingleUseCampaign(campaignId);
      await syncPromotions();
      showToast('Đã xóa chiến dịch voucher 1 lần!', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const addSingleUseVoucher = async (campaignId, voucherData) => {
    try {
      const res = await api.promotions.addSingleUseVoucher(campaignId, voucherData);
      await syncPromotions();
      await loadAdminData();
      showToast(`Đã thêm mã voucher dùng 1 lần: ${res.data.code}!`);
      return res.data;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const deleteSingleUseVoucher = async (campaignId, code) => {
    try {
      await api.promotions.deleteSingleUseVoucher(campaignId, code);
      await syncPromotions();
      showToast(`Đã xóa mã ${code}!`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleSingleUseVoucher = async (campaignId, code) => {
    try {
      await api.promotions.toggleSingleUseVoucher(campaignId, code);
      await syncPromotions();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Reviews
  const addReview = async (reviewData) => {
    try {
      const res = await api.reviews.create(reviewData);
      setReviews((prev) => [res.data, ...prev]);
      const prodRes = await api.products.list();
      setProducts(prodRes.data || []);
      if (user) {
        try {
          const prof = await api.auth.profile();
          if (prof.user) setUser(prof.user);
        } catch {}
      }
      showToast('Cảm ơn bạn đã gửi đánh giá! (+20 Xu tích lũy)');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const replyReview = async (reviewId, replyText) => {
    try {
      const res = await api.reviews.reply(reviewId, replyText);
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? res.data : r)));
      showToast('Đã gửi phản hồi thành công đến thực khách!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const hideReview = async (reviewId) => {
    try {
      await api.reviews.hide(reviewId);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      showToast('Đã ẩn đánh giá vi phạm!', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const addAuditLog = () => {
    // Nhật ký được ghi tự động tại Backend BUS -> MySQL audit_logs; làm mới nếu cần
    if (user && ['admin', 'staff'].includes(user.role)) {
      loadAdminData();
    }
  };

  // Auth Operations (Bắt buộc check password & trạng thái khóa tài khoản qua Backend)
  const login = async (email, password, portal = 'customer') => {
    try {
      const res = await api.auth.login({ email, password, portal });
      setAuthToken(res.token);
      setUser(res.user);

      if (portal === 'admin' && ['admin', 'staff'].includes(res.user.role)) {
        await loadAdminData();
        setViewModeState('admin');
        showToast(`Đăng nhập Quản trị viên (${res.user.name}) thành công!`);
      } else {
        showToast(`Chào mừng ${res.user.name} quay trở lại!`);
      }
      setIsAuthModalOpen(false);
      return true;
    } catch (err) {
      showToast(err.message || 'Đăng nhập thất bại!', 'error');
      throw err;
    }
  };

  const register = async ({ name, email, phone, password, address }) => {
    try {
      const res = await api.auth.register({ name, email, phone, password, address });
      setAuthToken(res.token);
      setUser(res.user);
      setIsAuthModalOpen(false);
      showToast(`Đăng ký tài khoản thành công! Chào mừng ${res.user.name} (+50 Xu thưởng)`);
      return res.user;
    } catch (err) {
      showToast(err.message || 'Đăng ký thất bại!', 'error');
      throw err;
    }
  };

  const logout = () => {
    setAuthToken('');
    setUser(null);
    setCustomers([]);
    setAuditLogs([]);
    if (viewMode !== 'admin') {
      setCustomerTab('home');
    }
    showToast('Đã đăng xuất tài khoản thành công.', 'info');
  };

  const updateProfile = async (profileData) => {
    try {
      const res = await api.auth.updateProfile(profileData);
      setUser(res.user);
      showToast('Cập nhật thông tin hồ sơ thành công!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const changePassword = async (oldPassword, newPassword) => {
    try {
      await api.auth.changePassword({ oldPassword, newPassword });
      showToast('Đổi mật khẩu thành công!');
      return true;
    } catch (err) {
      showToast(err.message, 'error');
      return false;
    }
  };

  return (
    <AppContext.Provider
      value={{
        viewMode,
        setViewMode,
        customerTab,
        setCustomerTab,
        adminTab,
        setAdminTab,
        products,
        setProducts,
        categories,
        isLoadingData,
        apiError,
        retryConnection: refreshPublicData,
        getProductPromoPrice,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartSubtotal,
        shippingFee,
        matchedInvoiceTier,
        tierDiscountAmount,
        voucherDiscountAmount,
        discountAmount,
        cartTotal,
        vouchers,
        appliedVoucher,
        voucherError,
        applyVoucher,
        removeVoucher,
        orders,
        createOrder,
        updateOrderStatus,
        cancelOrder,
        reviewOrder,
        customers,
        setCustomers,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        toggleCustomerStatus,
        adjustCustomerPoints,
        activeTrackingId,
        setActiveTrackingId,
        selectedProduct,
        setSelectedProduct,
        viewProductDetail,
        customizingProduct,
        openQuickCustomize,
        closeQuickCustomize,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        searchKeyword,
        setSearchKeyword,
        selectedCategory,
        setSelectedCategory,
        lastViewedProduct,
        setLastViewedProduct,
        lastViewedTab,
        setLastViewedTab,
        recordProductInteraction,
        continueShopping,
        reviews,
        addReview,
        hideReview,
        replyReview,
        auditLogs,
        addAuditLog,
        user,
        setUser,
        isAuthChecking,
        login,
        register,
        logout,
        updateProfile,
        changePassword,
        isAuthModalOpen,
        setIsAuthModalOpen,
        toast,
        showToast,
        addProduct,
        importProductsFromExcel,
        updateProduct,
        deleteProduct,
        toggleProductStatus,
        addVoucher,
        deleteVoucher,
        productPromotions,
        setProductPromotions,
        selectedPromotionId,
        setSelectedPromotionId,
        addProductPromotion,
        updateProductPromotion,
        deleteProductPromotion,
        toggleProductPromotionStatus,
        toggleProductInPromotion,
        upsertProductInPromotion,
        removeProductFromPromotion,
        invoiceTiers,
        setInvoiceTiers,
        createInvoiceTier,
        updateInvoiceTier,
        deleteInvoiceTier,
        toggleInvoiceTier,
        singleUseCampaigns,
        setSingleUseCampaigns,
        createSingleUseCampaign,
        toggleSingleUseCampaignStatus,
        deleteSingleUseCampaign,
        addSingleUseVoucher,
        deleteSingleUseVoucher,
        toggleSingleUseVoucher,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
