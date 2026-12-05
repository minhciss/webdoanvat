import { formatVNDate, getTodayYMD } from '../../../utils/promotions';

export function getEffectivePromoStatus(promo, todayYmd = getTodayYMD()) {
  if (!promo) {
    return {
      key: 'expired',
      label: 'Không xác định',
      badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
    };
  }

  const start = String(promo.startDate || '').slice(0, 10);
  const end = String(promo.endDate || '').slice(0, 10);

  if (promo.status === 'paused') {
    return {
      key: 'paused',
      label: 'Tạm dừng',
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    };
  }

  if (promo.status === 'expired' || (end && todayYmd > end)) {
    return {
      key: 'expired',
      label: 'Đã kết thúc',
      badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
    };
  }

  if (promo.status === 'upcoming' || (start && todayYmd < start)) {
    return {
      key: 'upcoming',
      label: 'Sắp diễn ra',
      badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    };
  }

  return {
    key: 'active',
    label: 'Đang áp dụng',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
}

export function formatDiscountPill(discountType, discountValue) {
  const num = Number(discountValue) || 0;
  if (discountType === 'percent') {
    return `-${num.toFixed(2)}%`;
  }
  return `-${num.toLocaleString('vi-VN')} đ`;
}

export function formatPromoRange(promo) {
  if (!promo) return '';
  return `${formatVNDate(promo.startDate)} - ${formatVNDate(promo.endDate)}`;
}

export function getProgramBreakdown(promo, invoiceTiers = [], singleUseCampaigns = []) {
  if (!promo) {
    return {
      productItems: [],
      tiers: [],
      campaigns: [],
      vouchers: [],
      unusedVoucherCount: 0,
    };
  }

  const productItems =
    Array.isArray(promo.items) && promo.items.length > 0
      ? promo.items
      : (promo.appliedProductIds || []).map((pid) => ({
          productId: pid,
          discountType: promo.discountType || 'percent',
          discountValue: Number(promo.discountValue) || 0,
        }));

  const tiers = (invoiceTiers || [])
    .filter((t) => t.promoId === promo.id)
    .sort((a, b) => Number(a.minOrder) - Number(b.minOrder));

  const campaigns = (singleUseCampaigns || []).filter((c) => c.promoId === promo.id);
  const vouchers = campaigns.flatMap((c) =>
    (c.vouchers || []).map((v) => ({
      ...v,
      campaignId: c.id,
      campaignTitle: c.title,
      campaignStatus: c.status,
    }))
  );

  const unusedVoucherCount = vouchers.filter((v) => !v.isUsed).length;

  return {
    productItems,
    tiers,
    campaigns,
    vouchers,
    unusedVoucherCount,
  };
}
