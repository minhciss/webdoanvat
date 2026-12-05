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

// 1. CHƯƠNG TRÌNH KHUYẾN MÃI & GIẢM THEO SẢN PHẨM
export async function findProductPromotions() {
  const promos = await executeQuery(
    `SELECT * FROM product_promotions ORDER BY COALESCE(code, id) ASC, created_at DESC`
  );
  const itemRows = await executeQuery(
    `SELECT promo_id, product_id, discount_type, discount_value, note FROM product_promotion_items`
  );
  const itemsMap = new Map();
  for (const row of itemRows) {
    if (!itemsMap.has(row.promo_id)) itemsMap.set(row.promo_id, []);
    itemsMap.get(row.promo_id).push({
      productId: row.product_id,
      discountType: row.discount_type || null,
      discountValue:
        row.discount_value !== null && row.discount_value !== undefined
          ? Number(row.discount_value)
          : null,
      note: row.note || '',
    });
  }

  return promos.map((p) => {
    const rawItems = itemsMap.get(p.id) || [];
    const defaultType = p.discount_type || 'percent';
    const defaultVal = Number(p.discount_value) || 0;
    const items = rawItems.map((it) => ({
      productId: it.productId,
      discountType: it.discountType || defaultType,
      discountValue: it.discountValue !== null ? it.discountValue : defaultVal,
      note: it.note || '',
    }));

    return {
      id: p.id,
      code: p.code || p.id,
      name: p.name,
      type: p.type,
      startDate: String(p.start_date || '').slice(0, 10),
      endDate: String(p.end_date || '').slice(0, 10),
      discountType: defaultType,
      discountValue: defaultVal,
      status: p.status,
      bannerTag: p.banner_tag || '',
      description: p.description || '',
      badgeColor: p.badge_color || 'from-orange-500 to-red-600',
      totalBudget: Number(p.total_budget) || 0,
      usedBudget: Number(p.used_budget) || 0,
      appliedProductIds: items.map((it) => it.productId),
      items,
    };
  });
}

