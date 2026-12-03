# 📱 Đóng gói Mobile (iOS `.ipa`) cho ĂnVặtPro

Thư mục `mobile/` được tách riêng hoàn toàn khỏi `frontend/`, `backend/` và `database/` để giữ nguyên cấu trúc đồ án gốc.

## 1. Cấu trúc thư mục `mobile/` (rất gọn để giải thích code)

- `package.json`: Chứa 3 thư viện Capacitor (`@capacitor/core`, `@capacitor/cli`, `@capacitor/ios`) và 2 lệnh chính:
  - `npm run prepare:web`: Build `../frontend` và copy sang `mobile/www/`.
  - `npm run sync:ios`: Chạy `prepare:web` rồi đồng bộ code vào `mobile/ios/`.
- `capacitor.config.json`: Khai báo tên app (`ĂnVặtPro`), mã gói (`com.anvatpro.app`) và thư mục chứa web (`www`).
- `scripts/prepare-web.mjs`: Script Node.js đơn giản giúp build bản web từ `frontend/` mà **không sửa bất kỳ file nào** trong `frontend/`.
- `ios/`: Project Xcode chuẩn được Capacitor tạo ra để biên dịch thành file `.ipa`.

---

## 2. Cách xuất file `.ipa` trên Windows (không cần máy Mac)

Vì máy Windows không chạy được Xcode, dự án đã cấu hình sẵn **GitHub Actions** tại `.github/workflows/build-ios.yml`:

1. **Push code lên GitHub** (nhánh `main`).
2. Vào repo trên GitHub → chọn tab **Actions** → chọn workflow **Build iOS (.ipa)** (có thể bấm **Run workflow** bất kỳ lúc nào).
3. Chờ vài phút để máy ảo macOS miễn phí của GitHub build xong.
4. Cuộn xuống mục **Artifacts** và tải về file **`AnVatPro-unsigned-ipa`** (bên trong là `AnVatPro-unsigned.ipa`).

---

## 3. Cài file `.ipa` lên iPhone bằng chứng chỉ của bạn

File tải về là bản **chưa ký (unsigned)** để bạn chủ động ký bằng chứng chỉ iPhone của riêng mình:

- **Trên iPhone** (ESign / Feather / Scarlet...): Import `AnVatPro-unsigned.ipa` → chọn chứng chỉ + provisioning profile của bạn → **Ký & Cài đặt**.
- **Trên Windows** (Sideloadly / AltStore...): Chọn `AnVatPro-unsigned.ipa` → cắm cáp iPhone hoặc ký bằng tài khoản/chứng chỉ của bạn → **Start**.

---

## 4. Khi bạn sửa giao diện ở `frontend/`

Bạn chỉ cần sửa code trong `frontend/` như bình thường. Khi muốn cập nhật bản mobile:
- Ở máy local (để kiểm tra): chạy `npm --prefix mobile run sync:ios`.
- Hoặc push lên GitHub: GitHub Actions sẽ tự động build lại file `.ipa` mới nhất.
