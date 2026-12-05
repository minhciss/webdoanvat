import { executeQuery, withTransaction } from '../config/db.js';

function mapVoucherRow(r) {
  if (!r) return null;
  return {
    id: r.id,
    code: r.code,
    name: r.name || `Giảm ${Number(r.discount_amount).toLocaleString('vi-VN')}đ`,
    type: r.discount_type || 'fixed',
    value: Number(r.discount_amount) || 0,
    discount: Number(r.discount_amount) || 0,
    maxDiscount: r.max_discount !== null ? Number(r.max_discount) : Number(r.discount_amount) || 0,
    minOrder: Number(r.min_order_amount) || 0,
    expiry: String(r.expiry_date || '').slice(0, 10),
    usageLimit: Number(r.usage_limit) || 100,
    usedCount: Number(r.used_count) || 0,
    description: r.description || '',
    isActive: Boolean(r.is_active),
  };
}

export async function findAllVouchers() {
  const rows = await executeQuery(`SELECT * FROM vouchers ORDER BY created_at DESC`);
  return rows.map(mapVoucherRow);
}

export async function findVoucherByCode(code) {
  const rows = await executeQuery(
    `SELECT * FROM vouchers WHERE UPPER(code) = UPPER(?) LIMIT 1`,
    [String(code || '').trim()]
  );
  return mapVoucherRow(rows[0]);
}

export async function createVoucher(v) {
  await executeQuery(
    `INSERT INTO vouchers (
      id, code, name, discount_amount, discount_type, max_discount, min_order_amount,
      expiry_date, usage_limit, used_count, description, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      v.id,
      v.code,
      v.name,
      v.value,
      v.type || 'fixed',
      v.maxDiscount ?? v.value,
      v.minOrder || 0,
      v.expiry,
      v.usageLimit || 500,
      0,
      v.description || '',
      1,
    ]
  );
  return findVoucherByCode(v.code);
}

export async function deleteVoucher(code) {
  const existing = await findVoucherByCode(code);
  if (!existing) return null;
  await executeQuery(`DELETE FROM vouchers WHERE UPPER(code) = UPPER(?)`, [code]);
  return existing;
}

// 1. PRODUCT PROMOTIONS
export async function findProductPromotions() {
  const promos = await executeQuery(`SELECT * FROM product_promotions ORDER BY created_at DESC`);
  const items = await executeQuery(`SELECT promo_id, product_id FROM product_promotion_items`);
  const itemsMap = new Map();
  for (const row of items) {
    if (!itemsMap.has(row.promo_id)) itemsMap.set(row.promo_id, []);
    itemsMap.get(row.promo_id).push(row.product_id);
  }
  return promos.map((p) => ({
    id: p.id,
    name: p.name,
    type: p.type,
    startDate: String(p.start_date || '').slice(0, 10),
    endDate: String(p.end_date || '').slice(0, 10),
    discountType: p.discount_type,
    discountValue: Number(p.discount_value) || 0,
    status: p.status,
    bannerTag: p.banner_tag || '',
    description: p.description || '',
    badgeColor: p.badge_color || 'from-orange-500 to-red-600',
    totalBudget: Number(p.total_budget) || 0,
    usedBudget: Number(p.used_budget) || 0,
    appliedProductIds: itemsMap.get(p.id) || [],
  }));
}

export async function createProductPromotion(promo) {
  return withTransaction(async (conn) => {
    await executeQuery(
      `INSERT INTO product_promotions (
        id, name, type, start_date, end_date, discount_type, discount_value,
        status, banner_tag, description, badge_color, total_budget, used_budget
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        promo.id,
        promo.name,
        promo.type || 'product',
        promo.startDate,
        promo.endDate,
        promo.discountType || 'percent',
        promo.discountValue,
        promo.status || 'active',
        promo.bannerTag || '',
        promo.description || '',
        promo.badgeColor || 'from-orange-500 to-red-600',
        promo.totalBudget || 10000000,
        0,
      ],
      conn
    );
    for (const pid of promo.appliedProductIds || []) {
      await executeQuery(
        `INSERT IGNORE INTO product_promotion_items (promo_id, product_id) VALUES (?, ?)`,
        [promo.id, pid],
        conn
      );
    }
    return promo;
  });
}

