<div align="center">

# 🍟 ĂnVặtPro - Website Đặt Đồ Ăn Vặt Trực Tuyến
### Đồ án môn học: **Công nghệ phần mềm (HK1 2026 - 2027)**

[![React](https://img.shields.io/badge/Frontend-React%2019-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Bundler-Vite%208-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%26%20Express-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/Container-Docker%20%26%20Compose-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![MySQL](https://img.shields.io/badge/Database-MySQL%208.0-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com/)

---

<p align="center">
  <b>Hệ thống thương mại điện tử chuyên biệt cho ẩm thực ăn vặt đường phố Việt Nam</b><br>
  Kiến trúc 3 lớp thật (Frontend React → Backend Express BUS/DAO → MySQL 8), đóng gói trọn bộ với Docker Compose.
</p>

</div>

---

## 📌 1. Giới Thiệu & Tính Năng Nổi Bật

**ĂnVặtPro** là hệ thống web đặt đồ ăn vặt và quản trị vận hành cửa hàng được xây dựng theo kiến trúc **3 lớp độc lập (Presentation – Business Logic/Services – Data Access Object/DAO)** kết nối thật với **MySQL 8.0** qua thư viện `mysql2`.

### 🛍️ Phân hệ Khách hàng (Customer)
- **Thực đơn & Tùy biến hợp lý theo nhóm món**:
  - Món mặn/cay chọn cấp độ cay (*Không cay*, *Cay nhẹ*, *Cay vừa*, *Cay tê tái*) & topping ăn kèm.
  - Trà sữa/nước uống chọn *Lượng đá*, *Độ ngọt* & topping; Chè/Bánh flan chọn độ ngọt & sốt phù hợp.
- **Tìm kiếm nâng cao đa điều kiện**: Hỗ trợ bộ lọc trực quan và biểu thức logic **`AND`, `OR`, `<`, `>`, `<=`, `>=`, `=`, `!=`, `LIKE`** (ví dụ: `(gia <= 40000 AND danh_gia >= 4.7) OR khuyen_mai >= 20`).
- **Giỏ hàng & Khuyến mãi chuẩn nghiệp vụ**:
  - Tự động áp dụng giá **CTKM Theo Sản Phẩm** và chiết khấu **CTKM Mức Hóa Đơn** vào `cartTotal`.
  - Kiểm tra mã giảm giá (`ANVAT20`, `ANVAT50`, `FREESHIP`, voucher dùng 1 lần) trực tiếp trên Backend (hạn sử dụng, trạng thái, lượt dùng, giá trị đơn tối thiểu).
- **Thanh toán & Theo dõi đơn hàng**: Hỗ trợ VietQR, COD, MoMo, VNPay; theo dõi trạng thái thời gian thực và kiểm tra tồn kho khi đặt hàng.

### 🛡️ Phân hệ Quản trị (Admin - `#admin`)
- **Bảo mật & Xác thực**:
  - Bắt buộc đăng nhập tài khoản Quản trị (`AdminLoginGate` + JWT + middleware `requireAdmin`).
  - Mật khẩu băm một chiều bằng thuật toán **`scrypt` + salt**, kiểm tra chặn tài khoản đang bị khóa (`status = 'blocked'`).
- **Quản lý Đơn hàng (`Main-Sub` Form)**: Xem danh sách đơn hàng song song với chi tiết từng món/trạng thái; duyệt đơn, giao hàng, **trừ tồn kho khi đặt & hoàn kho trong transaction MySQL khi hủy đơn**.
- **Thống kê & Báo cáo số liệu thật (từ `orders` + `order_items`)**:
  - Doanh thu, giá vốn theo món (`cost_price`) và tổng dư/lợi nhuận theo khoảng thời gian.
  - **Báo cáo Tài chính đa chiều**: Bảng **Theo 4 Quý**, bảng & biểu đồ **Theo 12 Tháng của 3 năm gần nhất (`2024–2026`)**, bảng tổng hợp **Theo Năm**.
  - **Top 10 Sản Phẩm**: Thống kê doanh thu & số lượng theo Quý / Tháng / Năm kèm biểu đồ nhóm 4 Quý × 10 cột.
  - **Tra cứu hóa đơn nâng cao**: Trình dựng điều kiện `WHERE / AND / OR` kèm nút **Truy vấn SQL MySQL** trực tiếp.
- **Excel & PDF**:
  - **Tải File Excel Mẫu**, **Nhập Excel vào DB** (`POST /api/products/import` nạp thẳng vào MySQL) và **Xuất Báo Cáo Excel** (workbook 5 sheet dữ liệu thật).
  - **In Báo Cáo / Xuất PDF** & **In Hóa Đơn Bán Lẻ** sạch đẹp với CSS `@media print` (ẩn Sidebar, Header, Toast và Overlay).

---

## 🏗️ 2. Kiến Trúc Hệ Thống (3-Tier Architecture)

```text
webdoanvat/
├── 📂 frontend/                   # Tầng Trình diễn (React 19 + Vite 8 + Tailwind v4 + Nginx)
│   ├── src/
│   │   ├── components/            # Giao diện Khách hàng, AdminLoginGate & Admin Dashboard/Orders/Reports
│   │   ├── context/               # AppContext đồng bộ dữ liệu qua REST API & quản lý phiên JWT
│   │   ├── services/api.js        # HTTP Client giao tiếp Backend (/api/*)
│   │   ├── utils/                 # promotions.js (tính giá CTKM), searchExpression.js (AST AND/OR)
│   │   └── index.css              # Tailwind CSS v4 + cấu hình @media print xuất PDF sạch
│   ├── Dockerfile                 # Multi-stage build Node 20 -> Nginx Alpine
│   ├── nginx.conf                 # Reverse proxy /api/ -> http://backend:5000/api/
│   └── vite.config.js             # Cấu hình Vite dev server + proxy /api
│
├── 📂 backend/                    # Tầng Nghiệp vụ & Truy xuất Dữ liệu (Express + mysql2)
│   ├── src/
│   │   ├── config/                # db.js (MySQL Pool + Transaction + allowPublicKeyRetrieval)
│   │   ├── routes/                # RESTful API Routes + phân quyền requireAuth / requireAdmin
│   │   ├── controllers/           # Tiếp nhận & phản hồi HTTP Request
│   │   ├── services/              # Tầng BUS (orderService, productService, voucherService, authService, reportService...)
│   │   ├── dao/                   # Tầng DAO chạy SQL tham số hóa lên MySQL (orderDao, productDao, reportDao...)
│   │   ├── middlewares/           # authMiddleware.js (JWT), errorHandler.js
│   │   ├── utils/                 # authUtils.js (scrypt + HMAC JWT), searchParser.js (SQL compiler AND/OR)
│   │   └── server.js              # Điểm khởi chạy Express Server (cổng 5000)
│   ├── test-api.js                # Bộ 20 ca kiểm thử tích hợp API tự động
│   ├── test-layers.js             # Kiểm thử đơn vị parser, auth, CTKM, voucher & schema
│   ├── Dockerfile                 # Container Node 20 Alpine
│   └── .env.example               # Mẫu biến môi trường kết nối MySQL & JWT
│
├── 📂 database/                   # Tầng Dữ liệu (MySQL 8.0)
│   ├── schema.sql                 # DDL: 17 bảng quan hệ, khóa ngoại & chỉ mục (UTF8MB4)
│   ├── seed.sql                   # DML: Dữ liệu mẫu 3 năm 2024–2026 & mật khẩu băm scrypt
│   ├── Dockerfile                 # Image MySQL 8.0 đóng gói sẵn schema.sql & seed.sql
│   └── erd.md                     # Tài liệu sơ đồ thực thể quan hệ (ERD)
│
├── 📂 scripts/
│   ├── generate_seed_sql.mjs      # Sinh & kiểm tra toàn vẹn dữ liệu seed.sql
│   └── init_db.mjs                # Nạp nhanh schema.sql & seed.sql vào MySQL qua mysql2
│
├── 📂 mobile/                     # Đóng gói app Mobile iOS bằng Capacitor (chế độ Khách hàng)
├── docker-compose.yml             # Khởi chạy trọn bộ 3 container: frontend + backend + db
└── package.json                   # Scripts tiện ích cho monorepo & Docker
```

---

## 🗄️ 3. Cơ Sở Dữ Liệu MySQL (`webdoanvat`)

CSDL gồm **17 bảng** chuẩn hóa với khóa ngoại đầy đủ:
- **Nhóm cốt lõi**: `users`, `categories`, `products`, `orders`, `order_items`, `vouchers`, `reviews`, `audit_logs`, `inventory_logs`.
- **Nhóm mở rộng & khuyến mãi**: `product_promotions`, `product_promotion_items`, `invoice_tiers`, `single_use_campaigns`, `single_use_vouchers`, `customer_ranks`, `shipping_addresses`, `review_replies`.

### 🔑 Tài khoản mẫu trong dữ liệu seed
| Vai trò | Email | Mật khẩu | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin@anvatpro.vn` | `123456` | Truy cập đầy đủ `#admin` |
| **Khách hàng** | `minhanh@gmail.com` | `123456` | Có lịch sử đơn hàng & điểm thưởng |
| **Khách hàng (API test)** | `khachhang@anvatpro.vn` | `password123` | Dùng cho kịch bản test API |
| **Tài khoản bị khóa** | `locked@anvatpro.vn` | `123456` | Dùng kiểm tra chặn đăng nhập (`blocked`) |

---

## 🚀 4. Hướng Dẫn Cài Đặt & Khởi Chạy

### Yêu cầu môi trường
- [Docker Desktop](https://www.docker.com/) *(Khuyên dùng để chạy trọn bộ 3 tầng chỉ với 1 lệnh)*
- Hoặc [Node.js](https://nodejs.org/) (v20+) + MySQL 8.0 / XAMPP / MariaDB nếu chạy thủ công.

---

### Cách 1: Chạy trọn bộ Frontend + Backend + MySQL bằng Docker *(Khuyên dùng)*

1. Mở **Docker Desktop** trên máy tính.
2. Tại thư mục gốc `webdoanvat`, chạy:
   ```bash
   docker compose up -d --build
   # Hoặc: npm run docker:up
   ```
3. Đợi khoảng 20–30 giây để MySQL tự nạp `schema.sql` & `seed.sql`, sau đó mở trình duyệt tại:
   - **Website (Frontend Nginx):** `http://localhost:5173`
   - **API Health Check:** `http://localhost:5000/api/health`
4. Kết nối **MySQL Workbench / DBeaver** để xem dữ liệu thật:
   - **Host:** `127.0.0.1` | **Port:** `3306` | **User:** `root` | **Password:** `rootpassword` | **Database:** `webdoanvat`
5. Các lệnh quản lý Docker khác:
   ```bash
   npm run docker:down     # Tắt các container
   npm run docker:reset    # Xóa volume DB cũ và khởi tạo lại sạch từ đầu
   npm run docker:logs     # Xem log các container
   ```

---

### Cách 2: Chạy phát triển thủ công với Node.js (Không dùng Docker)

1. Bật MySQL Server cục bộ, cấu hình file `backend/.env` từ `backend/.env.example`, sau đó nạp schema & dữ liệu mẫu (không phụ thuộc toán tử `<` của PowerShell):
   ```bash
   node scripts/init_db.mjs
   ```
2. Cài đặt thư viện & khởi chạy Backend (`http://localhost:5000`):
   ```bash
   npm --prefix backend install
   npm run dev:backend
   ```
3. Mở terminal thứ 2, cài đặt & khởi chạy Frontend (`http://localhost:5173`):
   ```bash
   npm --prefix frontend install
   npm run dev:frontend
   ```

---

## 🧪 5. Kiểm Thử Hệ Thống

```bash
# Kiểm thử unit test (SQL parser AND/OR, scrypt/JWT, voucher expiry, CTKM, schema/seed)
node backend/test-layers.js

# Kiểm thử tích hợp 20 ca RESTful API trên Backend + MySQL thật
npm test
```

---

## 📡 6. Các Nhóm API Endpoints Chính

| Phương thức | Endpoint | Phân quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Kiểm tra trạng thái Express Server & kết nối MySQL |
| `POST` | `/api/auth/register` | Public | Đăng ký tài khoản mới (băm mật khẩu `scrypt$`) |
| `POST` | `/api/auth/login` | Public | Đăng nhập, kiểm tra khóa tài khoản & cấp JWT |
| `GET` | `/api/auth/profile` | Auth | Lấy thông tin phiên đăng nhập hiện tại |
| `GET` | `/api/products` | Public | Danh sách món (hỗ trợ `?category=`, `?search=`, `?expression=`) |
| `POST` | `/api/products/import` | Admin | Nhập hàng loạt món ăn từ Excel thẳng vào MySQL |
| `POST` | `/api/orders` | Public/Auth | Tạo đơn hàng mới (trừ kho & áp CTKM/Voucher trong transaction) |
| `GET` | `/api/orders` | Public/Auth | Danh sách đơn hàng (hỗ trợ lọc biểu thức SQL `?expression=`) |
| `PATCH` | `/api/orders/:id/status` | Admin | Cập nhật trạng thái đơn (tự động hoàn kho khi hủy đơn) |
| `POST` | `/api/vouchers/check` | Public | Kiểm tra tính hợp lệ, hạn dùng & lượt dùng voucher |
| `GET` | `/api/promotions` | Public | Lấy danh sách CTKM Theo Sản Phẩm & Mức Hóa Đơn |
| `GET` | `/api/admin/stats` | Admin | Thống kê KPI Dashboard & tồn kho |
| `GET` | `/api/admin/reports` | Admin | Báo cáo kỳ, Quý, Tháng 3 năm gần nhất, Năm & Top 10 SP |
| `GET` | `/api/admin/logs` | Admin | Nhật ký kiểm toán hệ thống (Audit Logs) |

---

## 👥 7. Thông Tin Dự Án

- **Môn học**: Công nghệ phần mềm — HK1 (2026 - 2027)
- **GitHub**: [@minhciss](https://github.com/minhciss)
- **Repository**: [https://github.com/minhciss/webdoanvat.git](https://github.com/minhciss/webdoanvat.git)
