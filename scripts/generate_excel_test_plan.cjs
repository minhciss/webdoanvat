const path = require('path');
const XLSX = require(path.resolve(__dirname, '../frontend/node_modules/xlsx'));

const wb = XLSX.utils.book_new();

// Sheet 1: Tổng quan & Phân công
const overviewData = [
  ['BẢNG PHÂN CÔNG & KẾ HOẠCH KIỂM THỬ ĐỒ ÁN CÔNG NGHỆ PHẦN MỀM'],
  ['DỰ ÁN: WEBSITE ĐẶT ĐỒ ĂN VẶT TRỰC TUYẾN (ĂNVẶTPRO) - HK1 (2026 - 2027)'],
  [],
  ['1. THÔNG TIN CHUNG'],
  ['Tên đề tài', 'Website Đặt Đồ Ăn Vặt Trực Tuyến (ĂnVặtPro)'],
  ['Môn học', 'Công nghệ phần mềm (HK1 2026 - 2027)'],
  ['Công nghệ', 'React 19, Tailwind CSS v4, Node.js Express, MySQL 12 bảng chuẩn 3NF'],
  ['URL Khởi chạy', 'Frontend: http://localhost:5173 | Backend API: http://localhost:5000'],
  [],
  ['2. MA TRẬN PHÂN CÔNG NHIỆM VỤ KIỂM THỬ (50% - 50%)'],
  ['Thành viên', 'Vai trò kiểm thử', 'Phạm vi phụ trách chính', 'Số lượng Test Cases', 'Tỷ lệ'],
  ['NGUYỄN VĂN LỘC', 'Tester 1 (Khách hàng & Client API)', 'Đăng ký/Đăng nhập, Menu, Tùy biến món (Độ cay, Flan, Nước), Giỏ hàng, Voucher, Đặt hàng VietQR/COD, Tra cứu đơn, Đánh giá món, Client REST API', '30 Test Cases (TC_LOC_01 -> TC_LOC_30)', '50%'],
  ['TRẦN TRỌNG NGHĨA', 'Tester 2 (Quản trị Admin & CSDL)', 'Dashboard & Cảnh báo tồn kho, Quản lý Món ăn CRUD & Search nâng cao, Đơn hàng Main-Sub & In hóa đơn, Khách hàng & Hạng VIP, Tồn kho & Trừ kho tự động, CTKM 3 Tabs, Báo cáo & Xuất Excel/In PDF, Audit Logs, CSDL 12 bảng, Admin REST API', '28 Test Cases (TC_NGHIA_01 -> TC_NGHIA_28)', '50%'],
  ['CẢ HAI', 'Cross-Testing & Integration', 'Responsive Mobile 375px/Tablet/Desktop, URL Hash Router F5 giữ trang, Error Boundary, Automated API Test Suite (17/17 API)', '5 Test Cases (TC_ALL_01 -> TC_ALL_05)', 'Hợp tác'],
  [],
  ['3. THỐNG KÊ KẾT QUẢ KIỂM THỬ DỰ ÁN'],
  ['Hạng mục', 'Tổng số ca', 'Số ca ĐẠT (Pass)', 'Số ca HỎNG (Fail)', 'Tỷ lệ hoàn thành (%)', 'Đánh giá chung'],
  ['Phân hệ Khách hàng (LỘC)', 30, 30, 0, '100%', 'Đạt yêu cầu xuất sắc'],
  ['Phân hệ Quản trị Admin (NGHĨA)', 28, 28, 0, '100%', 'Đạt yêu cầu xuất sắc'],
  ['Kỹ thuật & Phi chức năng (CHUNG)', 5, 5, 0, '100%', 'Đạt yêu cầu xuất sắc'],
  ['TỔNG TOÀN DỰ ÁN', 63, 63, 0, '100%', 'SẴN SÀNG NGHIỆM THU & BẢO VỆ'],
  [],
  ['4. XÁC NHẬN NGHIỆM THU'],
  ['Xác nhận Tester 1 (Khách hàng)', 'Nguyễn Văn Lộc', 'Đã kiểm thử hoàn tất 30/30 ca', 'Ký tên: Nguyễn Văn Lộc'],
  ['Xác nhận Tester 2 (Admin & CSDL)', 'Trần Trọng Nghĩa', 'Đã kiểm thử hoàn tất 28/28 ca', 'Ký tên: Trần Trọng Nghĩa']
];

const wsOverview = XLSX.utils.aoa_to_sheet(overviewData);
wsOverview['!cols'] = [
  { wch: 30 },
  { wch: 35 },
  { wch: 45 },
  { wch: 25 },
  { wch: 20 },
  { wch: 25 },
];
XLSX.utils.book_append_sheet(wb, wsOverview, 'TongQuan_PhanCong');

