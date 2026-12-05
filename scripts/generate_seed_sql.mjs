import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  CATEGORIES,
  INITIAL_PRODUCTS,
  AVAILABLE_VOUCHERS,
  INITIAL_ORDERS,
  INITIAL_REVIEWS,
  INITIAL_CUSTOMERS,
  INITIAL_AUDIT_LOGS,
  INITIAL_PRODUCT_PROMOTIONS,
  INITIAL_INVOICE_TIERS,
  INITIAL_SINGLE_USE_CAMPAIGNS,
} from '../frontend/src/data/mockData.js';
import { hashPassword } from '../backend/src/utils/authUtils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function sqlStr(val) {
  if (val === null || val === undefined) return 'NULL';
  const escaped = String(val)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n');
  return `'${escaped}'`;
}

function toMysqlDateTime(str) {
  const s = String(str || '').trim();
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s)) return s;
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(s)) return `${s}:00`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return `${s} 12:00:00`;
  return '2026-10-23 12:00:00';
}

// Validate categories & products
const catIds = new Set(CATEGORIES.filter((c) => c.id !== 'all').map((c) => c.id));
const prodMap = new Map(INITIAL_PRODUCTS.map((p) => [p.id, p]));
const custIds = new Set(INITIAL_CUSTOMERS.map((c) => c.id));

for (const p of INITIAL_PRODUCTS) {
  if (!catIds.has(p.categoryId)) {
    throw new Error(`Product ${p.id} references missing category ${p.categoryId}`);
  }
}

for (const o of INITIAL_ORDERS) {
  if (o.userId && o.userId !== 'GUEST' && !custIds.has(o.userId)) {
    throw new Error(`Order ${o.id} references unknown userId ${o.userId}`);
  }
  const itemsSum = (o.items || []).reduce((s, it) => {
    if (!prodMap.has(it.id)) {
      throw new Error(`Order ${o.id} item references missing product ${it.id}`);
    }
    return s + Number(it.price) * Number(it.quantity);
  }, 0);
  const expectedTotal = itemsSum + Number(o.shippingFee || 0) - Number(o.discountAmount || 0);
  if (expectedTotal !== Number(o.totalAmount)) {
    throw new Error(
      `Order ${o.id} arithmetic mismatch: expected ${expectedTotal}, got ${o.totalAmount}`
    );
  }
}

const lines = [];
lines.push('-- ==============================================================================');
lines.push('-- DATABASE SEED DATA: ĂNVẶTPRO E-COMMERCE SYSTEM');
lines.push('-- Dữ liệu đồng bộ 100% khóa ngoại (FK), số tiền & thống kê 3 năm (2024 - 2026)');
lines.push('-- ==============================================================================');
lines.push('');
lines.push('SET NAMES utf8mb4;');
lines.push('SET CHARACTER SET utf8mb4;');
lines.push('USE `webdoanvat`;');
lines.push('');
lines.push('SET FOREIGN_KEY_CHECKS = 0;');
for (const tbl of [
  'single_use_vouchers',
  'single_use_campaigns',
  'invoice_tiers',
  'product_promotion_items',
  'product_promotions',
  'customer_ranks',
  'inventory_logs',
  'shipping_addresses',
  'review_replies',
  'audit_logs',
  'reviews',
  'order_items',
  'orders',
  'vouchers',
  'products',
  'categories',
  'users',
]) {
  lines.push(`TRUNCATE TABLE \`${tbl}\`;`);
}
lines.push('SET FOREIGN_KEY_CHECKS = 1;');
lines.push('');

// 1. USERS (Admin + 8 customers including locked test user)
lines.push('-- 1. SEED NGƯỜI DÙNG (admin@anvatpro.vn / pass: 123456 | khachhang@anvatpro.vn / pass: password123 | locked@anvatpro.vn / pass: 123456)');
const adminPass = hashPassword('123456', 'anvatpro_admin_salt_2026');
const custPassDefault = hashPassword('123456', 'anvatpro_cust_salt_2026');
const custPassTestApi = hashPassword('password123', 'anvatpro_testapi_salt_2026');