export async function createProductPromotion(promo) {
  return withTransaction(async (conn) => {
    await executeQuery(
      `INSERT INTO product_promotions (
        id, code, name, type, start_date, end_date, discount_type, discount_value,
        status, banner_tag, description, badge_color, total_budget, used_budget
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        promo.id,
        promo.code || null,
        promo.name,
        promo.type || 'general',
        promo.startDate,
        promo.endDate,
        promo.discountType || 'percent',
        Number(promo.discountValue) || 0,
        promo.status || 'active',
        promo.bannerTag || '',
        promo.description || '',
        promo.badgeColor || 'from-orange-500 to-red-600',
        promo.totalBudget || 10000000,
        0,
      ],
      conn
    );

    const itemEntries =
      Array.isArray(promo.items) && promo.items.length > 0
        ? promo.items
        : (promo.appliedProductIds || []).map((pid) => ({
            productId: pid,
            discountType: promo.discountType || 'percent',
            discountValue: Number(promo.discountValue) || 0,
          }));

    for (const it of itemEntries) {
      await executeQuery(
        `INSERT IGNORE INTO product_promotion_items (promo_id, product_id, discount_type, discount_value, note)
         VALUES (?, ?, ?, ?, ?)`,
        [
          promo.id,
          it.productId,
          it.discountType || promo.discountType || 'percent',
          it.discountValue ?? Number(promo.discountValue) ?? 0,
          it.note || null,
        ],
        conn
      );
    }

    return promo;
  });
}

export async function updateProductPromotion(id, data) {
  await executeQuery(
    `UPDATE product_promotions SET
      code = COALESCE(?, code),
      name = COALESCE(?, name),
      start_date = COALESCE(?, start_date),
      end_date = COALESCE(?, end_date),
      discount_type = COALESCE(?, discount_type),
      discount_value = COALESCE(?, discount_value),
      status = COALESCE(?, status),
      banner_tag = COALESCE(?, banner_tag),
      description = COALESCE(?, description)
     WHERE id = ?`,
    [
      data.code ?? null,
      data.name ?? null,
      data.startDate ?? null,
      data.endDate ?? null,
      data.discountType ?? null,
      data.discountValue !== undefined ? Number(data.discountValue) : null,
      data.status ?? null,
      data.bannerTag ?? null,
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

export async function toggleProductInPromotion(promoId, productId, opts = {}) {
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
    const parentRows = await executeQuery(
      `SELECT discount_type, discount_value FROM product_promotions WHERE id = ? LIMIT 1`,
      [promoId]
    );
    const parent = parentRows[0];
    const discountType = opts.discountType || parent?.discount_type || 'percent';
    const discountValue =
      opts.discountValue !== undefined
        ? Number(opts.discountValue)
        : Number(parent?.discount_value) || 10;

    await executeQuery(
      `INSERT INTO product_promotion_items (promo_id, product_id, discount_type, discount_value, note)
       VALUES (?, ?, ?, ?, ?)`,
      [promoId, productId, discountType, discountValue, opts.note || null]
    );
  }
  const all = await findProductPromotions();
  return all.find((p) => p.id === promoId) || null;
}

export async function upsertProductInPromotion(promoId, productId, { discountType, discountValue, note }) {
  const parentRows = await executeQuery(
    `SELECT discount_type, discount_value FROM product_promotions WHERE id = ? LIMIT 1`,
    [promoId]
  );
  const parent = parentRows[0];
  if (!parent) return null;

  const finalType = discountType || parent.discount_type || 'percent';
  const finalValue =
    discountValue !== undefined && discountValue !== null
      ? Number(discountValue)
      : Number(parent.discount_value) || 0;

  await executeQuery(
    `INSERT INTO product_promotion_items (promo_id, product_id, discount_type, discount_value, note)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       discount_type = VALUES(discount_type),
       discount_value = VALUES(discount_value),
       note = COALESCE(VALUES(note), note)`,
    [promoId, productId, finalType, finalValue, note ?? null]
  );
  const all = await findProductPromotions();
  return all.find((p) => p.id === promoId) || null;
}

export async function removeProductFromPromotion(promoId, productId) {
  await executeQuery(
    `DELETE FROM product_promotion_items WHERE promo_id = ? AND product_id = ?`,
    [promoId, productId]
  );
  const all = await findProductPromotions();
  return all.find((p) => p.id === promoId) || null;
}

// 2. GIẢM THEO MỨC HÓA ĐƠN (INVOICE TIERS)
function mapInvoiceTierRow(t) {
  if (!t) return null;
  return {
    id: t.id,
    promoId: t.promo_id || null,
    level: Number(t.level) || 1,
    minOrder: Number(t.min_order) || 0,
    discountType: t.discount_type || 'fixed',
    discountValue: Number(t.discount_value) || 0,
    maxDiscount:
      t.max_discount !== null && t.max_discount !== undefined ? Number(t.max_discount) : null,
    title: t.title,
    subtitle: t.subtitle || '',
    gift: t.gift || '',
    badge: t.badge || '',
    color: t.color || 'emerald',
    active: Boolean(t.active),
    appliedCount: Number(t.applied_count) || 0,
    totalDiscountGiven: Number(t.total_discount_given) || 0,
    description: t.description || '',
  };
}

export async function findInvoiceTiers() {
  const rows = await executeQuery(
    `SELECT * FROM invoice_tiers ORDER BY min_order ASC, level ASC`
  );
  return rows.map(mapInvoiceTierRow);
}

export async function createInvoiceTier(tier) {
  await executeQuery(
    `INSERT INTO invoice_tiers (
      id, promo_id, level, min_order, discount_type, discount_value, max_discount,
      title, subtitle, gift, badge, color, active, applied_count, total_discount_given, description
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      tier.id,
      tier.promoId || null,
      Number(tier.level) || 1,
      Number(tier.minOrder) || 0,
      tier.discountType || 'fixed',
      Number(tier.discountValue) || 0,
      tier.maxDiscount !== undefined && tier.maxDiscount !== null ? Number(tier.maxDiscount) : null,
      tier.title,
      tier.subtitle || 'Áp dụng tự động theo tổng hóa đơn',
      tier.gift || '',
      tier.badge || '',
      tier.color || 'orange',
      tier.active !== false ? 1 : 0,
      0,
      0,
      tier.description || '',
    ]
  );
  const all = await findInvoiceTiers();
  return all.find((t) => t.id === tier.id) || null;
}

export async function updateInvoiceTier(id, data) {
  await executeQuery(
    `UPDATE invoice_tiers SET
      promo_id = COALESCE(?, promo_id),
      level = COALESCE(?, level),
      title = COALESCE(?, title),
      subtitle = COALESCE(?, subtitle),
      min_order = COALESCE(?, min_order),
      discount_type = COALESCE(?, discount_type),
      discount_value = COALESCE(?, discount_value),
      max_discount = ?,
      gift = COALESCE(?, gift),
      badge = COALESCE(?, badge),
      color = COALESCE(?, color),
      description = COALESCE(?, description),
      active = COALESCE(?, active)
     WHERE id = ?`,
    [
      data.promoId ?? null,
      data.level !== undefined ? Number(data.level) : null,
      data.title ?? null,
      data.subtitle ?? null,
      data.minOrder !== undefined ? Number(data.minOrder) : null,
      data.discountType ?? null,
      data.discountValue !== undefined ? Number(data.discountValue) : null,
      data.maxDiscount !== undefined
        ? data.maxDiscount !== null && data.maxDiscount !== ''
          ? Number(data.maxDiscount)
          : null
        : null,
      data.gift ?? null,
      data.badge ?? null,
      data.color ?? null,
      data.description ?? null,
      data.active !== undefined ? (data.active ? 1 : 0) : null,
      id,
    ]
  );
  const all = await findInvoiceTiers();
  return all.find((t) => t.id === id) || null;
}

export async function deleteInvoiceTier(id) {
  const all = await findInvoiceTiers();
  const target = all.find((t) => t.id === id);
  if (!target) return null;
  await executeQuery(`DELETE FROM invoice_tiers WHERE id = ?`, [id]);
  return target;
}

// 3. VOUCHER XÀI 1 LẦN (SINGLE USE CAMPAIGNS & VOUCHERS)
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
      campaignId: v.campaign_id,
      code: v.code,
      discountType: v.discount_type || 'fixed',
      discountValue: Number(v.discount_value) || 0,
      maxDiscount:
        v.max_discount !== null && v.max_discount !== undefined ? Number(v.max_discount) : null,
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
      promoId: c.promo_id || null,
      title: c.title,
      prefix: c.prefix,
      totalCount: list.length || Number(c.total_count) || 0,
      validDays: Number(c.valid_days) || 30,
      startDate: String(c.start_date || '').slice(0, 10),
      expiryDate: String(c.expiry_date || '').slice(0, 10),
      discountType: c.discount_type || 'fixed',
      discountValue: Number(c.discount_value) || 0,
      maxDiscount:
        c.max_discount !== null && c.max_discount !== undefined ? Number(c.max_discount) : null,
      minOrder: Number(c.min_order) || 0,
      description: c.description || '',
      status: c.status || 'active',
      usedCount: list.filter((v) => v.isUsed).length,
      vouchers: list.map((v) => ({
        ...v,
        discountType: v.discountType || c.discount_type || 'fixed',
        maxDiscount:
          v.maxDiscount !== null
            ? v.maxDiscount
            : c.max_discount !== null && c.max_discount !== undefined
              ? Number(c.max_discount)
              : null,
      })),
    };
  });
}

