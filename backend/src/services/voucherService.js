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

  // 2. Kiểm tra trong bảng single_use_vouchers (Voucher xài 1 lần)
  const sv = await voucherDao.findSingleUseVoucherByCode(cleanCode);
  if (sv) {
    if (sv.campaignStatus !== 'active') {
      const err = new Error(`Đợt phát hành của mã ${cleanCode} hiện không hoạt động`);
      err.statusCode = 400;
      throw err;
    }
    if (sv.promoId && sv.promoStatus && sv.promoStatus !== 'active') {
      const err = new Error(`Chương trình khuyến mãi của mã ${cleanCode} hiện đang tạm ngưng hoặc đã kết thúc`);
      err.statusCode = 400;
      throw err;
    }
    if (sv.promoId && sv.promoStartDate && todayYmd < sv.promoStartDate) {
      const err = new Error(`Chương trình của mã ${cleanCode} chưa đến thời gian áp dụng`);
      err.statusCode = 400;
      throw err;
    }
    if (sv.promoId && sv.promoEndDate && isDateExpired(sv.promoEndDate, todayYmd)) {
      const err = new Error(`Chương trình của mã ${cleanCode} đã hết hạn áp dụng`);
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

    const discountType = sv.discountType || 'fixed';
    let computedDiscount = 0;
    if (discountType === 'percent') {
      const raw = Math.round((Number(orderTotal) * sv.discountValue) / 100);
      computedDiscount = Math.min(
        raw,
        sv.maxDiscount || Number(orderTotal),
        Number(orderTotal)
      );
    } else {
      computedDiscount = Math.min(sv.discountValue, Number(orderTotal));
    }

    const labelDiscount =
      discountType === 'percent'
        ? `-${sv.discountValue}%`
        : `-${sv.discountValue.toLocaleString('vi-VN')}đ`;

    return {
      id: sv.id,
      code: sv.code,
      name: `${sv.campaignTitle} (${labelDiscount})`,
      type: discountType,
      value: sv.discountValue,
      discount: computedDiscount,
      maxDiscount: sv.maxDiscount || sv.discountValue,
      minOrder: sv.minOrder,
      expiry: sv.expiresAt,
      description: 'Mã voucher dùng 1 lần duy nhất',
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
  const existingList = await voucherDao.findProductPromotions();
  let nextCode = String(payload.code || '').trim().toUpperCase();
  if (!nextCode) {
    const maxNum = existingList.reduce((max, p) => {
      const m = String(p.code || '').match(/^AV(\d+)$/i);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 0);
    nextCode = `AV${String(maxNum + 1).padStart(2, '0')}`;
  } else if (existingList.some((p) => String(p.code).toUpperCase() === nextCode)) {
    const err = new Error(`Mã chương trình ${nextCode} đã tồn tại`);
    err.statusCode = 400;
    throw err;
  }

  const promo = {
    id: payload.id || `CTKM-${Date.now()}`,
    code: nextCode,
    name: String(payload.name || '').trim(),
    type: payload.type || 'general',
    startDate: payload.startDate,
    endDate: payload.endDate,
    discountType: payload.discountType || 'percent',
    discountValue: Number(payload.discountValue ?? 10),
    status: payload.status || 'active',
    bannerTag: payload.bannerTag || `Ưu đãi ${nextCode}`,
    description: payload.description || '',
    badgeColor: payload.badgeColor || 'from-blue-500 to-indigo-600',
    totalBudget: Number(payload.totalBudget) || 10000000,
    usedBudget: 0,
    appliedProductIds: payload.appliedProductIds || [],
    items: payload.items || undefined,
  };

  if (!promo.name || !promo.startDate || !promo.endDate) {
    const err = new Error('Tên chương trình, ngày bắt đầu và ngày kết thúc là bắt buộc');
    err.statusCode = 400;
    throw err;
  }

  await voucherDao.createProductPromotion(promo);
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Tạo Chương trình khuyến mãi',
    detail: `Tạo CTKM [${promo.code}] "${promo.name}" (${promo.startDate} -> ${promo.endDate})`,
  });
  const all = await voucherDao.findProductPromotions();
  return all.find((p) => p.id === promo.id) || promo;
}

export async function updateProductPromotion(id, data, actorEmail) {
  if (data.code) {
    const cleanCode = String(data.code).trim().toUpperCase();
    const existingList = await voucherDao.findProductPromotions();
    if (existingList.some((p) => p.id !== id && String(p.code).toUpperCase() === cleanCode)) {
      const err = new Error(`Mã chương trình ${cleanCode} đã tồn tại`);
      err.statusCode = 400;
      throw err;
    }
    data.code = cleanCode;
  }

  const updated = await voucherDao.updateProductPromotion(id, data);
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Cập nhật Chương trình khuyến mãi',
    detail: `Cập nhật CTKM ${updated?.code || id}`,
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
    action: 'Xóa CTKM',
    detail: `Xóa CTKM ${id}`,
  });
}