const userRows = [
  `('USR-ADMIN', 'Quản Trị Viên (Admin)', 'admin@anvatpro.vn', '0901234567', ${sqlStr(adminPass)}, 'admin', 'Văn phòng ĂnVặtPro, Quận 1, TP.HCM', 1000, 0, 0, 'Quản Trị', 'active', 'Tài khoản Quản trị viên hệ thống', TRUE)`,
  ...INITIAL_CUSTOMERS.map((c) => {
    const pass = c.email === 'khachhang@anvatpro.vn' ? custPassTestApi : custPassDefault;
    const active = c.status !== 'blocked' ? 'TRUE' : 'FALSE';
    return `(${sqlStr(c.id)}, ${sqlStr(c.name)}, ${sqlStr(c.email)}, ${sqlStr(c.phone)}, ${sqlStr(pass)}, 'customer', ${sqlStr(c.address)}, ${c.points || 0}, ${c.orderCount || 0}, ${c.totalSpent || 0}, ${sqlStr(c.rank || 'Thành viên')}, ${sqlStr(c.status || 'active')}, ${sqlStr(c.note || '')}, ${active})`;
  }),
];
lines.push(
  'INSERT INTO `users` (`id`, `full_name`, `email`, `phone`, `password_hash`, `role`, `address`, `loyalty_points`, `order_count`, `total_spent`, `rank_name`, `status`, `note`, `is_active`) VALUES\n' +
    userRows.join(',\n') +
    ';'
);
lines.push('');

// 2. CATEGORIES
lines.push('-- 2. SEED DANH MỤC (6 danh mục)');
const catRows = CATEGORIES.filter((c) => c.id !== 'all').map(
  (c, i) => `(${sqlStr(c.id)}, ${sqlStr(c.name)}, ${sqlStr(c.id)}, ${sqlStr(c.icon)}, ${sqlStr(`Danh mục ${c.name} tại ĂnVặtPro`)}, ${i + 1}, TRUE)`
);
lines.push(
  'INSERT INTO `categories` (`id`, `name`, `slug`, `icon`, `description`, `display_order`, `is_active`) VALUES\n' +
    catRows.join(',\n') +
    ';'
);
lines.push('');

// 3. PRODUCTS (all 20 products with cost_price)
lines.push('-- 3. SEED SẢN PHẨM (Đủ 20 món ăn + Giá vốn thực tế cost_price)');
const prodRows = INITIAL_PRODUCTS.map((p) => {
  return `(${sqlStr(p.id)}, ${sqlStr(p.categoryId)}, ${sqlStr(p.name)}, ${p.price}, ${p.costPrice}, ${p.originalPrice}, ${p.discountPercent || 0}, ${p.rating || 5.0}, ${p.reviewCount || 0}, ${p.soldCount || 0}, ${p.stock || 0}, ${sqlStr(p.defaultSpice || 'Cay vừa')}, ${sqlStr(JSON.stringify(p.spiceLevels || ['Cay vừa']))}, ${sqlStr(p.image)}, ${sqlStr(p.description)}, ${sqlStr(p.ingredients || '')}, ${p.isFlashSale ? 'TRUE' : 'FALSE'}, ${p.isBestSeller ? 'TRUE' : 'FALSE'}, ${p.isNew ? 'TRUE' : 'FALSE'}, ${sqlStr(p.status || 'available')})`;
});
lines.push(
  'INSERT INTO `products` (`id`, `category_id`, `name`, `price`, `cost_price`, `original_price`, `discount_percent`, `rating`, `review_count`, `sold_count`, `stock`, `default_spice`, `spice_levels`, `image_url`, `description`, `ingredients`, `is_flash_sale`, `is_best_seller`, `is_new`, `status`) VALUES\n' +
    prodRows.join(',\n') +
    ';'
);
lines.push('');

