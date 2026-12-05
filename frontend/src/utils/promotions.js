export function getTodayYMD() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export function isVoucherExpired(expiryStr, todayYmd = getTodayYMD()) {
  if (!expiryStr) return false;
  const clean = String(expiryStr).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return false;
  return todayYmd > clean;
}

/**
 * Tính giá hiệu lực của sản phẩm khi đang nằm trong CTKM Theo Sản Phẩm (status='active' & trong khoảng ngày)
 */
export function getProductEffectivePricing(product, productPromotions = [], todayYmd = getTodayYMD()) {
  if (!product) {
    return { effectivePrice: 0, basePrice: 0, promoDiscount: 0, activePromo: null };
  }

  const basePrice = Number(product.price) || 0;
  const activePromo = (productPromotions || []).find((promo) => {
    if (promo.status !== 'active') return false;
    if (!promo.appliedProductIds?.includes(product.id)) return false;
    if (promo.startDate && todayYmd < String(promo.startDate).slice(0, 10)) return false;
    if (promo.endDate && todayYmd > String(promo.endDate).slice(0, 10)) return false;
    return true;
  });

  if (!activePromo) {
    return {
      effectivePrice: basePrice,
      basePrice,
      promoDiscount: 0,
      activePromo: null,
    };
  }

  const discountVal =
    activePromo.discountType === 'fixed'
      ? Number(activePromo.discountValue) || 0
      : Math.round((basePrice * (Number(activePromo.discountValue) || 0)) / 100);
  const effectivePrice = Math.max(0, basePrice - discountVal);

  return {
    effectivePrice,
    basePrice,
    promoDiscount: discountVal,
    activePromo,
  };
}

/**
 * Tìm Mức Hóa Đơn ưu đãi cao nhất đang kích hoạt cho tạm tính giỏ hàng
 */
export function getMatchedInvoiceTier(cartSubtotal, invoiceTiers = []) {
  const eligible = (invoiceTiers || [])
    .filter((t) => t.active && cartSubtotal >= (Number(t.minOrder) || 0))
    .sort((a, b) => Number(b.minOrder) - Number(a.minOrder));
  return eligible[0] || null;
}

export function calculateTierDiscount(cartSubtotal, matchedTier) {
  if (!matchedTier || cartSubtotal <= 0) return 0;
  if (matchedTier.discountType === 'percent') {
    return Math.min(
      cartSubtotal,
      Math.round((cartSubtotal * (Number(matchedTier.discountValue) || 0)) / 100)
    );
  }
  return Math.min(cartSubtotal, Number(matchedTier.discountValue) || 0);
}
