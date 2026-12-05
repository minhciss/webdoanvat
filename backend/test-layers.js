import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import {
  compileOrderSearchToSQL,
  compileProductSearchToSQL,
} from './src/utils/searchParser.js';
import {
  hashPassword,
  verifyPassword,
  signToken,
  verifyToken,
} from './src/utils/authUtils.js';
import { isDateExpired } from './src/services/voucherService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    console.error(`  [FAIL] ${name}: ${err.message}`);
    process.exitCode = 1;
  }
}

async function run() {
  console.log('\n=======================================================');
  console.log('  KIEM TRA 3 LOP + SEARCH EXPRESSION + AUTH + CTKM');
  console.log('=======================================================');

  // 1. Backend SQL Search Parser (AND / OR / < / > / <= / >=)
  test('searchParser biên dịch ORDER expression (AND, OR, >=, <=, =)', () => {
    const compiled = compileOrderSearchToSQL(
      '(tong_tien >= 150000 AND trang_thai = completed) OR (tong_tien < 80000 AND thanh_toan = vietqr)'
    );
    assert.ok(compiled.sql.includes('o.total_amount >= ?'));
    assert.ok(compiled.sql.includes('LOWER(o.status) = LOWER(?)'));
    assert.ok(compiled.sql.includes('AND'));
    assert.ok(compiled.sql.includes('OR'));
    assert.ok(compiled.sql.includes('o.total_amount < ?'));
    assert.deepStrictEqual(compiled.params, [150000, 'completed', 80000, 'vietqr']);
  });

  test('searchParser biên dịch PRODUCT expression (gia <=, danh_gia >=, khuyen_mai >)', () => {
    const compiled = compileProductSearchToSQL(
      'gia <= 40000 AND (danh_gia >= 4.7 OR khuyen_mai > 15)'
    );
    assert.ok(compiled.sql.includes('p.price <= ?'));
    assert.ok(compiled.sql.includes('p.rating >= ?'));
    assert.ok(compiled.sql.includes('p.discount_percent > ?'));
    assert.deepStrictEqual(compiled.params, [40000, 4.7, 15]);
  });

  test('searchParser chặn SQL injection & cột ngoài whitelist', () => {
    assert.throws(() => compileOrderSearchToSQL('password_hash = 123'), /không hợp lệ/);
    assert.throws(() => compileOrderSearchToSQL('tong_tien >= "DROP TABLE"'), /phải là số/);
    assert.throws(() => compileProductSearchToSQL('(gia < 50000'), /Thiếu dấu đóng ngoặc/);
  });

  // 2. Backend Auth Utils (scrypt + HMAC-SHA256 JWT)
  test('authUtils hash & verify scrypt password', () => {
    const hash = hashPassword('123456');
    assert.ok(hash.startsWith('scrypt$'));
    assert.strictEqual(verifyPassword('123456', hash), true);
    assert.strictEqual(verifyPassword('wrongpass', hash), false);
    assert.strictEqual(verifyPassword('123456', 'plaintext'), false);
  });

  test('authUtils sign & verify JWT + reject tampering', () => {
    const token = signToken({ id: 'USR-ADMIN', email: 'admin@anvatpro.vn', role: 'admin' });
    const decoded = verifyToken(token);
    assert.strictEqual(decoded.id, 'USR-ADMIN');
    assert.strictEqual(decoded.role, 'admin');

    const tampered = token.slice(0, -4) + 'XXXX';
    assert.strictEqual(verifyToken(tampered), null);
  });

  // 3. Backend Voucher Expiry Check
  test('voucherService kiểm tra hạn sử dụng voucher', () => {
    assert.strictEqual(isDateExpired('2026-11-30', '2026-12-05'), true);
    assert.strictEqual(isDateExpired('2026-12-31', '2026-12-05'), false);
    assert.strictEqual(isDateExpired('2026-12-05', '2026-12-05'), false);
  });

  // 4. Frontend Search Expression & CTKM Promotions Math
  const feSearch = await import('../frontend/src/utils/searchExpression.js');
  const fePromo = await import('../frontend/src/utils/promotions.js');

  test('Frontend searchExpression AST eval với AND, OR, <, >, <=, >=', () => {
    const ast = feSearch.buildAst(
      '(gia <= 40000 AND danh_gia >= 4.7) OR khuyen_mai >= 20',
      feSearch.PRODUCT_EXPRESSION_FIELDS
    );
    assert.strictEqual(
      feSearch.evalAstOnRecord(ast, { price: 35000, rating: 4.8, discountPercent: 0 }),
      true
    );
    assert.strictEqual(
      feSearch.evalAstOnRecord(ast, { price: 65000, rating: 4.5, discountPercent: 25 }),
      true
    );
    assert.strictEqual(
      feSearch.evalAstOnRecord(ast, { price: 50000, rating: 4.2, discountPercent: 10 }),
      false
    );
  });

  test('Frontend promotions tính đúng giá CTKM sản phẩm & chiết khấu mức hóa đơn', () => {
    const promos = [
      {
        id: 'PROMO-1',
        status: 'active',
        discountType: 'percent',
        discountValue: 15,
        startDate: '2026-01-01',
        endDate: '2026-12-31',
        appliedProductIds: ['BT-01'],
        bannerTag: 'GIAM 15%',
      },
    ];
    const pricing = fePromo.getProductEffectivePricing(
      { id: 'BT-01', price: 40000 },
      promos,
      '2026-12-05'
    );
    assert.strictEqual(pricing.effectivePrice, 34000);
    assert.strictEqual(pricing.promoDiscount, 6000);

    const tiers = [
      { id: 'T1', minOrder: 150000, discountType: 'fixed', discountValue: 15000, active: true },
      { id: 'T2', minOrder: 300000, discountType: 'percent', discountValue: 10, active: true },
    ];
    const tier = fePromo.getMatchedInvoiceTier(350000, tiers);
    assert.strictEqual(tier.id, 'T2');
    assert.strictEqual(fePromo.calculateTierDiscount(350000, tier), 35000);
  });

  test('Frontend promotions hỗ trợ giảm giá riêng từng món & lọc mức hóa đơn theo trạng thái CTKM', () => {
    const promos = [
      {
        id: 'CT-ACTIVE',
        status: 'active',
        discountType: 'percent',
        discountValue: 10,
        startDate: '2026-12-01',
        endDate: '2026-12-31',
        appliedProductIds: ['BT-01', 'BT-02'],
        items: [
          { productId: 'BT-01', discountType: 'percent', discountValue: 25 },
          { productId: 'BT-02', discountType: 'fixed', discountValue: 5000 },
        ],
      },
      {
        id: 'CT-PAUSED',
        status: 'paused',
        discountType: 'percent',
        discountValue: 50,
        startDate: '2026-12-01',
        endDate: '2026-12-31',
        appliedProductIds: ['BT-01'],
      },
    ];

    const p1 = fePromo.getProductEffectivePricing({ id: 'BT-01', price: 40000 }, promos, '2026-12-05');
    assert.strictEqual(p1.effectivePrice, 30000);
    assert.strictEqual(p1.promoDiscount, 10000);

    const p2 = fePromo.getProductEffectivePricing({ id: 'BT-02', price: 28000 }, promos, '2026-12-05');
    assert.strictEqual(p2.effectivePrice, 23000);
    assert.strictEqual(p2.promoDiscount, 5000);

    const tiers = [
      {
        id: 'T-PAUSED',
        promoId: 'CT-PAUSED',
        minOrder: 100000,
        discountType: 'fixed',
        discountValue: 90000,
        active: true,
      },
      {
        id: 'T-ACTIVE',
        promoId: 'CT-ACTIVE',
        minOrder: 200000,
        discountType: 'percent',
        discountValue: 10,
        maxDiscount: 30000,
        active: true,
      },
    ];
    const matched = fePromo.getMatchedInvoiceTier(400000, tiers, promos, '2026-12-05');
    assert.strictEqual(matched.id, 'T-ACTIVE');
    assert.strictEqual(fePromo.calculateTierDiscount(400000, matched), 30000);
  });

  // 5. Database schema.sql & seed.sql integrity checks
  test('database/schema.sql & seed.sql đầy đủ bảng & khớp tài khoản kiểm thử', () => {
    const schemaSql = fs.readFileSync(path.join(ROOT_DIR, 'database', 'schema.sql'), 'utf8');
    const seedSql = fs.readFileSync(path.join(ROOT_DIR, 'database', 'seed.sql'), 'utf8');

    for (const tbl of [
      'categories',
      'products',
      'users',
      'vouchers',
      'orders',
      'order_items',
      'reviews',
      'inventory_logs',
      'product_promotions',
      'product_promotion_items',
      'invoice_tiers',
      'single_use_campaigns',
      'single_use_vouchers',
    ]) {
      assert.ok(
        schemaSql.includes(`CREATE TABLE IF NOT EXISTS \`${tbl}\``) ||
          schemaSql.includes(`CREATE TABLE ${tbl}`),
        `Thiếu bảng ${tbl} trong schema.sql`
      );
    }

    assert.ok(seedSql.includes("'USR-ADMIN'"));
    assert.ok(seedSql.includes("'USR-LOCKED'"));
    assert.ok(seedSql.includes("'blocked'"));
    assert.ok(seedSql.includes('scrypt$'));
    assert.ok(seedSql.includes('2024-'));
    assert.ok(seedSql.includes('2025-'));
    assert.ok(seedSql.includes('2026-'));
  });

  console.log(`\nHoàn tất: ${passed} checks PASS.\n`);
}

run();