export async function updateProductPromotion(id, data) {
  await executeQuery(
    `UPDATE product_promotions SET
      name = COALESCE(?, name),
      start_date = COALESCE(?, start_date),
      end_date = COALESCE(?, end_date),
      discount_value = COALESCE(?, discount_value),
      status = COALESCE(?, status),
      description = COALESCE(?, description)
     WHERE id = ?`,
    [
      data.name ?? null,
      data.startDate ?? null,
      data.endDate ?? null,
      data.discountValue ?? null,
      data.status ?? null,
      data.description ?? null,
      id,
    ]
  );
  const all = await findProductPromotions();
  return all.find((p) => p.id === id) || null;
}

export async function deleteProductPromotion(id) {
  await executeQuery(`DELETE FROM product_promotions WHERE id = ?`, [id]);
}

export async function toggleProductInPromotion(promoId, productId) {
  const existing = await executeQuery(
    `SELECT 1 FROM product_promotion_items WHERE promo_id = ? AND product_id = ?`,
    [promoId, productId]
  );
  if (existing.length > 0) {
    await executeQuery(
      `DELETE FROM product_promotion_items WHERE promo_id = ? AND product_id = ?`,
      [promoId, productId]
    );
  } else {
    await executeQuery(
      `INSERT INTO product_promotion_items (promo_id, product_id) VALUES (?, ?)`,
      [promoId, productId]
    );
  }
  const all = await findProductPromotions();
  return all.find((p) => p.id === promoId) || null;
}

// 2. INVOICE TIERS
export async function findInvoiceTiers() {
  const rows = await executeQuery(`SELECT * FROM invoice_tiers ORDER BY level ASC, min_order ASC`);
  return rows.map((t) => ({
    id: t.id,
    level: Number(t.level) || 1,
    minOrder: Number(t.min_order) || 0,
    discountType: t.discount_type || 'fixed',
    discountValue: Number(t.discount_value) || 0,
    title: t.title,
    subtitle: t.subtitle || '',
    gift: t.gift || '',
    badge: t.badge || '',
    color: t.color || 'emerald',
    active: Boolean(t.active),
    appliedCount: Number(t.applied_count) || 0,
    totalDiscountGiven: Number(t.total_discount_given) || 0,
    description: t.description || '',
  }));
}

export async function updateInvoiceTier(id, data) {
  await executeQuery(
    `UPDATE invoice_tiers SET
      title = COALESCE(?, title),
      min_order = COALESCE(?, min_order),
      discount_value = COALESCE(?, discount_value),
      gift = COALESCE(?, gift),
      description = COALESCE(?, description),
      active = COALESCE(?, active)
     WHERE id = ?`,
    [
      data.title ?? null,
      data.minOrder ?? null,
      data.discountValue ?? null,
      data.gift ?? null,
      data.description ?? null,
      data.active !== undefined ? (data.active ? 1 : 0) : null,
      id,
    ]
  );
  const all = await findInvoiceTiers();
  return all.find((t) => t.id === id) || null;
}

