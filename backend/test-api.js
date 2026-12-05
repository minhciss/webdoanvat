/**
 * 🧪 SCRIPT TỰ ĐỘNG HÓA KIỂM THỬ BACKEND RESTFUL API (ĂnVặtPro)
 * Phục vụ kiểm thử đồ án môn Công nghệ phần mềm - Dành cho LỘC và NGHĨA
 *
 * Cách chạy:
 *   cd backend
 *   npm test
 * hoặc từ thư mục gốc:
 *   npm test
 */

import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = process.env.API_URL || 'http://localhost:5000';

// Bảng màu ANSI cho console
const GREEN = '\x1b[32m';
const RED = '\x1b[31m';
const YELLOW = '\x1b[33m';
const CYAN = '\x1b[36m';
const BOLD = '\x1b[1m';
const RESET = '\x1b[0m';

let passedCount = 0;
let failedCount = 0;
const results = [];
let spawnedServer = null;

async function runTestCase(id, tester, name, fn) {
  const start = performance.now();
  try {
    await fn();
    const duration = (performance.now() - start).toFixed(1);
    passedCount++;
    results.push({ id, tester, name, status: 'PASS', duration: `${duration}ms` });
    console.log(`  ${GREEN}✓ [PASS]${RESET} ${BOLD}${id}${RESET} (${tester}): ${name} ${CYAN}(${duration}ms)${RESET}`);
  } catch (error) {
    const duration = (performance.now() - start).toFixed(1);
    failedCount++;
    results.push({ id, tester, name, status: 'FAIL', duration: `${duration}ms`, error: error.message });
    console.log(`  ${RED}✗ [FAIL]${RESET} ${BOLD}${id}${RESET} (${tester}): ${name} ${CYAN}(${duration}ms)${RESET}`);
    console.log(`     ${RED}→ Lỗi: ${error.message}${RESET}`);
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message || 'Assertion failed');
  }
}

async function ensureServerRunning() {
  try {
    const res = await fetch(`${BASE_URL}/api/health`, { signal: AbortSignal.timeout(1000) });
    if (res.ok) {
      console.log(`📡 Máy chủ API đang chạy sẵn tại ${CYAN}${BASE_URL}${RESET}. Tiếp tục kiểm thử...\n`);
      return;
    }
  } catch {
    // Chưa chạy, tự động spawn server
    console.log(`🚀 Đang tự động khởi động Backend Server trên ${BASE_URL}...`);
    spawnedServer = spawn('node', ['src/server.js'], {
      cwd: __dirname,
      stdio: 'ignore',
      env: { ...process.env, PORT: '5000' },
    });

    // Chờ server online
    for (let i = 0; i < 20; i++) {
      await new Promise((r) => setTimeout(r, 300));
      try {
        const check = await fetch(`${BASE_URL}/api/health`, { signal: AbortSignal.timeout(500) });
        if (check.ok) {
          console.log(`✅ Backend Server đã sẵn sàng!\n`);
          return;
        }
      } catch {
        // tiếp tục chờ
      }
    }
    throw new Error('Không thể kết nối đến máy chủ Backend');
  }
}