export async function findSingleUseVoucherByCode(code) {
  const rows = await executeQuery(
    `SELECT sv.*,
            sc.promo_id AS promo_id,
            sc.title AS campaign_title,
            sc.status AS campaign_status,
            sc.expiry_date AS campaign_expiry,
            sc.discount_type AS campaign_discount_type,
            sc.max_discount AS campaign_max_discount,
            pp.status AS promo_status,
            pp.start_date AS promo_start_date,
            pp.end_date AS promo_end_date
     FROM single_use_vouchers sv
     JOIN single_use_campaigns sc ON sv.campaign_id = sc.id
     LEFT JOIN product_promotions pp ON sc.promo_id = pp.id
     WHERE UPPER(sv.code) = UPPER(?) LIMIT 1`,
    [String(code || '').trim()]
  );
  if (!rows[0]) return null;
  const r = rows[0];
  return {
    id: r.id,
    campaignId: r.campaign_id,
    promoId: r.promo_id || null,
    promoStatus: r.promo_status || null,
    promoStartDate: r.promo_start_date ? String(r.promo_start_date).slice(0, 10) : null,
    promoEndDate: r.promo_end_date ? String(r.promo_end_date).slice(0, 10) : null,
    campaignTitle: r.campaign_title,
    campaignStatus: r.campaign_status,
    code: r.code,
    discountType: r.discount_type || r.campaign_discount_type || 'fixed',
    discountValue: Number(r.discount_value) || 0,
    maxDiscount:
      r.max_discount !== null && r.max_discount !== undefined
        ? Number(r.max_discount)
        : r.campaign_max_discount !== null && r.campaign_max_discount !== undefined
          ? Number(r.campaign_max_discount)
          : null,
    minOrder: Number(r.min_order) || 0,
    isUsed: Boolean(r.is_used),
    expiresAt: String(r.expires_at || r.campaign_expiry || '').slice(0, 10),
  };
}