// 4. VOUCHERS
lines.push('-- 4. SEED VOUCHER ĐẠI TRÀ');
const voucherSeedList = [
  { id: 'VOUCHER-01', code: 'ANVAT20', name: 'Giảm 20K cho đơn từ 100K', discount: 20000, type: 'fixed', maxDiscount: 20000, minOrder: 100000, expiry: '2026-12-31', limit: 500, used: 128, desc: 'Giảm ngay 20.000đ cho đơn hàng từ 100.000đ' },
  ...AVAILABLE_VOUCHERS.map((v, idx) => ({
    id: `VOUCHER-0${idx + 2}`,
    code: v.code,
    name: v.name,
    discount: v.value,
    type: v.type,
    maxDiscount: v.maxDiscount,
    minOrder: v.minOrder,
    expiry: v.expiry,
    limit: 500,
    used: 45 + idx * 12,
    desc: v.description,
  })),
];
const voucherRows = voucherSeedList.map(
  (v) =>
    `(${sqlStr(v.id)}, ${sqlStr(v.code)}, ${sqlStr(v.name)}, ${v.discount}, ${sqlStr(v.type)}, ${v.maxDiscount}, ${v.minOrder}, ${sqlStr(v.expiry)}, ${v.limit}, ${v.used}, ${sqlStr(v.desc)}, TRUE)`
);
lines.push(
  'INSERT INTO `vouchers` (`id`, `code`, `name`, `discount_amount`, `discount_type`, `max_discount`, `min_order_amount`, `expiry_date`, `usage_limit`, `used_count`, `description`, `is_active`) VALUES\n' +
    voucherRows.join(',\n') +
    ';'
);
lines.push('');

// 5. ORDERS & ORDER_ITEMS
lines.push('-- 5. SEED ĐƠN HÀNG & CHI TIẾT ĐƠN HÀNG (2024 - 2025 - 2026, khớp 100% tổng tiền & FK)');
const orderRows = INITIAL_ORDERS.map((o) => {
  const uid = o.userId && o.userId !== 'GUEST' ? sqlStr(o.userId) : 'NULL';
  const vc = o.voucherCode ? sqlStr(o.voucherCode) : 'NULL';
  return `(${sqlStr(o.id)}, ${uid}, ${sqlStr(o.customerName)}, ${sqlStr(o.customerPhone)}, ${sqlStr(o.shippingAddress)}, ${sqlStr(toMysqlDateTime(o.orderDate))}, ${sqlStr(o.status)}, ${sqlStr(o.paymentMethod)}, ${sqlStr(o.paymentStatus)}, ${o.shippingFee || 0}, ${o.discountAmount || 0}, ${o.promoDiscount || 0}, ${o.promoTitle ? sqlStr(o.promoTitle) : 'NULL'}, ${vc}, ${o.totalAmount}, ${sqlStr(o.note || '')})`;
});
lines.push(
  'INSERT INTO `orders` (`id`, `user_id`, `customer_name`, `customer_phone`, `shipping_address`, `order_date`, `status`, `payment_method`, `payment_status`, `shipping_fee`, `discount_amount`, `promo_discount`, `promo_title`, `voucher_code`, `total_amount`, `note`) VALUES\n' +
    orderRows.join(',\n') +
    ';'
);
lines.push('');

const itemRows = [];
for (const o of INITIAL_ORDERS) {
  for (const it of o.items || []) {
    const prod = prodMap.get(it.id);
    const cost = Number(prod?.costPrice || Math.round(it.price * 0.55));
    const sub = Number(it.price) * Number(it.quantity);
    itemRows.push(
      `(${sqlStr(o.id)}, ${sqlStr(it.id)}, ${sqlStr(it.name)}, ${it.price}, ${cost}, ${it.quantity}, ${sqlStr(it.spiceLevel || 'Cay vừa')}, ${sqlStr(it.image || prod?.image || '')}, ${sub})`
    );
  }
}
lines.push(
  'INSERT INTO `order_items` (`order_id`, `product_id`, `product_name`, `price`, `cost_price`, `quantity`, `spice_level`, `image_url`, `subtotal`) VALUES\n' +
    itemRows.join(',\n') +
    ';'
);
lines.push('');