async function runAllTests() {
  console.log(`\n${BOLD}========================================================================${RESET}`);
  console.log(`${BOLD}🍟 ĂnVặtPro - BỘ KIỂM THỬ TỰ ĐỘNG RESTful API CHO LỘC & NGHĨA 🧪${RESET}`);
  console.log(`${BOLD}========================================================================${RESET}\n`);

  await ensureServerRunning();

  console.log(`${YELLOW}${BOLD}--- [1] KIỂM THỬ PHÂN HỆ KHÁCH HÀNG (LỘC PHỤ TRÁCH) ---${RESET}`);

  // TC_LOC_26: Health check
  await runTestCase('TC_LOC_26', 'Lộc', 'GET /api/health - Kiểm tra trạng thái máy chủ', async () => {
    const res = await fetch(`${BASE_URL}/api/health`);
    assert(res.status === 200, `Expected status 200 but got ${res.status}`);
    const data = await res.json();
    assert(data.status === 'OK', `Expected data.status to be 'OK'`);
  });

  // TC_LOC_27a: Get products
  await runTestCase('TC_LOC_27a', 'Lộc', 'GET /api/products - Lấy toàn bộ danh sách sản phẩm', async () => {
    const res = await fetch(`${BASE_URL}/api/products`);
    assert(res.status === 200, `Expected status 200`);
    const data = await res.json();
    assert(data.success === true, `Expected success to be true`);
    assert(Array.isArray(data.data), `Expected data to be an array`);
    assert(data.data.length > 0, `Expected products count > 0`);
  });

  // TC_LOC_27b: Filter by category & search
  await runTestCase('TC_LOC_27b', 'Lộc', 'GET /api/products?category=banh-trang - Lọc theo danh mục Bánh tráng', async () => {
    const res = await fetch(`${BASE_URL}/api/products?category=banh-trang`);
    assert(res.status === 200, `Expected status 200`);
    const data = await res.json();
    assert(data.success === true);
    assert(data.data.every((p) => p.categoryId === 'banh-trang'), 'All items should belong to banh-trang');
  });

  // TC_LOC_28: Get product by ID
  await runTestCase('TC_LOC_28', 'Lộc', 'GET /api/products/BT-01 - Chi tiết món Bánh Tráng Cuốn Sốt Bơ', async () => {
    const res = await fetch(`${BASE_URL}/api/products/BT-01`);
    assert(res.status === 200, `Expected status 200`);
    const data = await res.json();
    assert(data.data.id === 'BT-01');
    assert(data.data.name.includes('Bánh Tráng Cuốn'));
  });

  // TC_LOC_28_ERR: Product 404
  await runTestCase('TC_LOC_28_ERR', 'Lộc', 'GET /api/products/KHONG_TON_TAI - Bắt lỗi 404 khi ID sai', async () => {
    const res = await fetch(`${BASE_URL}/api/products/KHONG_TON_TAI`);
    assert(res.status === 404, `Expected status 404 for invalid product id`);
  });

  // TC_LOC_29a: Check voucher valid
  await runTestCase('TC_LOC_29a', 'Lộc', 'POST /api/vouchers/check - Kiểm tra Voucher hợp lệ ANVAT20', async () => {
    const res = await fetch(`${BASE_URL}/api/vouchers/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'ANVAT20', orderTotal: 150000 }),
    });
    assert(res.status === 200, `Expected status 200`);
    const data = await res.json();
    assert(data.success === true);
    assert(data.data.discount === 20000);
  });

  // TC_LOC_29b: Check voucher not enough total
  await runTestCase('TC_LOC_29b', 'Lộc', 'POST /api/vouchers/check - Báo lỗi khi đơn chưa đạt mức tối thiểu', async () => {
    const res = await fetch(`${BASE_URL}/api/vouchers/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'ANVAT50', orderTotal: 50000 }),
    });
    assert(res.status === 400, `Expected status 400`);
    const data = await res.json();
    assert(data.success === false);
  });

  // TC_LOC_30: Create order
  await runTestCase('TC_LOC_30', 'Lộc', 'POST /api/orders - Đặt hàng mới qua VietQR', async () => {
    const orderPayload = {
      customerName: 'Nguyễn Văn Lộc (Tester)',
      customerPhone: '0938112233',
      shippingAddress: '45 Lê Duẩn, P. Bến Nghé, Quận 1, TP.HCM',
      paymentMethod: 'vietqr',
      items: [
        { id: 'BT-01', name: 'Bánh Tráng Cuốn Sốt Bơ Trứng Muối', price: 32000, quantity: 2, spiceLevel: 'Cay tê tái' },
      ],
      shippingFee: 20000,
      discountAmount: 20000,
      totalAmount: 44000,
      note: 'Giao nhanh trước 17h giúp em nhé!',
    };

    const res = await fetch(`${BASE_URL}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload),
    });
    assert(res.status === 201, `Expected status 201 Created`);
    const data = await res.json();
    assert(data.success === true);
    assert(data.data.id.startsWith('AV-'), 'Order id should start with AV-');
    assert(data.data.paymentMethod === 'vietqr');
  });

  // TC_LOC_AUTH: Customer login & register
  await runTestCase('TC_LOC_AUTH_01', 'Lộc', 'POST /api/auth/login - Đăng nhập tài khoản khách hàng', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'khachhang@anvatpro.vn', password: 'password123' }),
    });
    assert(res.status === 200, `Expected status 200`);
    const data = await res.json();
    assert(data.success === true);
    assert(Boolean(data.token), 'Token should be returned');
  });

  await runTestCase('TC_LOC_AUTH_02', 'Lộc', 'POST /api/auth/register - Đăng ký tài khoản mới', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Nguyễn Văn Lộc',
        email: `loc.${Date.now()}@anvatpro.vn`,
        phone: '0938112233',
        address: '123 Cách Mạng Tháng 8, Q3, TP.HCM',
      }),
    });
    assert(res.status === 201, `Expected status 201`);
    const data = await res.json();
    assert(data.success === true);
    assert(data.user.points === 50, 'New user should receive 50 bonus points');
  });

  console.log(`\n${YELLOW}${BOLD}--- [2] KIỂM THỬ PHÂN HỆ QUẢN TRỊ ADMIN (NGHĨA PHỤ TRÁCH) ---${RESET}`);

  let adminToken = '';

  await runTestCase('TC_NGHIA_AUTH_BLOCK', 'Nghĩa', 'GET /api/admin/stats (không token) - Chặn 401 chưa đăng nhập Admin', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/stats`);
    assert(res.status === 401, `Expected status 401 without token, got ${res.status}`);
  });

  await runTestCase('TC_NGHIA_LOCKED', 'Nghĩa', 'POST /api/auth/login - Chặn tài khoản đang bị khóa (locked@anvatpro.vn)', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'locked@anvatpro.vn', password: '123456' }),
    });
    assert(res.status === 403, `Expected status 403 for locked user, got ${res.status}`);
  });

  await runTestCase('TC_NGHIA_LOGIN', 'Nghĩa', 'POST /api/auth/login - Đăng nhập Quản trị viên (Admin)', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@anvatpro.vn', password: '123456', portal: 'admin' }),
    });
    assert(res.status === 200, `Expected status 200, got ${res.status}`);
    const data = await res.json();
    assert(data.success === true && Boolean(data.token), 'Expected admin token');
    adminToken = data.token;
  });

  // TC_NGHIA_28a: Admin dashboard stats
  await runTestCase('TC_NGHIA_28a', 'Nghĩa', 'GET /api/admin/stats - Lấy thống kê KPI Dashboard và tồn kho', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(res.status === 200, `Expected status 200`);
    const data = await res.json();
    assert(data.success === true);
    assert(data.data.revenue >= 0, 'Total revenue should be >= 0');
    assert(Array.isArray(data.data.lowStockItems), 'lowStockItems should be an array');
  });

  // TC_NGHIA_28b: Admin Audit Logs
  await runTestCase('TC_NGHIA_28b', 'Nghĩa', 'GET /api/admin/logs - Xem nhật ký an ninh hệ thống (Audit Logs)', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/logs`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(res.status === 200, `Expected status 200`);
    const data = await res.json();
    assert(data.success === true);
    assert(Array.isArray(data.data), 'Logs should be an array');
    assert(data.data.length > 0, 'Should have initial audit logs');
  });

  // TC_NGHIA_08: Get all orders
  await runTestCase('TC_NGHIA_08', 'Nghĩa', 'GET /api/orders - Lấy toàn bộ đơn hàng phục vụ quản lý', async () => {
    const res = await fetch(`${BASE_URL}/api/orders`);
    assert(res.status === 200, `Expected status 200`);
    const data = await res.json();
    assert(data.success === true);
    assert(Array.isArray(data.data));
  });

  // TC_NGHIA_09: Get order by ID for Main-Sub form
  await runTestCase('TC_NGHIA_09', 'Nghĩa', 'GET /api/orders/AV-89211 - Chi tiết đơn hàng cho form Main-Sub', async () => {
    const res = await fetch(`${BASE_URL}/api/orders/AV-89211`);
    assert(res.status === 200, `Expected status 200`);
    const data = await res.json();
    assert(data.data.id === 'AV-89211');
    assert(Array.isArray(data.data.items), 'Sub-items must be an array');
    assert(data.data.items.length > 0, 'Must have at least 1 sub-item');
  });

  // TC_NGHIA_10: Update order status workflow
  await runTestCase('TC_NGHIA_10', 'Nghĩa', 'PATCH /api/orders/AV-89211/status - Cập nhật trạng thái đơn sang Confirmed', async () => {
    const res = await fetch(`${BASE_URL}/api/orders/AV-89211/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: 'confirmed' }),
    });
    assert(res.status === 200, `Expected status 200`);
    const data = await res.json();
    assert(data.success === true);
    assert(data.data.status === 'confirmed');
  });

  // TC_NGHIA_04: Create new product
  await runTestCase('TC_NGHIA_04', 'Nghĩa', 'POST /api/products - Quản trị viên thêm món mới vào thực đơn', async () => {
    const newDish = {
      name: 'Bánh Tráng Phơi Sương Cuốn Thịt Luộc (Set Đặc Biệt)',
      categoryId: 'banh-trang',
      categoryName: 'Bánh tráng',
      price: 55000,
      originalPrice: 65000,
      stock: 30,
      description: 'Bánh tráng phơi sương Trảng Bàng mềm dẻo, ăn kèm thịt luộc và rau rừng.',
      spiceLevels: ['Không cay', 'Cay nhẹ', 'Cay vừa'],
    };

    const res = await fetch(`${BASE_URL}/api/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(newDish),
    });
    assert(res.status === 201, `Expected status 201 Created`);
    const data = await res.json();
    assert(data.success === true);
    assert(data.data.name.includes('Bánh Tráng Phơi Sương'));
  });

  // TC_NGHIA_20: Create Voucher
  await runTestCase('TC_NGHIA_20', 'Nghĩa', 'POST /api/vouchers - Quản trị viên tạo mã khuyến mãi mới', async () => {
    const newVoucherCode = `TEST${Date.now().toString().slice(-4)}`;
    const res = await fetch(`${BASE_URL}/api/vouchers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        code: newVoucherCode,
        discount: 30000,
        minOrder: 150000,
        expiry: '2026-12-31',
        description: 'Voucher test tự động',
      }),
    });
    assert(res.status === 201, `Expected status 201 Created`);
    const data = await res.json();
    assert(data.success === true);
    assert(data.data.code === newVoucherCode);
  });

  // In bảng tổng kết
  console.log(`\n${BOLD}========================================================================${RESET}`);
  console.log(`${BOLD}📊 TỔNG KẾT KẾT QUẢ KIỂM THỬ API CHO LỘC & NGHĨA${RESET}`);
  console.log(`${BOLD}========================================================================${RESET}`);
  console.log(`• Tổng số ca kiểm thử tự động: ${BOLD}${results.length}${RESET}`);
  console.log(`• ${GREEN}Thành công (PASS): ${passedCount}${RESET}`);
  console.log(`• ${failedCount > 0 ? RED : GREEN}Thất bại (FAIL): ${failedCount}${RESET}`);
  console.log(`• Tỷ lệ đạt: ${BOLD}${((passedCount / results.length) * 100).toFixed(1)}%${RESET}`);

  if (spawnedServer) {
    spawnedServer.kill();
  }

  if (failedCount === 0) {
    console.log(`\n${GREEN}${BOLD}🎉 XUẤT SẮC! TOÀN BỘ 17/17 API CỦA LỘC VÀ NGHĨA ĐÃ ĐẠT TIÊU CHUẨN KIỂM THỬ!${RESET}\n`);
    process.exit(0);
  } else {
    console.log(`\n${RED}${BOLD}⚠️ CÓ ${failedCount} CA KIỂM THỬ THẤT BẠI. VUI LÒNG KIỂM TRA LẠI LOG CHI TIẾT TRÊN!${RESET}\n`);
    process.exit(1);
  }
}

runAllTests().catch((err) => {
  console.error('Lỗi thực thi kiểm thử:', err);
  if (spawnedServer) spawnedServer.kill();
  process.exit(1);
});