// 3. SINGLE USE CAMPAIGNS
export async function findSingleUseCampaigns() {
  const campaigns = await executeQuery(
    `SELECT * FROM single_use_campaigns ORDER BY created_at DESC`
  );
  const vouchers = await executeQuery(
    `SELECT * FROM single_use_vouchers ORDER BY code ASC`
  );
  const byCamp = new Map();
  for (const v of vouchers) {
    if (!byCamp.has(v.campaign_id)) byCamp.set(v.campaign_id, []);
    byCamp.get(v.campaign_id).push({
      id: v.id,
      code: v.code,
      discountValue: Number(v.discount_value) || 0,
      minOrder: Number(v.min_order) || 0,
      isUsed: Boolean(v.is_used),
      usedBy: v.used_by || null,
      usedAt: v.used_at || null,
      orderId: v.order_id || null,
      createdAt: String(v.created_at || '').slice(0, 10),
      expiresAt: String(v.expires_at || '').slice(0, 10),
    });
  }
  return campaigns.map((c) => {
    const list = byCamp.get(c.id) || [];
    return {
      id: c.id,
      title: c.title,
      prefix: c.prefix,
      totalCount: Number(c.total_count) || list.length,
      validDays: Number(c.valid_days) || 30,
      startDate: String(c.start_date || '').slice(0, 10),
      expiryDate: String(c.expiry_date || '').slice(0, 10),
      discountValue: Number(c.discount_value) || 0,
      minOrder: Number(c.min_order) || 0,
      description: c.description || '',
      status: c.status || 'active',
      usedCount: list.filter((v) => v.isUsed).length,
      vouchers: list,
    };
  });
}

export async function findSingleUseVoucherByCode(code) {
  const rows = await executeQuery(
    `SELECT sv.*, sc.title AS campaign_title, sc.status AS campaign_status, sc.expiry_date AS campaign_expiry
     FROM single_use_vouchers sv
     JOIN single_use_campaigns sc ON sv.campaign_id = sc.id
     WHERE UPPER(sv.code) = UPPER(?) LIMIT 1`,
    [String(code || '').trim()]
  );
  if (!rows[0]) return null;
  const r = rows[0];
  return {
    id: r.id,
    campaignId: r.campaign_id,
    campaignTitle: r.campaign_title,
    campaignStatus: r.campaign_status,
    code: r.code,
    discountValue: Number(r.discount_value) || 0,
    minOrder: Number(r.min_order) || 0,
    isUsed: Boolean(r.is_used),
    expiresAt: String(r.expires_at || r.campaign_expiry || '').slice(0, 10),
  };
}

export async function createSingleUseCampaign(campaign) {
  return withTransaction(async (conn) => {
    await executeQuery(
      `INSERT INTO single_use_campaigns (
        id, title, prefix, total_count, valid_days, start_date, expiry_date,
        discount_value, min_order, description, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        campaign.id,
        campaign.title,
        campaign.prefix,
        campaign.totalCount,
        campaign.validDays,
        campaign.startDate,
        campaign.expiryDate,
        campaign.discountValue,
        campaign.minOrder,
        campaign.description || '',
        campaign.status || 'active',
      ],
      conn
    );

    for (const v of campaign.vouchers || []) {
      await executeQuery(
        `INSERT INTO single_use_vouchers (
          id, campaign_id, code, discount_value, min_order, is_used,
          used_by, used_at, order_id, created_at, expires_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          v.id,
          campaign.id,
          v.code,
          v.discountValue,
          v.minOrder,
          0,
          null,
          null,
          null,
          v.createdAt,
          v.expiresAt,
        ],
        conn
      );
    }
    return campaign;
  });
}

export async function deleteSingleUseCampaign(id) {
  await executeQuery(`DELETE FROM single_use_campaigns WHERE id = ?`, [id]);
}

export async function toggleSingleUseVoucher(campaignId, code) {
  const rows = await executeQuery(
    `SELECT * FROM single_use_vouchers WHERE campaign_id = ? AND UPPER(code) = UPPER(?) LIMIT 1`,
    [campaignId, code]
  );
  if (!rows[0]) return null;
  const nextUsed = rows[0].is_used ? 0 : 1;
  await executeQuery(
    `UPDATE single_use_vouchers SET is_used = ?, used_by = ?, used_at = ? WHERE id = ?`,
    [
      nextUsed,
      nextUsed ? 'Admin kích hoạt kiểm thử' : null,
      nextUsed ? new Date().toLocaleString('vi-VN') : null,
      rows[0].id,
    ]
  );
  return findSingleUseVoucherByCode(code);
}