// 6. REVIEWS & AUDIT LOGS
lines.push('-- 6. SEED ĐÁNH GIÁ & NHẬT KÝ');
const reviewRows = INITIAL_REVIEWS.map(
  (r, idx) =>
    `(${r.id}, ${sqlStr(r.productId)}, ${sqlStr(prodMap.get(r.productId)?.name || '')}, NULL, ${sqlStr(r.userName)}, ${r.rating}, ${sqlStr(r.comment)}, ${sqlStr(r.spiceLevel || 'Cay vừa')}, '2026-10-2${3 - idx} 16:40:00')`
);
lines.push(
  'INSERT INTO `reviews` (`id`, `product_id`, `product_name`, `user_id`, `user_name`, `rating`, `comment`, `spice_level`, `created_at`) VALUES\n' +
    reviewRows.join(',\n') +
    ';'
);
lines.push('');

const auditRows = INITIAL_AUDIT_LOGS.map(
  (l) => `(${sqlStr(l.user)}, ${sqlStr(l.action)}, ${sqlStr(l.detail)}, ${sqlStr(toMysqlDateTime(l.time))})`
);
lines.push(
  'INSERT INTO `audit_logs` (`user_email`, `action`, `detail`, `created_at`) VALUES\n' +
    auditRows.join(',\n') +
    ';'
);
lines.push('');

// 7. CUSTOMER RANKS
lines.push('-- 7. SEED HẠNG THÀNH VIÊN');
lines.push(`INSERT INTO \`customer_ranks\` (\`rank_id\`, \`rank_name\`, \`min_spent\`, \`discount_percentage\`, \`perks_description\`, \`badge_color\`) VALUES
('Mới', 'Khách Mới', 0, 0, 'Tặng voucher CHAOBANMOI 25.000đ', '#64748b'),
('Thành viên', 'Thành Viên', 100000, 2, 'Tích điểm đổi quà khi đánh giá đơn hàng', '#10b981'),
('VIP', 'Thành Viên VIP', 200000, 5, 'Ưu tiên giao nhanh & voucher tri ân hàng tháng', '#f59e0b'),
('Kim Cương', 'Kim Cương', 500000, 10, 'Đặc quyền Freeship & quà sinh nhật', '#8b5cf6');`);
lines.push('');

// 8. CTKM (3 LOẠI)
lines.push('-- 8. SEED 3 LOẠI CHƯƠNG TRÌNH KHUYẾN MÃI (CTKM)');
const promoRows = INITIAL_PRODUCT_PROMOTIONS.map(
  (p, idx) =>
    `(${sqlStr(p.id)}, ${sqlStr(p.code || `CT${String(idx + 1).padStart(3, '0')}`)}, ${sqlStr(p.name)}, ${sqlStr(p.type)}, ${sqlStr(p.startDate)}, ${sqlStr(p.endDate)}, ${sqlStr(p.discountType)}, ${p.discountValue}, ${sqlStr(p.status)}, ${sqlStr(p.bannerTag)}, ${sqlStr(p.description)}, ${sqlStr(p.badgeColor)}, ${p.totalBudget || 10000000}, ${p.usedBudget || 0})`
);
lines.push(
  'INSERT INTO `product_promotions` (`id`, `code`, `name`, `type`, `start_date`, `end_date`, `discount_type`, `discount_value`, `status`, `banner_tag`, `description`, `badge_color`, `total_budget`, `used_budget`) VALUES\n' +
    promoRows.join(',\n') +
    ';'
);

const promoItemRows = [];
for (const p of INITIAL_PRODUCT_PROMOTIONS) {
  const itemList = p.items && p.items.length
    ? p.items
    : (p.appliedProductIds || []).map((pid) => ({
        productId: pid,
        discountType: p.discountType || 'percent',
        discountValue: p.discountValue || 0,
      }));
  for (const it of itemList) {
    if (prodMap.has(it.productId)) {
      promoItemRows.push(
        `(${sqlStr(p.id)}, ${sqlStr(it.productId)}, ${sqlStr(it.discountType || p.discountType || 'percent')}, ${it.discountValue ?? p.discountValue ?? 0}, ${it.note ? sqlStr(it.note) : 'NULL'})`
      );
    }
  }
}
lines.push(
  'INSERT INTO `product_promotion_items` (`promo_id`, `product_id`, `discount_type`, `discount_value`, `note`) VALUES\n' +
    promoItemRows.join(',\n') +
    ';'
);