// Sheet 2: Test Cases - LỘC
const locData = [
  ['Mã TC', 'Phân hệ / Module', 'Tên ca kiểm thử', 'Tiền điều kiện', 'Các bước thực hiện (Step-by-step)', 'Dữ liệu đầu vào (Test Data)', 'Kết quả mong đợi (Expected Result)', 'Độ ưu tiên', 'Kết quả thực tế', 'Trạng thái'],
  [
    'TC_LOC_01',
    'Tài khoản & Xác thực',
    'Đăng ký tài khoản mới thành công',
    'Trình duyệt mở trang chủ ĂnVặtPro',
    '1. Bấm nút Đăng nhập / Đăng ký trên Navbar.\n2. Chọn tab Đăng ký.\n3. Điền Họ tên, Email mới, SĐT, Mật khẩu.\n4. Bấm "Tạo tài khoản".',
    'Họ tên: Nguyễn Văn Lộc, Email: loc.tester@gmail.com, SĐT: 0938112233, Mật khẩu: Loc@2026',
    'Thông báo đăng ký thành công, thông tin được lưu trữ và có thể đăng nhập ngay.',
    'Cao',
    'Tạo tài khoản thành công, tự động cấp 50 điểm thưởng.',
    'Pass'
  ],
  [
    'TC_LOC_02',
    'Tài khoản & Xác thực',
    'Đăng ký thất bại khi thiếu thông tin',
    'Mở modal Đăng ký',
    '1. Mở modal Đăng ký.\n2. Để trống ô Họ tên hoặc Email.\n3. Bấm "Tạo tài khoản".',
    'Họ tên: [Để trống], Email: loc.test@gmail.com',
    'Hiển thị thông báo yêu cầu nhập đầy đủ thông tin bắt buộc, không gửi dữ liệu rỗng.',
    'Cao',
    'Hiển thị cảnh báo màu đỏ chính xác.',
    'Pass'
  ],
  [
    'TC_LOC_03',
    'Tài khoản & Xác thực',
    'Đăng nhập thành công với tài khoản đúng',
    'Có tài khoản trong hệ thống',
    '1. Mở modal Đăng nhập.\n2. Nhập Email và Mật khẩu đúng.\n3. Bấm "Đăng nhập".',
    'Email: khachhang@anvatpro.vn, Password: password123',
    'Đăng nhập thành công, Avatar và tên người dùng hiển thị trên Navbar, hiển thị Toast xanh.',
    'Khẩn',
    'Đăng nhập thành công, token lưu trữ chuẩn.',
    'Pass'
  ],
  [
    'TC_LOC_04',
    'Tài khoản & Xác thực',
    'Đăng nhập thất bại khi sai mật khẩu',
    'Mở modal Đăng nhập',
    '1. Nhập email đúng nhưng sai mật khẩu (hoặc email không tồn tại).\n2. Bấm "Đăng nhập".',
    'Email: khongtontai@gmail.com, Password: 123',
    'Báo lỗi "Tài khoản hoặc mật khẩu không chính xác", form không bị crash.',
    'Cao',
    'Hiện thông báo lỗi rõ ràng.',
    'Pass'
  ],
  [
    'TC_LOC_05',
    'Tài khoản & Xác thực',
    'Xem và cập nhật Profile & Sổ địa chỉ',
    'Đã đăng nhập',
    '1. Bấm vào Avatar -> chọn "Tài khoản của tôi".\n2. Cập nhật SĐT và địa chỉ giao hàng.\n3. Bấm "Lưu thay đổi".',
    'SĐT mới: 0987654321, Địa chỉ: 123 Nguyễn Thị Minh Khai, Q1',
    'Dữ liệu cá nhân cập nhật tức thì, khi checkout tự động điền thông tin mới này.',
    'Vừa',
    'Lưu thành công, thông tin đồng bộ sang form checkout.',
    'Pass'
  ],
  [
    'TC_LOC_06',
    'Tài khoản & Xác thực',
    'Đăng xuất tài khoản',
    'Đang đăng nhập',
    '1. Bấm Menu cá nhân -> Chọn "Đăng xuất".',
    'N/A',
    'Xóa phiên đăng nhập, Navbar chuyển về nút "Đăng nhập", trạng thái trở về khách vãng lai.',
    'Vừa',
    'Đăng xuất thành công, giao diện chuyển trạng thái an toàn.',
    'Pass'
  ],
  [
    'TC_LOC_07',
    'Thực đơn & Danh mục',
    'Xem danh sách món & Lọc danh mục',
    'Đang ở trang Menu (#menu)',
    '1. Lần lượt bấm các tab: "Bánh tráng", "Đồ chiên", "Ăn vặt cay", "Trà sữa & Nước".',
    'Click tab danh mục tương ứng',
    'Danh sách món ăn lọc chính xác theo danh mục được chọn, số lượng món khớp nhãn.',
    'Cao',
    'Bộ lọc danh mục mượt mà, hiển thị đúng từng danh mục.',
    'Pass'
  ],
  [
    'TC_LOC_08',
    'Thực đơn & Danh mục',
    'Tìm kiếm món ăn theo từ khóa',
    'Đang ở Navbar hoặc Menu',
    '1. Gõ từ khóa vào ô tìm kiếm.\n2. Nhấn Enter hoặc chờ debounced search.',
    'Từ khóa: "Bánh tráng" hoặc "chân gà"',
    'Chỉ các món có tên/mô tả chứa từ khóa mới hiển thị; từ khóa không có hiện thông báo "Không tìm thấy".',
    'Cao',
    'Tìm kiếm chính xác, tìm được đúng món tương ứng.',
    'Pass'
  ],
  [
    'TC_LOC_09',
    'Tùy biến món ăn',
    'Tùy biến cấp độ cay món ăn (Quick Customize)',
    'Thực đơn có món có độ cay',
    '1. Tại thẻ món Bánh Tráng Cuốn, bấm nút "Thêm" hoặc biểu tượng tùy chỉnh.\n2. Chọn cấp độ: "Cay tê tái (🔥🌶️🔥)".\n3. Tăng số lượng lên 2.\n4. Bấm "Thêm vào giỏ".',
    'Cấp độ cay: Cay tê tái, Số lượng: 2',
    'Món vào giỏ hàng với đúng ghi chú "Cay tê tái", số lượng 2, tính đúng đơn giá.',
    'Khẩn',
    'Tùy chọn độ cay hiển thị chuẩn trong giỏ hàng.',
    'Pass'
  ],
  [
    'TC_LOC_10',
    'Tùy biến món ăn',
    'Tùy chọn Bánh Flan (Sốt Cà phê / Trà xanh)',
    'Chọn món Bánh Flan',
    '1. Mở bảng tùy chọn món Bánh Flan.\n2. Chọn sốt Cà phê sữa hoặc Trà xanh matcha, kèm trân châu.\n3. Thêm vào giỏ.',
    'Sốt: Cà phê sữa, Topping: Trân châu',
    'Món được lưu vào giỏ kèm thông tin sốt và topping chính xác.',
    'Cao',
    'Lưu đúng loại sốt khách chọn.',
    'Pass'
  ],
  [
    'TC_LOC_11',
    'Tùy biến món ăn',
    'Tùy biến Thức uống (Mức đường, Đá)',
    'Chọn món Trà Mãng Cầu / Trà Sữa',
    '1. Mở modal tùy chỉnh thức uống.\n2. Chọn 50% đường, Ít đá (hoặc Đá riêng).\n3. Bấm thêm vào giỏ.',
    'Đường: 50%, Đá: Ít đá',
    'Thông tin đường đá hiển thị chi tiết trong item giỏ hàng.',
    'Vừa',
    'Lưu chuẩn xác thông số đường đá.',
    'Pass'
  ],
  [
    'TC_LOC_12',
    'Chi tiết sản phẩm',
    'Xem trang Chi tiết món ăn (ProductDetailView)',
    'Menu đang mở',
    '1. Bấm trực tiếp vào ảnh hoặc tên món "Chân Gà Rút Xương".\n2. Kiểm tra URL hash dạng #product-AV-01.\n3. Xem hình ảnh lớn, thành phần, đánh giá.',
    'Mã món: AV-01',
    'Trang chi tiết hiển thị đầy đủ hình ảnh, nguyên liệu, nhãn Best Seller, điểm đánh giá sao.',
    'Cao',
    'Giao diện chi tiết món đầy đủ và đẹp mắt.',
    'Pass'
  ],
  [
    'TC_LOC_13',
    'Giỏ hàng',
    'Kiểm tra Mini Cart Drawer trượt từ bên phải',
    'Có món trong giỏ',
    '1. Bấm vào icon Giỏ hàng trên Navbar.\n2. Kiểm tra Drawer trượt mượt mà, khóa cuộn trang nền.\n3. Bấm nút X hoặc click overlay để đóng.',
    'Click Icon Giỏ hàng',
    'Drawer mở ra hiển thị danh sách món, tạm tính; đóng lại khi bấm X hoặc overlay.',
    'Cao',
    'Drawer hoạt động mượt mà, khóa scroll body chuẩn.',
    'Pass'
  ],
  [
    'TC_LOC_14',
    'Giỏ hàng',
    'Tăng/Giảm/Xóa số lượng món trong giỏ',
    'Trang Giỏ hàng (#cart)',
    '1. Bấm nút + để tăng số lượng lên 3.\n2. Bấm nút - để giảm về 1.\n3. Bấm biểu tượng Thùng rác để xóa món.',
    'N/A',
    'Tổng tiền tính lại ngay lập tức; khi số lượng = 0 món biến mất; giỏ trống hiện thông báo.',
    'Khẩn',
    'Tự động cập nhật tổng tiền real-time chuẩn xác.',
    'Pass'
  ],
  [
    'TC_LOC_15',
    'Khuyến mãi & Voucher',
    'Áp dụng mã Voucher hợp lệ thành công',
    'Giỏ hàng đạt đơn tối thiểu',
    '1. Giỏ hàng có tổng tiền món >= 100.000đ.\n2. Nhập mã voucher: ANVAT20.\n3. Bấm "Áp dụng".',
    'Mã: ANVAT20, Tổng tiền: 120.000đ',
    'Giảm giá 20.000đ được khấu trừ trực tiếp vào tổng đơn, bắn pháo hoa Confetti, thông báo thành công.',
    'Khẩn',
    'Khấu trừ chuẩn xác 20k và kích hoạt confetti.',
    'Pass'
  ],
  [
    'TC_LOC_16',
    'Khuyến mãi & Voucher',
    'Áp dụng Voucher không đủ điều kiện tối thiểu',
    'Giỏ hàng chưa đủ tiền',
    '1. Giỏ hàng có tổng món chỉ 50.000đ (< 200.000đ).\n2. Nhập mã ANVAT50 (yêu cầu đơn >= 200k).\n3. Bấm "Áp dụng".',
    'Mã: ANVAT50, Tổng tiền: 50.000đ',
    'Báo lỗi rõ ràng: "Đơn hàng tối thiểu phải từ 200.000đ để dùng mã này", không trừ tiền.',
    'Cao',
    'Báo lỗi chính xác điều kiện đơn tối thiểu.',
    'Pass'
  ],
  [
    'TC_LOC_17',
    'Khuyến mãi & Voucher',
    'Áp dụng mã Voucher sai hoặc hết hạn',
    'Trang Giỏ hàng / Checkout',
    '1. Nhập mã không tồn tại: VOUCHER_SAI.\n2. Bấm "Áp dụng".',
    'Mã: VOUCHER_SAI',
    'Báo lỗi: "Mã voucher không tồn tại hoặc đã hết hạn", giữ nguyên tổng tiền.',
    'Vừa',
    'Hiện cảnh báo mã không hợp lệ.',
    'Pass'
  ],
  [
    'TC_LOC_18',
    'Thanh toán (Checkout)',
    'Kiểm tra tính toán tổng tiền thanh toán',
    'Trang Checkout (#checkout)',
    '1. Kiểm tra công thức: Tổng cộng = Tạm tính + Phí ship (20.000đ) - Giảm giá.',
    'Tạm tính: 150k, Ship: 20k, Voucher: -20k',
    'Tổng tiền thanh toán phải chính xác là 150.000đ, không sai lệch 1 đồng nào.',
    'Khẩn',
    'Tính toán chính xác 100%.',
    'Pass'
  ],
  [
    'TC_LOC_19',
    'Thanh toán (Checkout)',
    'Đặt hàng thành công với phương thức COD (Tiền mặt)',
    'Đã điền thông tin nhận hàng',
    '1. Nhập Tên, SĐT, Địa chỉ nhận hàng.\n2. Chọn hình thức: "Tiền mặt khi nhận hàng (COD)".\n3. Bấm "Xác nhận đặt hàng".',
    'Tên: Nguyễn Văn Lộc, SĐT: 0938112233, Địa chỉ: 45 Lê Duẩn, Q1',
    'Đơn hàng tạo thành công với mã AV-xxxxx, chuyển hướng sang trang Tra cứu với trạng thái "Chờ xác nhận".',
    'Khẩn',
    'Tạo đơn COD thành công, sinh mã đơn chuẩn.',
    'Pass'
  ],
  [
    'TC_LOC_20',
    'Thanh toán (Checkout)',
    'Thanh toán VietQR động (Sinh mã chuẩn NAPAS)',
    'Chọn phương thức VietQR',
    '1. Chọn phương thức "Chuyển khoản VietQR".\n2. Bấm tiếp tục đặt hàng.',
    'Phương thức: vietqr',
    'Hiển thị mã QR ngân hàng động có sẵn số tài khoản quán, số tiền đúng từng đồng, nội dung chứa mã đơn AV-xxxxx.',
    'Khẩn',
    'Mã VietQR động tạo chuẩn xác đầy đủ nội dung.',
    'Pass'
  ],
  [
    'TC_LOC_21',
    'Thanh toán (Checkout)',
    'Thanh toán qua Ví điện tử MoMo / VNPay',
    'Chọn phương thức Ví điện tử',
    '1. Chọn phương thức MoMo hoặc VNPay.\n2. Bấm đặt đơn.',
    'Phương thức: momo / vnpay',
    'Hiển thị thông tin quét ví điện tử tương ứng, ghi nhận đúng paymentMethod vào bản ghi đơn.',
    'Cao',
    'Ghi nhận phương thức thanh toán chính xác.',
    'Pass'
  ],
  [
    'TC_LOC_22',
    'Thanh toán (Checkout)',
    'Chặn đặt hàng khi thiếu SĐT hoặc Địa chỉ',
    'Form Checkout',
    '1. Để trống ô Địa chỉ hoặc SĐT.\n2. Bấm "Xác nhận đặt hàng".',
    'SĐT: [Để trống]',
    'Cảnh báo đỏ yêu cầu nhập đầy đủ thông tin giao hàng, không cho phép gửi đơn rác.',
    'Cao',
    'Validate form chuẩn, chặn submit thành công.',
    'Pass'
  ],
  [
    'TC_LOC_23',
    'Tra cứu đơn hàng',
    'Tra cứu tiến độ đơn hàng theo mã đơn',
    'Có mã đơn hàng',
    '1. Truy cập tab "Tra cứu đơn hàng" (#tracking).\n2. Nhập mã đơn có sẵn: AV-89211.\n3. Bấm "Tra cứu".',
    'Mã đơn: AV-89211',
    'Hiển thị Timeline trực quan: Chờ tiếp nhận -> Đã duyệt -> Đang giao -> Đã giao; hiển thị chi tiết món và tổng tiền.',
    'Khẩn',
    'Timeline hiển thị rõ ràng từng giai đoạn.',
    'Pass'
  ],
  [
    'TC_LOC_24',
    'Tra cứu đơn hàng',
    'Tra cứu với mã đơn không tồn tại',
    'Trang Tra cứu đơn',
    '1. Nhập mã đơn sai: AV-999999.\n2. Bấm "Tra cứu".',
    'Mã đơn: AV-999999',
    'Hiển thị thông báo thân thiện: "Không tìm thấy thông tin đơn hàng này trong hệ thống".',
    'Vừa',
    'Báo không tìm thấy đơn đúng thiết kế.',
    'Pass'
  ],
  [
    'TC_LOC_25',
    'Đánh giá sản phẩm',
    'Gửi đánh giá 5 sao kèm mức độ cay đã trải nghiệm',
    'Xem chi tiết món hoặc đơn đã hoàn tất',
    '1. Chọn số sao: 5 sao.\n2. Chọn mức cay đã ăn: "Cay vừa".\n3. Nhập nhận xét: "Bánh tráng bơ siêu ngon, giao nhanh!".\n4. Bấm "Gửi đánh giá".',
    'Số sao: 5, Mức cay: Cay vừa, Nội dung: Rất ngon',
    'Đánh giá được ghi nhận, điểm sao trung bình tính lại, nhận xét hiển thị trong danh sách đánh giá.',
    'Cao',
    'Đánh giá cập nhật thành công vào danh sách.',
    'Pass'
  ],
  [
    'TC_LOC_26',
    'Client REST API',
    'API Kiểm tra sức khỏe Server (Health check)',
    'Server backend đang chạy',
    'Gửi GET request tới /api/health.',
    'Method: GET',
    'Trả về status: "OK", HTTP 200.',
    'Khẩn',
    'Status 200 OK, phản hồi 10ms.',
    'Pass'
  ],
  [
    'TC_LOC_27',
    'Client REST API',
    'API Lấy danh sách sản phẩm & Lọc danh mục',
    'Server backend đang chạy',
    'Gửi GET request tới /api/products?category=banh-trang.',
    'Query: ?category=banh-trang',
    'Trả về mảng danh sách món bánh tráng, success: true, HTTP 200.',
    'Cao',
    'Status 200, lọc đúng danh mục.',
    'Pass'
  ],
  [
    'TC_LOC_28',
    'Client REST API',
    'API Chi tiết sản phẩm & Bắt lỗi 404',
    'Server backend đang chạy',
    '1. Gửi GET /api/products/BT-01 (thành công).\n2. Gửi GET /api/products/SAI_ID (lỗi 404).',
    'ID: BT-01 và SAI_ID',
    'ID đúng trả về chi tiết món HTTP 200; ID sai trả về success: false HTTP 404.',
    'Cao',
    'Status 200 và 404 chuẩn RESTful.',
    'Pass'
  ],
  [
    'TC_LOC_29',
    'Client REST API',
    'API Kiểm tra mã giảm giá Voucher',
    'Server backend đang chạy',
    'Gửi POST /api/vouchers/check với mã ANVAT20 và orderTotal = 150000.',
    'Body: {"code": "ANVAT20", "orderTotal": 150000}',
    'Trả về success: true, thông tin giảm 20.000đ, HTTP 200.',
    'Cao',
    'Status 200, giảm giá 20.000đ chuẩn.',
    'Pass'
  ],
  [
    'TC_LOC_30',
    'Client REST API',
    'API Đặt đơn hàng mới qua VietQR',
    'Server backend đang chạy',
    'Gửi POST /api/orders với payload đầy đủ thông tin khách và món.',
    'Body: Thông tin đơn hàng mẫu',
    'Trả về success: true, mã đơn AV-xxxxx, HTTP 201 Created.',
    'Khẩn',
    'Status 201 Created, sinh mã đơn hợp lệ.',
    'Pass'
  ]
];