export async function toggleProductInPromotion(promoId, productId, opts) {
  return voucherDao.toggleProductInPromotion(promoId, productId, opts);
}

export async function upsertProductInPromotion(promoId, productId, data, actorEmail) {
  const updated = await voucherDao.upsertProductInPromotion(promoId, productId, data);
  if (!updated) {
    const err = new Error('Không tìm thấy chương trình khuyến mãi');
    err.statusCode = 404;
    throw err;
  }
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Thiết lập giảm giá sản phẩm',
    detail: `CTKM ${updated.code}: SP ${productId} giảm ${data.discountValue}${data.discountType === 'fixed' ? 'đ' : '%'}`,
  });
  return updated;
}

export async function removeProductFromPromotion(promoId, productId, actorEmail) {
  const updated = await voucherDao.removeProductFromPromotion(promoId, productId);
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Gỡ sản phẩm khỏi CTKM',
    detail: `Gỡ SP ${productId} khỏi CTKM ${promoId}`,
  });
  return updated;
}

export async function createInvoiceTier(payload, actorEmail) {
  const minOrder = Number(payload.minOrder);
  const discountValue = Number(payload.discountValue);
  if (isNaN(minOrder) || minOrder < 0 || !discountValue || discountValue <= 0) {
    const err = new Error('Ngưỡng hóa đơn và giá trị giảm phải lớn hơn 0');
    err.statusCode = 400;
    throw err;
  }

  const allTiers = await voucherDao.findInvoiceTiers();
  const samePromoTiers = payload.promoId
    ? allTiers.filter((t) => t.promoId === payload.promoId)
    : allTiers;
  const nextLevel =
    Number(payload.level) ||
    samePromoTiers.reduce((m, t) => Math.max(m, t.level || 0), 0) + 1;

  const tier = {
    id: `TIER-${Date.now()}`,
    promoId: payload.promoId || null,
    level: nextLevel,
    minOrder,
    discountType: payload.discountType || 'fixed',
    discountValue,
    maxDiscount:
      payload.maxDiscount !== undefined && payload.maxDiscount !== '' && payload.maxDiscount !== null
        ? Number(payload.maxDiscount)
        : null,
    title:
      String(payload.title || '').trim() ||
      `Đơn từ ${minOrder.toLocaleString('vi-VN')}đ`,
    subtitle:
      String(payload.subtitle || '').trim() ||
      'Áp dụng tự động theo tổng hóa đơn',
    gift: String(payload.gift || '').trim(),
    badge: String(payload.badge || '').trim() || `Mức ${nextLevel}`,
    color: payload.color || 'orange',
    active: payload.active !== false,
    description: String(payload.description || '').trim(),
  };

  const created = await voucherDao.createInvoiceTier(tier);
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Thêm mức giảm hóa đơn',
    detail: `Tạo mức "${created.title}" (Đơn từ ${minOrder.toLocaleString('vi-VN')}đ)`,
  });
  return created;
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

