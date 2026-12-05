import * as voucherDao from '../dao/voucherDao.js';
import * as reportDao from '../dao/reportDao.js';

export function getTodayYMD() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isDateExpired(expiryYmd, todayYmd = getTodayYMD()) {
  if (!expiryYmd) return false;
  const clean = String(expiryYmd).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return false;
  return todayYmd > clean;
}

export async function listVouchers() {
  return voucherDao.findAllVouchers();
}

export async function validateVoucher({ code, orderTotal = 0 }) {
  const cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanCode) {
    const err = new Error('Chưa nhập mã giảm giá');
    err.statusCode = 400;
    throw err;
  }

  const todayYmd = getTodayYMD();

  // 1. Kiểm tra trong bảng vouchers đại trà
  const v = await voucherDao.findVoucherByCode(cleanCode);
  if (v) {
    if (!v.isActive) {
      const err = new Error(`Mã voucher ${cleanCode} hiện đang tạm ngưng áp dụng`);
      err.statusCode = 400;
      throw err;
    }
    if (isDateExpired(v.expiry, todayYmd)) {
      const err = new Error(
        `Mã voucher ${cleanCode} đã hết hạn sử dụng (Hạn dùng: ${v.expiry})!`
      );
      err.statusCode = 400;
      throw err;
    }
    if (v.usageLimit > 0 && v.usedCount >= v.usageLimit) {
      const err = new Error(`Mã voucher ${cleanCode} đã hết lượt sử dụng!`);
      err.statusCode = 400;
      throw err;
    }
    if (Number(orderTotal) < v.minOrder) {
      const err = new Error(
        `Đơn hàng tối thiểu phải từ ${v.minOrder.toLocaleString('vi-VN')}đ để dùng mã ${cleanCode}`
      );
      err.statusCode = 400;
      throw err;
    }

    let computedDiscount = 0;
    if (v.type === 'percent') {
      computedDiscount = Math.min(
        Math.round((Number(orderTotal) * v.value) / 100),
        v.maxDiscount || Number(orderTotal)
      );
    } else if (v.type === 'shipping') {
      computedDiscount = v.value;
    } else {
      computedDiscount = Math.min(v.value, Number(orderTotal));
    }

    return {
      ...v,
      discount: computedDiscount,
      isSingleUse: false,
    };
  }

  // 2. Kiểm tra trong bảng single_use_vouchers (100 mã xài 1 lần)
  const sv = await voucherDao.findSingleUseVoucherByCode(cleanCode);
  if (sv) {
    if (sv.campaignStatus !== 'active') {
      const err = new Error(`Chiến dịch của mã ${cleanCode} hiện không hoạt động`);
      err.statusCode = 400;
      throw err;
    }
    if (sv.isUsed) {
      const err = new Error(
        `Mã ${sv.code} đã được sử dụng! (Voucher này chỉ xài 1 lần duy nhất)`
      );
      err.statusCode = 400;
      throw err;
    }
    if (isDateExpired(sv.expiresAt, todayYmd)) {
      const err = new Error(
        `Mã ${sv.code} đã hết hạn sử dụng (Hạn dùng: ${sv.expiresAt})!`
      );
      err.statusCode = 400;
      throw err;
    }
    if (Number(orderTotal) < sv.minOrder) {
      const err = new Error(
        `Đơn hàng tối thiểu phải từ ${sv.minOrder.toLocaleString('vi-VN')}đ để dùng mã ${sv.code}`
      );
      err.statusCode = 400;
      throw err;
    }

    return {
      id: sv.id,
      code: sv.code,
      name: `${sv.campaignTitle} (-${sv.discountValue.toLocaleString('vi-VN')}đ)`,
      type: 'fixed',
      value: sv.discountValue,
      discount: Math.min(sv.discountValue, Number(orderTotal)),
      maxDiscount: sv.discountValue,
      minOrder: sv.minOrder,
      expiry: sv.expiresAt,
      description: 'Mã voucher tri ân dùng 1 lần',
      isSingleUse: true,
      campaignId: sv.campaignId,
    };
  }

  const err = new Error('Mã voucher không tồn tại hoặc đã hết hạn');
  err.statusCode = 404;
  throw err;
}

export async function createVoucher(payload, actorEmail) {
  const cleanCode = String(payload.code || '').trim().toUpperCase();
  const discountVal = Number(payload.value ?? payload.discount);
  if (!cleanCode || !discountVal) {
    const err = new Error('Mã code và giá trị giảm là bắt buộc');
    err.statusCode = 400;
    throw err;
  }

  const existing = await voucherDao.findVoucherByCode(cleanCode);
  if (existing) {
    const err = new Error(`Mã voucher ${cleanCode} đã tồn tại`);
    err.statusCode = 400;
    throw err;
  }

  const created = await voucherDao.createVoucher({
    id: `VOUCHER-${Date.now().toString().slice(-5)}`,
    code: cleanCode,
    name: payload.name || `Giảm ${discountVal.toLocaleString('vi-VN')}đ`,
    type: payload.type || 'fixed',
    value: discountVal,
    maxDiscount: Number(payload.maxDiscount) || discountVal,
    minOrder: Number(payload.minOrder) || 0,
    expiry: payload.expiry || '2026-12-31',
    description: payload.description || '',
  });

  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Tạo Voucher mới',
    detail: `Phát hành voucher ${created.code} - Giảm ${created.value}`,
  });

  return created;
}