const tierRows = INITIAL_INVOICE_TIERS.map(
  (t) =>
    `(${sqlStr(t.id)}, ${t.promoId ? sqlStr(t.promoId) : 'NULL'}, ${t.level}, ${t.minOrder}, ${sqlStr(t.discountType)}, ${t.discountValue}, ${t.maxDiscount !== undefined && t.maxDiscount !== null ? t.maxDiscount : 'NULL'}, ${sqlStr(t.title)}, ${sqlStr(t.subtitle)}, ${sqlStr(t.gift)}, ${sqlStr(t.badge)}, ${sqlStr(t.color)}, ${t.active ? 'TRUE' : 'FALSE'}, ${t.appliedCount || 0}, ${t.totalDiscountGiven || 0}, ${sqlStr(t.description)})`
);
lines.push(
  'INSERT INTO `invoice_tiers` (`id`, `promo_id`, `level`, `min_order`, `discount_type`, `discount_value`, `max_discount`, `title`, `subtitle`, `gift`, `badge`, `color`, `active`, `applied_count`, `total_discount_given`, `description`) VALUES\n' +
    tierRows.join(',\n') +
    ';'
);

for (const c of INITIAL_SINGLE_USE_CAMPAIGNS) {
  lines.push(
    `INSERT INTO \`single_use_campaigns\` (\`id\`, \`promo_id\`, \`title\`, \`prefix\`, \`total_count\`, \`valid_days\`, \`start_date\`, \`expiry_date\`, \`discount_type\`, \`discount_value\`, \`max_discount\`, \`min_order\`, \`description\`, \`status\`) VALUES (${sqlStr(c.id)}, ${c.promoId ? sqlStr(c.promoId) : 'NULL'}, ${sqlStr(c.title)}, ${sqlStr(c.prefix)}, ${c.totalCount}, ${c.validDays}, ${sqlStr(c.startDate)}, ${sqlStr(c.expiryDate)}, ${sqlStr(c.discountType || 'fixed')}, ${c.discountValue}, ${c.maxDiscount !== undefined && c.maxDiscount !== null ? c.maxDiscount : 'NULL'}, ${c.minOrder}, ${sqlStr(c.description)}, ${sqlStr(c.status)});`
  );
  const vRows = (c.vouchers || []).map(
    (v) =>
      `(${sqlStr(v.id)}, ${sqlStr(c.id)}, ${sqlStr(v.code)}, ${sqlStr(v.discountType || c.discountType || 'fixed')}, ${v.discountValue}, ${v.maxDiscount !== undefined && v.maxDiscount !== null ? v.maxDiscount : (c.maxDiscount ?? 'NULL')}, ${v.minOrder}, ${v.isUsed ? 'TRUE' : 'FALSE'}, ${sqlStr(v.usedBy)}, ${sqlStr(v.usedAt)}, ${sqlStr(v.orderId)}, ${sqlStr(v.createdAt)}, ${sqlStr(v.expiresAt)})`
  );
  lines.push(
    'INSERT INTO `single_use_vouchers` (`id`, `campaign_id`, `code`, `discount_type`, `discount_value`, `max_discount`, `min_order`, `is_used`, `used_by`, `used_at`, `order_id`, `created_at`, `expires_at`) VALUES\n' +
      vRows.join(',\n') +
      ';'
  );
}

const seedPath = path.join(rootDir, 'database', 'seed.sql');
fs.writeFileSync(seedPath, lines.join('\n') + '\n', 'utf8');
console.log(
  `Generated ${seedPath} (${INITIAL_PRODUCTS.length} products, ${INITIAL_ORDERS.length} orders, ${itemRows.length} order_items, 0 mismatches).`
);
