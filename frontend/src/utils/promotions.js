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

export function isPromotionActiveNow(promo, todayYmd = getTodayYMD()) {
  if (!promo || promo.status !== 'active') return false;
  if (promo.startDate && todayYmd < String(promo.startDate).slice(0, 10)) return false;
  if (promo.endDate && todayYmd > String(promo.endDate).slice(0, 10)) return false;
  return true;
}

/**
 * Tính giá hiệu lực của sản phẩm khi đang nằm trong CTKM (hỗ trợ mức giảm riêng từng sản phẩm)
 */
export function getProductEffectivePricing(product, productPromotions = [], todayYmd = getTodayYMD()) {
  if (!product) {
    return { effectivePrice: 0, basePrice: 0, promoDiscount: 0, activePromo: null };
  }

  const basePrice = Number(product.price) || 0;
  let bestResult = null;

  for (const promo of productPromotions || []) {
    if (!isPromotionActiveNow(promo, todayYmd)) continue;

    const itemOverride = promo.items?.find((it) => it.productId === product.id);
    const hasId = itemOverride || promo.appliedProductIds?.includes(product.id);
    if (!hasId) continue;

    const discountType = itemOverride?.discountType || promo.discountType || 'percent';
    const discountValue =
      itemOverride?.discountValue !== undefined && itemOverride?.discountValue !== null
        ? Number(itemOverride.discountValue) || 0
        : Number(promo.discountValue) || 0;

    const discountVal =
      discountType === 'fixed'
        ? discountValue
        : Math.round((basePrice * discountValue) / 100);
    const effectivePrice = Math.max(0, basePrice - discountVal);

    if (!bestResult || discountVal > bestResult.promoDiscount) {
      bestResult = {
        effectivePrice,
        basePrice,
        promoDiscount: discountVal,
        activePromo: {
          ...promo,
          discountType,
          discountValue,
        },
      };
    }
  }

  if (!bestResult) {
    return {
      effectivePrice: basePrice,
      basePrice,
      promoDiscount: 0,
      activePromo: null,
    };
  }

  return bestResult;
}

export function calculateTierDiscount(cartSubtotal, matchedTier) {
  if (!matchedTier || cartSubtotal <= 0) return 0;
  if (matchedTier.discountType === 'percent') {
    const raw = Math.round((cartSubtotal * (Number(matchedTier.discountValue) || 0)) / 100);
    const cap =
      matchedTier.maxDiscount !== undefined && matchedTier.maxDiscount !== null
        ? Number(matchedTier.maxDiscount)
        : cartSubtotal;
    return Math.min(cartSubtotal, raw, cap > 0 ? cap : cartSubtotal);
  }
  return Math.min(cartSubtotal, Number(matchedTier.discountValue) || 0);
}

/**
 * Tìm Mức Hóa Đơn ưu đãi tốt nhất đang kích hoạt cho tạm tính giỏ hàng
 */
export function getMatchedInvoiceTier(
  cartSubtotal,
  invoiceTiers = [],
  productPromotions = [],
  todayYmd = getTodayYMD()
) {
  const promoMap = new Map((productPromotions || []).map((p) => [p.id, p]));

  const eligible = (invoiceTiers || [])
    .filter((t) => {
      if (!t.active) return false;
      if (cartSubtotal < (Number(t.minOrder) || 0)) return false;
      if (t.promoId && promoMap.size > 0) {
        const parent = promoMap.get(t.promoId);
        if (!isPromotionActiveNow(parent, todayYmd)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const diff = calculateTierDiscount(cartSubtotal, b) - calculateTierDiscount(cartSubtotal, a);
      return diff !== 0 ? diff : Number(b.minOrder) - Number(a.minOrder);
    });

  return eligible[0] || null;
}

export function formatVNDate(ymd) {
  if (!ymd) return '';
  const clean = String(ymd).slice(0, 10);
  const parts = clean.split('-');
  if (parts.length !== 3) return clean;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}