export async function removeVoucher(code, actorEmail) {
  const deleted = await voucherDao.deleteVoucher(code);
  if (!deleted) {
    const err = new Error('Không tìm thấy voucher để xóa');
    err.statusCode = 404;
    throw err;
  }
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Xóa Voucher',
    detail: `Đã xóa voucher ${code}`,
  });
  return deleted;
}

export async function getAllPromotions() {
  const [productPromotions, invoiceTiers, singleUseCampaigns] = await Promise.all([
    voucherDao.findProductPromotions(),
    voucherDao.findInvoiceTiers(),
    voucherDao.findSingleUseCampaigns(),
  ]);
  return { productPromotions, invoiceTiers, singleUseCampaigns };
}

export async function createProductPromotion(payload, actorEmail) {
  const promo = {
    id: `CTKM-SP-${Date.now()}`,
    status: 'active',
    badgeColor: 'from-orange-500 to-red-600',
    totalBudget: 10000000,
    usedBudget: 0,
    ...payload,
  };
  await voucherDao.createProductPromotion(promo);
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Tạo CTKM Theo SP',
    detail: `Tạo CTKM "${promo.name}" (${promo.startDate} -> ${promo.endDate})`,
  });
  return promo;
}

export async function updateProductPromotion(id, data, actorEmail) {
  const updated = await voucherDao.updateProductPromotion(id, data);
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Cập nhật CTKM Theo SP',
    detail: `Cập nhật CTKM ${id}`,
  });
  return updated;
}

export async function toggleProductPromotionStatus(id, actorEmail) {
  const list = await voucherDao.findProductPromotions();
  const target = list.find((p) => p.id === id);
  if (!target) {
    const err = new Error('Không tìm thấy CTKM');
    err.statusCode = 404;
    throw err;
  }
  const nextStatus = target.status === 'active' ? 'paused' : 'active';
  const updated = await voucherDao.updateProductPromotion(id, { status: nextStatus });
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Đổi trạng thái CTKM',
    detail: `CTKM "${target.name}" chuyển sang: ${nextStatus}`,
  });
  return updated;
}

export async function deleteProductPromotion(id, actorEmail) {
  await voucherDao.deleteProductPromotion(id);
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Xóa CTKM Theo SP',
    detail: `Xóa CTKM ${id}`,
  });
}

export async function toggleProductInPromotion(promoId, productId) {
  return voucherDao.toggleProductInPromotion(promoId, productId);
}

export async function updateInvoiceTier(tierId, data, actorEmail) {
  const updated = await voucherDao.updateInvoiceTier(tierId, data);
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Cập nhật mức hóa đơn',
    detail: `Cập nhật cấu hình ${tierId}`,
  });
  return updated;
}

export async function toggleInvoiceTier(tierId, actorEmail) {
  const list = await voucherDao.findInvoiceTiers();
  const target = list.find((t) => t.id === tierId);
  if (!target) {
    const err = new Error('Không tìm thấy mức hóa đơn');
    err.statusCode = 404;
    throw err;
  }
  const nextActive = !target.active;
  const updated = await voucherDao.updateInvoiceTier(tierId, { active: nextActive });
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Đổi trạng thái mức hóa đơn',
    detail: `${target.title} -> ${nextActive ? 'Kích hoạt' : 'Tạm ngưng'}`,
  });
  return updated;
}

export async function createSingleUseCampaign(payload, actorEmail) {
  const count = Math.min(500, Math.max(1, Number(payload.totalCount) || 100));
  const days = Math.max(1, Number(payload.validDays) || 30);
  const cleanPrefix = String(payload.prefix || 'V1X').trim().toUpperCase();

  const now = new Date();
  const startDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const expDateObj = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  const expiryDate = `${expDateObj.getFullYear()}-${String(expDateObj.getMonth() + 1).padStart(2, '0')}-${String(expDateObj.getDate()).padStart(2, '0')}`;

  const vouchers = [];
  for (let i = 1; i <= count; i++) {
    const suffix = String(i).padStart(3, '0');
    vouchers.push({
      id: `${cleanPrefix}-${Date.now().toString().slice(-3)}-${suffix}`,
      code: `${cleanPrefix}-${suffix}`,
      discountValue: Number(payload.discountValue) || 30000,
      minOrder: Number(payload.minOrder) || 100000,
      isUsed: false,
      createdAt: startDate,
      expiresAt: expiryDate,
    });
  }

  const campaign = {
    id: `CAMPAIGN-${Date.now()}`,
    title: String(payload.title || '').trim() || `Đợt ${count} Voucher Dùng 1 Lần (${days} ngày)`,
    prefix: cleanPrefix,
    totalCount: count,
    validDays: days,
    startDate,
    expiryDate,
    discountValue: Number(payload.discountValue) || 30000,
    minOrder: Number(payload.minOrder) || 100000,
    description: String(payload.description || '').trim() || `Phát hành ${count} voucher dùng 1 lần trong ${days} ngày.`,
    status: 'active',
    vouchers,
  };

  await voucherDao.createSingleUseCampaign(campaign);
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Phát hành Voucher 1 lần',
    detail: `Tạo chiến dịch "${campaign.title}" (${count} mã, hạn ${days} ngày)`,
  });
  return campaign;
}

export async function deleteSingleUseCampaign(campaignId, actorEmail) {
  await voucherDao.deleteSingleUseCampaign(campaignId);
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Xóa đợt voucher 1 lần',
    detail: `Xóa chiến dịch ${campaignId}`,
  });
}

export async function toggleSingleUseVoucher(campaignId, code) {
  return voucherDao.toggleSingleUseVoucher(campaignId, code);
}