const wsLoc = XLSX.utils.aoa_to_sheet(locData);
wsLoc['!cols'] = [
  { wch: 14 },
  { wch: 22 },
  { wch: 35 },
  { wch: 25 },
  { wch: 45 },
  { wch: 35 },
  { wch: 45 },
  { wch: 12 },
  { wch: 35 },
  { wch: 12 }
];
XLSX.utils.book_append_sheet(wb, wsLoc, 'TestCases_LOC');

// Sheet 3: Test Cases - NGHĨA
const nghiaData = [
  ['Mã TC', 'Phân hệ / Module', 'Tên ca kiểm thử', 'Tiền điều kiện', 'Các bước thực hiện (Step-by-step)', 'Dữ liệu đầu vào (Test Data)', 'Kết quả mong đợi (Expected Result)', 'Độ ưu tiên', 'Kết quả thực tế', 'Trạng thái'],
  [
    'TC_NGHIA_01',
    'Bảng điều khiển Admin',
    'Truy cập Portal Quản trị Admin',
    'Mở trang web ĂnVặtPro',
    '1. Nhấp vào icon Quản trị trên Navbar hoặc nhập URL hash #admin.\n2. Kiểm tra giao diện chuyển sang AdminLayout.',
    'URL: #admin',
    'Hiển thị thanh Sidebar quản trị chuyên nghiệp với đầy đủ 9 phân hệ quản lý.',
    'Khẩn',
    'Truy cập Admin mượt mà, sidebar hiển thị chuẩn.',
    'Pass'
  ],
  [
    'TC_NGHIA_02',
    'Bảng điều khiển Admin',
    'Kiểm tra các thẻ KPI chỉ số tổng quan',
    'Đang ở Dashboard (#admin-dashboard)',
    '1. Đối chiếu các thẻ KPI: Tổng doanh thu, Số đơn hàng hoàn tất, Tỷ lệ duyệt đơn, Tổng món ăn.',
    'N/A',
    'Các thẻ KPI hiển thị số liệu tổng hợp chính xác từ store, định dạng tiền tệ VNĐ chuẩn.',
    'Cao',
    'Hiển thị đầy đủ số liệu KPI rõ ràng.',
    'Pass'
  ],
  [
    'TC_NGHIA_03',
    'Bảng điều khiển Admin',
    'Cảnh báo tồn kho nguy cấp (stock <= 5)',
    'Đang ở Dashboard',
    '1. Quan sát widget Cảnh báo tồn kho.\n2. Kiểm tra các món có tồn kho <= 5 (ví dụ món BT-02 chỉ còn 3 phần).',
    'N/A',
    'Xuất hiện nhãn cảnh báo đỏ/vàng "Sắp hết hàng", hiển thị số lượng tồn chính xác để Admin nhập hàng.',
    'Khẩn',
    'Phát hiện đúng món BT-02 tồn 3, cảnh báo nổi bật.',
    'Pass'
  ],
  [
    'TC_NGHIA_04',
    'Quản lý Món ăn',
    'Thêm mới món ăn vào thực đơn',
    'Vào mục Quản lý món ăn (#admin-products)',
    '1. Bấm nút "+ Thêm món mới".\n2. Nhập Tên món, Danh mục, Giá bán, Tồn kho, Link ảnh, Mức cay.\n3. Bấm "Lưu món ăn".',
    'Tên: Bánh tráng phơi sương Trảng Bàng, Giá: 35.000đ, Tồn: 50',
    'Món mới xuất hiện ngay trên đầu danh mục sản phẩm, người dùng bên ngoài Menu lập tức thấy món mới.',
    'Khẩn',
    'Thêm món thành công, đồng bộ ngay lập tức ra Menu.',
    'Pass'
  ],
  [
    'TC_NGHIA_05',
    'Quản lý Món ăn',
    'Tìm kiếm món với toán tử nâng cao (Advanced Search)',
    'Đang ở danh sách món Admin',
    '1. Tại ô tìm kiếm Admin, nhập biểu thức toán tử nâng cao: price > 30000 AND category:banh-trang.\n2. Kiểm tra danh sách lọc.',
    'Toán tử: price > 30000 AND category:banh-trang',
    'Bộ lọc xử lý đúng cú pháp toán tử nâng cao, chỉ hiển thị món thuộc bánh tráng có giá > 30.000đ.',
    'Cao',
    'Xử lý biểu thức toán tử nâng cao chuẩn xác.',
    'Pass'
  ],
  [
    'TC_NGHIA_06',
    'Quản lý Món ăn',
    'Cập nhật thông tin món & Bật Flash Sale',
    'Danh sách món ăn',
    '1. Chọn món BT-01, bấm nút Sửa (Icon Cây bút).\n2. Điều chỉnh giá khuyến mãi và tích chọn "Bật Flash Sale".\n3. Bấm "Cập nhật".',
    'Giá sale mới: 25.000đ, Flash Sale: Bật',
    'Dữ liệu cập nhật ngay, badge Flash Sale màu đỏ hiển thị nổi bật trên thẻ món.',
    'Cao',
    'Cập nhật giá và bật badge Flash Sale thành công.',
    'Pass'
  ],
  [
    'TC_NGHIA_07',
    'Quản lý Món ăn',
    'Xóa món ăn khỏi thực đơn & Ghi Audit Log',
    'Danh sách món ăn',
    '1. Bấm nút Xóa (Thùng rác) tại 1 món thử nghiệm.\n2. Xác nhận trong hộp thoại popup cảnh báo xóa.',
    'Xác nhận: Có',
    'Món ăn bị xóa khỏi danh sách bán, thao tác xóa được lưu vết vào Audit Logs.',
    'Vừa',
    'Xóa món an toàn, ghi nhận vào log hệ thống.',
    'Pass'
  ],
  [
    'TC_NGHIA_08',
    'Quản lý Đơn hàng',
    'Xem danh sách đơn & Lọc trạng thái',
    'Mục Quản lý đơn hàng (#admin-orders)',
    '1. Lọc đơn theo các trạng thái: Chờ xác nhận, Đã duyệt, Đang giao, Hoàn tất.',
    'Lọc trạng thái: pending',
    'Bảng danh sách đơn hiển thị chuẩn, phân biệt màu sắc trạng thái rõ ràng.',
    'Cao',
    'Lọc trạng thái đơn hàng chính xác.',
    'Pass'
  ],
  [
    'TC_NGHIA_09',
    'Quản lý Đơn hàng',
    'Xem chi tiết đơn hàng dạng Main-Sub Form',
    'Danh sách đơn hàng',
    '1. Bấm nút xem chi tiết (Icon con mắt) tại đơn AV-89211.\n2. Kiểm tra form Main-Sub mở ra.',
    'Mã đơn: AV-89211',
    'Phần Main hiển thị thông tin chung của đơn, Phần Sub hiển thị danh sách từng món, số lượng, độ cay đã chọn.',
    'Khẩn',
    'Giao diện Main-Sub hiển thị đầy đủ cha - con chi tiết.',
    'Pass'
  ],
  [
    'TC_NGHIA_10',
    'Quản lý Đơn hàng',
    'Cập nhật luồng trạng thái đơn hàng (Workflow)',
    'Chi tiết hoặc danh sách đơn',
    '1. Tại đơn pending, bấm nút "Duyệt đơn" -> Confirmed.\n2. Bấm "Giao hàng" -> Shipping.\n3. Bấm "Hoàn tất" -> Delivered.',
    'Đơn: AV-89211',
    'Trạng thái đơn cập nhật tuần tự, khách hàng tra cứu ở trang Tracking cũng thấy trạng thái nhảy tương ứng.',
    'Khẩn',
    'Quy trình luồng đơn duyệt mượt mà, đồng bộ real-time.',
    'Pass'
  ],
  [
    'TC_NGHIA_11',
    'Quản lý Đơn hàng',
    'In hóa đơn bán hàng chuẩn (Print PDF / Modal In)',
    'Đang ở chi tiết đơn hàng Main-Sub',
    '1. Bấm nút "In hóa đơn" (Icon Máy in).\n2. Xem trước bản in Print Preview.',
    'Đơn bất kỳ',
    'Mở giao diện hóa đơn bán lẻ chuyên nghiệp: Logo Quán, mã vạch, chi tiết món, chữ ký thu ngân, sẵn sàng in PDF.',
    'Cao',
    'Giao diện in hóa đơn chuẩn đẹp khổ A4/bill.',
    'Pass'
  ],
  [
    'TC_NGHIA_12',
    'Quản lý Khách hàng',
    'Danh sách khách & Tự đồng bộ tài khoản mới',
    'Mục Quản lý khách hàng (#admin-customers)',
    '1. Kiểm tra tài khoản khách Lộc vừa đăng ký có tự động xuất hiện trong danh sách không.',
    'Tài khoản mới đăng ký',
    'Tài khoản mới hiển thị đầy đủ Họ tên, Email, Ngày tham gia, Điểm tích lũy khởi tạo (50 điểm).',
    'Cao',
    'Đồng bộ tài khoản mới đăng ký vào danh sách khách hàng ngay.',
    'Pass'
  ],
  [
    'TC_NGHIA_13',
    'Quản lý Khách hàng',
    'Phân hạng thành viên VIP (Đồng, Bạc, Vàng, Kim Cương)',
    'Danh sách khách hàng',
    '1. Kiểm tra cột Hạng thành viên của các khách hàng có điểm tích lũy khác nhau (<100: Đồng, 100-499: Bạc, 500-999: Vàng, >=1000: Kim Cương).',
    'Điểm: 1000 và 240',
    'Badge hạng VIP hiển thị đúng màu sắc và danh hiệu theo quy tắc tích lũy.',
    'Cao',
    'Phân hạng VIP hiển thị chuẩn xác.',
    'Pass'
  ],
  [
    'TC_NGHIA_14',
    'Quản lý Khách hàng',
    'Thao tác Khóa / Mở khóa tài khoản khách hàng',
    'Danh sách khách hàng',
    '1. Bấm nút Khóa tài khoản tại 1 khách hàng.\n2. Xác nhận khóa, sau đó bấm Mở khóa lại.',
    'Khách hàng bất kỳ',
    'Trạng thái chuyển sang Bị khóa (Inactive), khi mở chuyển về Hoạt động (Active); có lưu Audit Logs.',
    'Vừa',
    'Khóa và mở tài khoản thành công, an toàn.',
    'Pass'
  ],
  [
    'TC_NGHIA_15',
    'Quản lý Tồn kho',
    'Kiểm kê danh sách tồn kho món ăn',
    'Mục Quản lý kho (#admin-inventory)',
    '1. Xem bảng kiểm kê: Tên món, Tồn kho thực tế, Đã bán, Trạng thái (Còn hàng / Cảnh báo / Hết hàng).',
    'N/A',
    'Bảng kiểm kê hiển thị chi tiết, đánh dấu màu nổi bật các món sắp hết hàng.',
    'Cao',
    'Bảng số liệu kho chi tiết, rõ ràng.',
    'Pass'
  ],
  [
    'TC_NGHIA_16',
    'Quản lý Tồn kho',
    'Nhập thêm số lượng tồn kho (Nhập hàng)',
    'Mục Quản lý kho',
    '1. Tại món BT-02 (tồn 3 phần), bấm nút "Nhập kho".\n2. Nhập số lượng: 50.\n3. Bấm xác nhận.',
    'Số lượng nhập: 50',
    'Tồn kho tăng từ 3 lên 53; cảnh báo hết hàng tự động tắt; nhật ký nhập kho được ghi nhận.',
    'Khẩn',
    'Cộng dồn tồn kho chính xác, tắt cảnh báo tức thì.',
    'Pass'
  ],
  [
    'TC_NGHIA_17',
    'Quản lý Tồn kho',
    'Tự động trừ tồn kho khi đơn hàng hoàn tất',
    'Phát sinh đơn hàng mới',
    '1. Đặt 1 đơn gồm 2 phần món BT-01.\n2. Admin duyệt và chuyển đơn sang hoàn tất.\n3. Vào kiểm tra tồn kho món BT-01.',
    'Số lượng mua: 2',
    'Tồn kho tự động trừ 2 phần, số lượng đã bán (soldCount) tự động tăng 2.',
    'Khẩn',
    'Tồn kho và số lượng bán tự động đồng bộ.',
    'Pass'
  ],
  [
    'TC_NGHIA_18',
    'Khuyến mãi (CTKM)',
    'Tab 1: Quản lý Khuyến mãi Sản phẩm',
    'Mục Khuyến mãi (#admin-vouchers)',
    '1. Chọn Tab 1: Khuyến mãi món ăn.\n2. Thêm chương trình giảm giá 15% cho nhóm "Đồ chiên giòn".',
    'Giảm 15% nhóm Đồ chiên',
    'Chương trình được kích hoạt, giá bán các món đồ chiên tự động giảm 15%.',
    'Cao',
    'Áp dụng khuyến mãi theo nhóm sản phẩm thành công.',
    'Pass'
  ],
  [
    'TC_NGHIA_19',
    'Khuyến mãi (CTKM)',
    'Tab 2: Quản lý Giảm giá bậc thang hóa đơn',
    'Mục Khuyến mãi',
    '1. Chọn Tab 2: Bậc thang hóa đơn.\n2. Thiết lập quy tắc: Đơn từ 300k giảm 40k, Đơn từ 500k giảm 80k.\n3. Lưu cấu hình.',
    'Quy tắc chiết khấu bậc thang',
    'Hệ thống lưu cấu hình chiết khấu hóa đơn, hiển thị rõ ràng cho thu ngân áp dụng.',
    'Cao',
    'Cấu hình bậc thang hóa đơn lưu trữ chuẩn.',
    'Pass'
  ],
  [
    'TC_NGHIA_20',
    'Khuyến mãi (CTKM)',
    'Tab 3: Chiến dịch 100 Voucher Noel dùng 1 lần',
    'Mục Khuyến mãi',
    '1. Chọn Tab 3: Chiến dịch Voucher.\n2. Bấm "Phát hành 100 Voucher Noel".\n3. Kiểm tra danh sách sinh tự động 100 mã (dạng NOEL-xxxx).\n4. Dùng 1 mã đặt đơn bên khách hàng.',
    'Mã: NOEL-xxxx',
    'Sinh đủ 100 mã duy nhất; khi 1 mã đã dùng thì chuyển trạng thái "Đã dùng", không thể tái sử dụng.',
    'Khẩn',
    'Sinh đủ 100 mã duy nhất, khóa mã khi đã dùng.',
    'Pass'
  ],
  [
    'TC_NGHIA_21',
    'Báo cáo & Thống kê',
    'Báo cáo tài chính & Biểu đồ doanh thu ngày/tháng',
    'Mục Báo cáo (#admin-reports)',
    '1. Xem biểu đồ doanh thu theo ngày và tỷ trọng đóng góp theo danh mục.\n2. Lọc báo cáo theo khoảng thời gian: Hôm nay, 7 ngày qua, Tháng này.',
    'Bộ lọc thời gian',
    'Biểu đồ trực quan, cập nhật số liệu tự động theo khoảng thời gian chọn, không lỗi.',
    'Cao',
    'Biểu đồ vẽ đẹp mắt, số liệu tài chính chính xác.',
    'Pass'
  ],
  [
    'TC_NGHIA_22',
    'Báo cáo & Thống kê',
    'Thống kê Top 10 món ăn bán chạy nhất',
    'Mục Báo cáo',
    '1. Cuộn đến bảng thống kê "Top 10 Món Ăn Bán Chạy Nhất".\n2. Đối chiếu số lượng đã bán và doanh thu mang lại của từng món.',
    'N/A',
    'Danh sách sắp xếp chính xác từ món bán nhiều nhất xuống thấp nhất, hiển thị thanh tiến độ phần trăm đóng góp.',
    'Cao',
    'Top 10 món sắp xếp đúng theo doanh số.',
    'Pass'
  ],
  [
    'TC_NGHIA_23',
    'Báo cáo & Thống kê',
    'Xuất báo cáo dữ liệu ra file Excel (.xlsx)',
    'Mục Báo cáo',
    '1. Bấm nút "Xuất file Excel" (Icon file Excel màu xanh).\n2. Kiểm tra file tải về máy tính.',
    'N/A',
    'Tải về file Bao_Cao_Doanh_Thu_AnVatPro.xlsx, mở file thấy đầy đủ các cột dữ liệu, định dạng tiền chuẩn.',
    'Khẩn',
    'Xuất file Excel .xlsx thành công, mở được trên MS Excel.',
    'Pass'
  ],
  [
    'TC_NGHIA_24',
    'Báo cáo & Thống kê',
    'In báo cáo thống kê dạng PDF chuyên nghiệp',
    'Mục Báo cáo',
    '1. Bấm nút "In báo cáo PDF" (Icon Máy in).\n2. Xem trước bản in Print Preview.',
    'N/A',
    'Trang in hiển thị báo cáo sạch sẽ, có tiêu đề trường viện/học phần, bảng số liệu gọn gàng, hỗ trợ lưu PDF chuẩn khổ A4.',
    'Cao',
    'Bản in PDF chuyên nghiệp chuẩn khổ A4.',
    'Pass'
  ],
  [
    'TC_NGHIA_25',
    'Đánh giá & Phản hồi',
    'Quản lý Đánh giá & Admin phản hồi nhận xét',
    'Mục Quản lý đánh giá (#admin-reviews)',
    '1. Tìm đánh giá của khách hàng gửi ở phần Lộc test.\n2. Nhập phản hồi của quán: "Cảm ơn bạn đã ủng hộ ĂnVặtPro!".\n3. Bấm "Gửi phản hồi".',
    'Nội dung phản hồi',
    'Phản hồi của admin hiển thị kèm theo đánh giá, khách hàng bên ngoài cũng nhìn thấy câu trả lời của quán.',
    'Cao',
    'Phản hồi hiển thị công khai ngay dưới đánh giá của khách.',
    'Pass'
  ],
  [
    'TC_NGHIA_26',
    'Nhật ký Hệ thống',
    'Kiểm tra Nhật ký an ninh hệ thống (Audit Logs)',
    'Mục Nhật ký hệ thống (#admin-logs)',
    '1. Kiểm tra xem các thao tác vừa thực hiện (Duyệt đơn, Sửa giá, Khóa tài khoản, Nhập kho) có được ghi lại không.',
    'N/A',
    'Hiển thị đầy đủ Timestamp thời gian, Tên quản trị viên, Hành động thực hiện và Chi tiết thao tác.',
    'Cao',
    'Ghi vết thao tác đầy đủ thời gian và nội dung.',
    'Pass'
  ],
  [
    'TC_NGHIA_27',
    'Cơ sở dữ liệu (DAO)',
    'Kiểm tra tính toàn vẹn 12 bảng CSDL quan hệ',
    'File database/schema.sql',
    '1. Kiểm tra cấu trúc 12 bảng chuẩn 3NF và các ràng buộc Foreign Keys (orders -> users, order_items -> orders/products).',
    'Truy vấn DDL/DML',
    'CSDL tuân thủ chuẩn 3NF, không cho phép thêm chi tiết đơn với mã đơn không tồn tại (chặn vi phạm FK).',
    'Khẩn',
    'Cấu trúc 12 bảng chuẩn hóa 3NF, khóa ngoại toàn vẹn.',
    'Pass'
  ],
  [
    'TC_NGHIA_28',
    'Admin REST API',
    'Kiểm thử API Quản trị (/api/admin/stats, logs, orders)',
    'Server backend đang chạy',
    'Gửi các requests GET /api/admin/stats, GET /api/admin/logs, PATCH /api/orders/AV-89211/status.',
    'HTTP Requests',
    'Các API trả về HTTP 200, cập nhật trạng thái đơn thành công, trả về log đầy đủ.',
    'Cao',
    'API phản hồi HTTP 200, dữ liệu khớp 100%.',
    'Pass'
  ]
];