export async function deleteInvoiceTier(tierId, actorEmail) {
  const deleted = await voucherDao.deleteInvoiceTier(tierId);
  if (!deleted) {
    const err = new Error('Không tìm thấy mức giảm hóa đơn');
    err.statusCode = 404;
    throw err;
  }
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Xóa mức giảm hóa đơn',
    detail: `Đã xóa mức "${deleted.title}" (${tierId})`,
  });
  return deleted;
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
  const count = Math.min(500, Math.max(1, Number(payload.totalCount) || 1));
  const days = Math.max(1, Number(payload.validDays) || 30);
  const cleanPrefix = String(payload.prefix || 'V1X').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const singleCode = payload.singleCode
    ? String(payload.singleCode).trim().toUpperCase().replace(/\s+/g, '')
    : null;

  const now = new Date();
  const startDate =
    payload.startDate ||
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  let expiryDate = payload.expiryDate;
  if (!expiryDate) {
    const expDateObj = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    expiryDate = `${expDateObj.getFullYear()}-${String(expDateObj.getMonth() + 1).padStart(2, '0')}-${String(expDateObj.getDate()).padStart(2, '0')}`;
  }

  const discountType = payload.discountType || 'fixed';
  const discountValue = Number(payload.discountValue) || (discountType === 'percent' ? 10 : 30000);
  const maxDiscount =
    payload.maxDiscount !== undefined && payload.maxDiscount !== '' && payload.maxDiscount !== null
      ? Number(payload.maxDiscount)
      : discountType === 'fixed'
        ? discountValue
        : null;
  const minOrder = Number(payload.minOrder) || 0;

  const vouchers = [];
  if (singleCode) {
    const dupGeneral = await voucherDao.findVoucherByCode(singleCode);
    const dupSingle = await voucherDao.findSingleUseVoucherByCode(singleCode);
    if (dupGeneral || dupSingle) {
      const err = new Error(`Mã voucher ${singleCode} đã tồn tại trong hệ thống`);
      err.statusCode = 400;
      throw err;
    }
    vouchers.push({
      id: `V1X-${Date.now()}-1`,
      code: singleCode,
      discountType,
      discountValue,
      maxDiscount,
      minOrder,
      isUsed: false,
      createdAt: startDate,
      expiresAt: expiryDate,
    });
  } else {
    // Tìm số thứ tự bắt đầu để tránh trùng mã khi dùng cùng prefix
    const allCampaigns = await voucherDao.findSingleUseCampaigns();
    const usedCodes = new Set();
    for (const c of allCampaigns) {
      for (const v of c.vouchers || []) {
        usedCodes.add(String(v.code).toUpperCase());
      }
    }

    let seq = 1;
    const stamp = Date.now().toString().slice(-4);
    while (vouchers.length < count) {
      const suffix = String(seq).padStart(3, '0');
      const candidate = `${cleanPrefix}-${suffix}`;
      if (!usedCodes.has(candidate)) {
        usedCodes.add(candidate);
        vouchers.push({
          id: `${cleanPrefix}-${stamp}-${suffix}`,
          code: candidate,
          discountType,
          discountValue,
          maxDiscount,
          minOrder,
          isUsed: false,
          createdAt: startDate,
          expiresAt: expiryDate,
        });
      }
      seq++;
      if (seq > 9999) break;
    }
  }

  const campaign = {
    id: `CAMPAIGN-${Date.now()}`,
    promoId: payload.promoId || null,
    title:
      String(payload.title || '').trim() ||
      (singleCode
        ? `Voucher Xài 1 Lần: ${singleCode}`
        : `Đợt ${vouchers.length} Voucher Dùng 1 Lần (${days} ngày)`),
    prefix: singleCode || cleanPrefix,
    totalCount: vouchers.length,
    validDays: days,
    startDate,
    expiryDate,
    discountType,
    discountValue,
    maxDiscount,
    minOrder,
    description:
      String(payload.description || '').trim() ||
      `Phát hành ${vouchers.length} voucher xài 1 lần duy nhất.`,
    status: 'active',
    vouchers,
  };

  await voucherDao.createSingleUseCampaign(campaign);
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Phát hành Voucher 1 lần',
    detail: `Tạo chiến dịch "${campaign.title}" (${vouchers.length} mã, hạn ${days} ngày)`,
  });
  return campaign;
}

export async function addSingleUseVoucher(campaignId, payload, actorEmail) {
  const cleanCode = String(payload.code || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!cleanCode) {
    const err = new Error('Vui lòng nhập mã voucher');
    err.statusCode = 400;
    throw err;
  }

  const dupGeneral = await voucherDao.findVoucherByCode(cleanCode);
  const dupSingle = await voucherDao.findSingleUseVoucherByCode(cleanCode);
  if (dupGeneral || dupSingle) {
    const err = new Error(`Mã voucher ${cleanCode} đã tồn tại`);
    err.statusCode = 400;
    throw err;
  }

  const campaigns = await voucherDao.findSingleUseCampaigns();
  const camp = campaigns.find((c) => c.id === campaignId);
  if (!camp) {
    const err = new Error('Không tìm thấy đợt phát hành voucher');
    err.statusCode = 404;
    throw err;
  }

  const discountType = payload.discountType || camp.discountType || 'fixed';
  const discountValue = Number(payload.discountValue ?? camp.discountValue) || 0;
  const maxDiscount =
    payload.maxDiscount !== undefined && payload.maxDiscount !== '' && payload.maxDiscount !== null
      ? Number(payload.maxDiscount)
      : camp.maxDiscount ?? null;

  const created = await voucherDao.addSingleUseVoucherToCampaign(campaignId, {
    id: `V1X-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    code: cleanCode,
    discountType,
    discountValue,
    maxDiscount,
    minOrder: Number(payload.minOrder ?? camp.minOrder) || 0,
    createdAt: getTodayYMD(),
    expiresAt: payload.expiresAt || camp.expiryDate,
  });

  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Thêm mã Voucher 1 lần',
    detail: `Thêm mã ${cleanCode} vào đợt "${camp.title}"`,
  });
  return created;
}

export async function deleteSingleUseVoucher(campaignId, code, actorEmail) {
  const ok = await voucherDao.deleteSingleUseVoucher(campaignId, code);
  if (!ok) {
    const err = new Error('Không tìm thấy mã voucher cần xóa');
    err.statusCode = 404;
    throw err;
  }
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Xóa mã Voucher 1 lần',
    detail: `Đã xóa mã ${code}`,
  });
}

export async function toggleSingleUseCampaignStatus(campaignId, actorEmail) {
  const updated = await voucherDao.toggleSingleUseCampaignStatus(campaignId);
  if (!updated) {
    const err = new Error('Không tìm thấy chiến dịch voucher');
    err.statusCode = 404;
    throw err;
  }
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Đổi trạng thái đợt Voucher 1 lần',
    detail: `"${updated.title}" -> ${updated.status}`,
  });
  return updated;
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