export async function createSingleUseCampaign(campaign) {
  return withTransaction(async (conn) => {
    await executeQuery(
      `INSERT INTO single_use_campaigns (
        id, promo_id, title, prefix, total_count, valid_days, start_date, expiry_date,
        discount_type, discount_value, max_discount, min_order, description, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        campaign.id,
        campaign.promoId || null,
        campaign.title,
        campaign.prefix,
        campaign.totalCount,
        campaign.validDays,
        campaign.startDate,
        campaign.expiryDate,
        campaign.discountType || 'fixed',
        campaign.discountValue,
        campaign.maxDiscount !== undefined && campaign.maxDiscount !== null
          ? Number(campaign.maxDiscount)
          : null,
        campaign.minOrder,
        campaign.description || '',
        campaign.status || 'active',
      ],
      conn
    );

    for (const v of campaign.vouchers || []) {
      await executeQuery(
        `INSERT INTO single_use_vouchers (
          id, campaign_id, code, discount_type, discount_value, max_discount, min_order, is_used,
          used_by, used_at, order_id, created_at, expires_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          v.id,
          campaign.id,
          v.code,
          v.discountType || campaign.discountType || 'fixed',
          v.discountValue,
          v.maxDiscount !== undefined && v.maxDiscount !== null
            ? Number(v.maxDiscount)
            : campaign.maxDiscount ?? null,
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

export async function addSingleUseVoucherToCampaign(campaignId, voucher) {
  return withTransaction(async (conn) => {
    await executeQuery(
      `INSERT INTO single_use_vouchers (
        id, campaign_id, code, discount_type, discount_value, max_discount, min_order, is_used,
        used_by, used_at, order_id, created_at, expires_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, NULL, NULL, NULL, ?, ?)`,
      [
        voucher.id,
        campaignId,
        voucher.code,
        voucher.discountType || 'fixed',
        voucher.discountValue,
        voucher.maxDiscount !== undefined && voucher.maxDiscount !== null
          ? Number(voucher.maxDiscount)
          : null,
        voucher.minOrder || 0,
        voucher.createdAt,
        voucher.expiresAt,
      ],
      conn
    );
    await executeQuery(
      `UPDATE single_use_campaigns SET total_count = total_count + 1 WHERE id = ?`,
      [campaignId],
      conn
    );
    return findSingleUseVoucherByCode(voucher.code);
  });
}

export async function deleteSingleUseVoucher(campaignId, code) {
  return withTransaction(async (conn) => {
    const [result] = await conn.execute(
      `DELETE FROM single_use_vouchers WHERE campaign_id = ? AND UPPER(code) = UPPER(?)`,
      [campaignId, code]
    );
    if (result.affectedRows > 0) {
      await executeQuery(
        `UPDATE single_use_campaigns SET total_count = GREATEST(0, total_count - 1) WHERE id = ?`,
        [campaignId],
        conn
      );
    }
    return result.affectedRows > 0;
  });
}

export async function toggleSingleUseCampaignStatus(id) {
  const rows = await executeQuery(
    `SELECT status FROM single_use_campaigns WHERE id = ? LIMIT 1`,
    [id]
  );
  if (!rows[0]) return null;
  const nextStatus = rows[0].status === 'active' ? 'paused' : 'active';
  await executeQuery(`UPDATE single_use_campaigns SET status = ? WHERE id = ?`, [nextStatus, id]);
  const all = await findSingleUseCampaigns();
  return all.find((c) => c.id === id) || null;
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
    `UPDATE single_use_vouchers SET is_used = ?, used_by = ?, used_at = ?, order_id = ? WHERE id = ?`,
    [
      nextUsed,
      nextUsed ? 'Admin đánh dấu đã dùng' : null,
      nextUsed ? new Date().toLocaleString('vi-VN') : null,
      nextUsed ? 'MANUAL' : null,
      rows[0].id,
    ]
  );
  return findSingleUseVoucherByCode(code);
}