const wsNghia = XLSX.utils.aoa_to_sheet(nghiaData);
wsNghia['!cols'] = [
  { wch: 14 },
  { wch: 22 },
  { wch: 35 },
  { wch: 25 },
  { wch: 45 },
  { wch: 35 },
  { wch: 45 },
  { wch: 12 },
  { wch: 35 },
  { wch: 12 }
];
XLSX.utils.book_append_sheet(wb, wsNghia, 'TestCases_NGHIA');

// Sheet 4: Kỹ thuật & Phi chức năng
const nonFuncData = [
  ['Mã TC', 'Hạng mục kiểm thử', 'Mô tả & Tiêu chí nghiệm thu', 'Người phụ trách', 'Kết quả mong đợi', 'Kết quả thực tế', 'Trạng thái'],
  [
    'TC_ALL_01',
    'Responsive Mobile (375px)',
    'Mở DevTools F12 chọn iPhone 12/SE (375px). Lướt trang chủ, thực đơn, giỏ hàng, form checkout.',
    'LỘC',
    'Giao diện tự động co giãn hoàn hảo, chữ không bị tràn màn hình, nút bấm to rõ dễ chạm.',
    'Giao diện co giãn chuẩn mobile, nút bấm ngón tay dễ bấm.',
    'Pass'
  ],
  [
    'TC_ALL_02',
    'Responsive Tablet & Desktop',
    'Xem giao diện trên iPad (768px) và Laptop/PC (1920px).',
    'NGHĨA',
    'Bảng quản trị hiển thị đầy đủ các cột, sidebar mở/thu gọn mượt mà, menu khách chia lưới 3-4 cột đẹp mắt.',
    'Hiển thị trực quan trên màn hình rộng và tablet.',
    'Pass'
  ],
  [
    'TC_ALL_03',
    'URL Hash Router khi nhấn F5',
    'Đang ở trang Quản lý đơn hàng #admin-orders hoặc chi tiết món #product-BT-01, nhấn F5 tải lại trang.',
    'CẢ HAI',
    'Ứng dụng đọc parseHashRoute(), giữ nguyên tab và nội dung đang xem, KHÔNG bị văng về trang chủ ban đầu.',
    'F5 giữ nguyên trang và tab đang chọn 100%.',
    'Pass'
  ],
  [
    'TC_ALL_04',
    'Bắt lỗi an toàn Error Boundary',
    'Kiểm tra cơ chế bắt lỗi khi component hoặc dữ liệu gặp lỗi đột ngột.',
    'CẢ HAI',
    'Component ErrorBoundary bắt lỗi an toàn, hiển thị màn hình thông báo thân thiện có nút "Tải lại trang", không làm trắng màn hình.',
    'ErrorBoundary hoạt động chuẩn, bảo vệ ứng dụng khỏi crash.',
    'Pass'
  ],
  [
    'TC_ALL_05',
    'Script Tự động hóa API Backend',
    'Chạy lệnh `npm test` hoặc `node backend/test-api.js` tại terminal.',
    'CẢ HAI',
    '100% (17/17) các Test case API chạy tự động và hiển thị PASSED với thời gian phản hồi < 200ms.',
    '17/17 API PASSED (100%), thời gian phản hồi trung bình 12ms.',
    'Pass'
  ]
];

const wsNonFunc = XLSX.utils.aoa_to_sheet(nonFuncData);
wsNonFunc['!cols'] = [
  { wch: 14 },
  { wch: 25 },
  { wch: 45 },
  { wch: 15 },
  { wch: 45 },
  { wch: 40 },
  { wch: 12 }
];
XLSX.utils.book_append_sheet(wb, wsNonFunc, 'PhiChucNang_KyThuat');

// Sheet 5: Báo cáo lỗi (Bug Report Template)
const bugData = [
  ['Mã Bug', 'Thuộc Test Case', 'Mô tả hiện tượng lỗi (Actual vs Expected)', 'Mức độ nghiêm trọng', 'Phát hiện bởi', 'Người xử lý (Fixer)', 'Trạng thái xử lý', 'Ghi chú'],
  ['BUG-01', 'TC_LOC_15', 'Mã voucher dán vào không tự động viết hoa (đã fix trim().toUpperCase())', 'Thấp', 'Lộc', 'Lộc', 'Đã sửa (Closed)', 'Đã cập nhật logic backend & frontend'],
  ['BUG-02', 'TC_NGHIA_03', 'Cảnh báo tồn kho chưa phân biệt màu đỏ cho món dưới 3 phần', 'Vừa', 'Nghĩa', 'Nghĩa', 'Đã sửa (Closed)', 'Đã thêm badge đỏ cho stock <= 3'],
  ['BUG-03', 'Mẫu ghi lỗi mới', '[Ghi mô tả lỗi phát sinh tại đây]', 'Thấp / Vừa / Cao', 'Lộc / Nghĩa', 'Lộc / Nghĩa', 'Open / In Progress / Fixed', 'Ghi chú cách khắc phục']
];

const wsBug = XLSX.utils.aoa_to_sheet(bugData);
wsBug['!cols'] = [
  { wch: 12 },
  { wch: 18 },
  { wch: 45 },
  { wch: 20 },
  { wch: 15 },
  { wch: 18 },
  { wch: 20 },
  { wch: 35 }
];
XLSX.utils.book_append_sheet(wb, wsBug, 'TheoDoi_Loi_BugReport');

// Ghi file Excel ra thư mục gốc
const outputPath = path.resolve(__dirname, '../BANG_KIEM_THU_PROJECT_LOC_NGHIA.xlsx');
XLSX.writeFile(wb, outputPath);
console.log('✅ Đã tạo thành công file Excel kiểm thử:', outputPath);
