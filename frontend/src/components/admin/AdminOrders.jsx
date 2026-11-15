import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  Eye,
  CheckCircle2,
  Truck,
  ChefHat,
  XCircle,
  Clock,
  MapPin,
  Phone,
  User,
  ShoppingBag,
  X,
  CreditCard,
  Printer,
  Columns,
  List,
} from 'lucide-react';

export default function AdminOrders() {
  const { orders, updateOrderStatus, cancelOrder, showToast } = useApp();

  const [keyword, setKeyword] = useState('');
  const [selectedStatusTab, setSelectedStatusTab] = useState('all');
  const [viewingOrder, setViewingOrder] = useState(null);
  const [cancelModalOrder, setCancelModalOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState('Khách đổi ý hủy đơn');

  // Mặc định là 'table' (Bảng danh sách giống cũ theo yêu cầu người dùng)
  // Khi cần demo cho giáo viên thì có nút bấm chuyển sang 'main-sub'
  const [layoutMode, setLayoutMode] = useState('table');
  const [selectedOrderForSubForm, setSelectedOrderForSubForm] = useState(orders[0] || null);
  const [printingOrder, setPrintingOrder] = useState(null);

  const statusTabs = [
    { id: 'all', label: 'Tất Cả Đơn', count: orders.length },
    { id: 'pending', label: 'Chờ Duyệt', count: orders.filter((o) => o.status === 'pending').length },
    { id: 'confirmed', label: 'Bếp Đang Làm', count: orders.filter((o) => o.status === 'confirmed').length },
    { id: 'shipping', label: 'Đang Ship', count: orders.filter((o) => o.status === 'shipping').length },
    { id: 'completed', label: 'Đã Hoàn Tất', count: orders.filter((o) => o.status === 'completed').length },
    { id: 'cancelled', label: 'Đã Hủy', count: orders.filter((o) => o.status === 'cancelled').length },
  ];

  const filteredOrders = orders.filter((ord) => {
    if (selectedStatusTab !== 'all' && ord.status !== selectedStatusTab) {
      return false;
    }
    if (keyword.trim()) {
      const q = keyword.toLowerCase();
      const match =
        ord.id.toLowerCase().includes(q) ||
        ord.customerName?.toLowerCase().includes(q) ||
        ord.customerPhone?.includes(q);
      if (!match) return false;
    }
    return true;
  });

  const activeSubOrder =
    filteredOrders.find((o) => o.id === selectedOrderForSubForm?.id) ||
    filteredOrders[0] ||
    null;

  const handleNextStatus = (order) => {
    if (order.status === 'pending') {
      updateOrderStatus(order.id, 'confirmed');
    } else if (order.status === 'confirmed') {
      updateOrderStatus(order.id, 'shipping');
    } else if (order.status === 'shipping') {
      updateOrderStatus(order.id, 'completed');
    }
  };

  const handleConfirmCancel = () => {
    if (cancelModalOrder) {
      cancelOrder(cancelModalOrder.id, cancelReason);
      setCancelModalOrder(null);
    }
  };

  const triggerPrintReceipt = (order) => {
    setPrintingOrder(order);
  };

  return (
    <div className="space-y-6">
      {/* Top Filter Tabs & Search & Nút Chuyển Chế Độ Main-Sub */}
      <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          {/* Status Tab buttons */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {statusTabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedStatusTab(t.id)}
                className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
                  selectedStatusTab === t.id
                    ? 'bg-orange-500 text-white shadow-xs'
                    : 'bg-stone-50 hover:bg-stone-100 text-stone-600'
                }`}
              >
                <span>{t.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                    selectedStatusTab === t.id ? 'bg-white/20 text-white' : 'bg-stone-200 text-stone-700'
                  }`}
                >
                  {t.count}
                </span>
              </button>
            ))}
          </div>

          {/* Toggle Chế Độ Xem: Bảng Danh Sách (Mặc định) vs Main-Sub Form (Demo) */}
          <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-2xl border border-stone-200 text-xs">
            <button
              onClick={() => setLayoutMode('table')}
              className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition ${
                layoutMode === 'table'
                  ? 'bg-white text-orange-600 shadow-xs'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Chế Độ Bảng Danh Sách</span>
            </button>
            <button
              onClick={() => setLayoutMode('main-sub')}
              className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition ${
                layoutMode === 'main-sub'
                  ? 'bg-white text-orange-600 shadow-xs'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
              title="Chế độ thiết kế Main-Sub Form (Master-Detail) để demo cho cô giáo"
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Thiết Kế Main-Sub Form</span>
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative max-w-md">
          <input
            type="text"
            placeholder="Tìm theo mã đơn (AV-xxxxx), tên hoặc SĐT khách..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-stone-50 rounded-xl border border-stone-200 text-xs font-medium outline-none focus:bg-white focus:border-orange-500 transition"
          />
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* ================================================================= */}
      {/* 1. CHẾ ĐỘ BẢNG DANH SÁCH (MẶC ĐỊNH - GIỐNG CŨ) */}
      {/* ================================================================= */}
      {layoutMode === 'table' ? (
        <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 uppercase font-black tracking-wider text-[10px]">
                <tr>
                  <th className="p-4">Mã Đơn & Thời Gian</th>
                  <th className="p-4">Khách Hàng & Địa Chỉ</th>
                  <th className="p-4">Tổng Tiền</th>
                  <th className="p-4">Thanh Toán</th>
                  <th className="p-4">Trạng Thái Đơn</th>
                  <th className="p-4 text-right">Quy Trình Xử Lý & Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-stone-400 text-xs">
                      Không tìm thấy đơn hàng nào phù hợp bộ lọc!
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-stone-50/60 transition">
                      <td className="p-4">
                        <div className="font-black text-stone-900 text-xs">#{ord.id}</div>
                        <div className="text-[10px] text-stone-400">
                          {ord.orderDate || '2026-10-30 15:52'}
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="font-bold text-stone-800">{ord.customerName}</div>
                        <div className="text-[10px] text-stone-500">{ord.customerPhone}</div>
                        <div className="text-[10px] text-stone-400 truncate max-w-xs">
                          {ord.shippingAddress}
                        </div>
                      </td>

                      <td className="p-4">
                        <span className="font-black text-orange-600 text-sm">
                          {ord.totalAmount?.toLocaleString('vi-VN')}đ
                        </span>
                        <span className="block text-[10px] text-stone-400">
                          {ord.items?.length || 0} món
                        </span>
                      </td>

                      <td className="p-4">
                        <span className="font-bold text-stone-800 uppercase block">
                          {ord.paymentMethod}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.2 rounded-md ${
                            ord.paymentStatus === 'paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {ord.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Thu tiền mặt'}
                        </span>
                      </td>

                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                            ord.status === 'completed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : ord.status === 'shipping'
                              ? 'bg-indigo-100 text-indigo-800'
                              : ord.status === 'confirmed'
                              ? 'bg-blue-100 text-blue-800'
                              : ord.status === 'cancelled'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>

                      <td className="p-4 text-right space-x-2 whitespace-nowrap">
                        {/* Nút In hóa đơn bán lẻ */}
                        <button
                          onClick={() => triggerPrintReceipt(ord)}
                          className="p-1.5 hover:bg-stone-100 text-stone-600 rounded-lg transition inline-flex items-center"
                          title="In hóa đơn / Xuất PDF"
                        >
                          <Printer className="w-4 h-4 text-stone-500 hover:text-stone-900" />
                        </button>

                        {/* Nút Xem chi tiết (Chỉ cần ấn vô con mắt) */}
                        <button
                          onClick={() => setViewingOrder(ord)}
                          className="p-1.5 hover:bg-stone-100 text-stone-600 rounded-lg transition inline-flex items-center"
                          title="Xem chi tiết đơn hàng"
                        >
                          <Eye className="w-4 h-4 text-stone-600 hover:text-orange-600" />
                        </button>

                        {/* Nút chuyển trạng thái quy trình giống cũ */}
                        {ord.status === 'pending' && (
                          <button
                            onClick={() => handleNextStatus(ord)}
                            className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold text-[11px] transition shadow-xs"
                          >
                            Duyệt đơn ➔
                          </button>
                        )}

                        {ord.status === 'confirmed' && (
                          <button
                            onClick={() => handleNextStatus(ord)}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-[11px] transition shadow-xs"
                          >
                            Giao shipper ➔
                          </button>
                        )}

                        {ord.status === 'shipping' && (
                          <button
                            onClick={() => handleNextStatus(ord)}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-[11px] transition shadow-xs"
                          >
                            Hoàn tất ✓
                          </button>
                        )}

                        {/* Nút hủy đơn */}
                        {['pending', 'confirmed'].includes(ord.status) && (
                          <button
                            onClick={() => setCancelModalOrder(ord)}
                            className="p-1.5 hover:bg-red-50 text-stone-400 hover:text-red-600 rounded-lg transition inline-flex items-center"
                            title="Hủy đơn này"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* ================================================================= */
        /* 2. CHẾ ĐỘ THIẾT KẾ MAIN-SUB FORM (MASTER-DETAIL ĐỂ DEMO CHO CÔ) */
        /* ================================================================= */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* CỘT TRÁI: MAIN FORM (MASTER) - RỘNG 2/3 KHUNG HÌNH (8/12) */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase text-orange-600 tracking-wider bg-orange-100/70 px-2 py-0.5 rounded-lg">
                  MAIN FORM (MASTER)
                </span>
                <h3 className="text-xs font-black text-stone-900">Danh Sách Hóa Đơn / Đơn Hàng</h3>
              </div>
              <span className="text-[11px] font-bold text-stone-500 bg-white px-2.5 py-0.5 rounded-lg border border-stone-200">
                {filteredOrders.length} đơn hàng
              </span>
            </div>

            <div className="divide-y divide-stone-100 max-h-[700px] overflow-y-auto">
              {filteredOrders.length === 0 ? (
                <div className="p-8 text-center text-stone-400 text-xs">
                  Không tìm thấy đơn hàng nào!
                </div>
              ) : (
                filteredOrders.map((ord) => {
                  const isSelected = activeSubOrder?.id === ord.id;
                  return (
                    <div
                      key={ord.id}
                      onClick={() => setSelectedOrderForSubForm(ord)}
                      className={`p-4 cursor-pointer transition space-y-2.5 ${
                        isSelected
                          ? 'bg-orange-50/70 border-l-4 border-orange-500 shadow-xs'
                          : 'hover:bg-stone-50/80'
                      }`}
                    >
                      {/* Hàng 1: Mã đơn, Trạng thái đơn, Phương thức TT, Tổng tiền */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-black text-sm text-stone-900">#{ord.id}</span>
                          <span
                            className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase ${
                              ord.status === 'completed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ord.status === 'cancelled'
                                ? 'bg-red-100 text-red-800'
                                : ord.status === 'shipping'
                                ? 'bg-blue-100 text-blue-800'
                                : ord.status === 'confirmed'
                                ? 'bg-orange-100 text-orange-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {ord.status === 'completed'
                              ? 'Đã Hoàn Tất'
                              : ord.status === 'shipping'
                              ? 'Đang Ship'
                              : ord.status === 'confirmed'
                              ? 'Bếp Đang Làm'
                              : ord.status === 'cancelled'
                              ? 'Đã Hủy'
                              : 'Chờ Duyệt'}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 uppercase flex items-center gap-1 border border-stone-200/60">
                            <CreditCard className="w-3 h-3 text-stone-400" />
                            {ord.paymentMethod || 'VIETQR'}
                            <span
                              className={`ml-1 text-[9px] font-extrabold px-1.5 py-0.2 rounded ${
                                ord.paymentStatus === 'paid'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-amber-100 text-amber-700'
                              }`}
                            >
                              {ord.paymentStatus === 'paid' ? 'Đã TT' : 'Thu tiền'}
                            </span>
                          </span>
                        </div>

                        <div className="text-right">
                          <span className="text-sm font-black text-orange-600">
                            {ord.totalAmount?.toLocaleString('vi-VN')}đ
                          </span>
                        </div>
                      </div>

                      {/* Hàng 2: Thời gian đặt & Tóm tắt danh sách món ăn */}
                      <div className="flex items-center justify-between gap-4 text-xs">
                        <div className="flex items-center gap-2 text-stone-700 min-w-0">
                          <ShoppingBag className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                          <span className="font-bold text-stone-800 shrink-0 text-[11px]">
                            {ord.items?.length || 1} món:
                          </span>
                          <span className="text-stone-600 text-[11px] truncate">
                            {ord.items?.map((it) => `${it.name} (x${it.quantity})`).join(', ') || 'Chi tiết đơn'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 text-[11px] text-stone-400 shrink-0">
                          <Clock className="w-3.5 h-3.5 text-stone-400" />
                          <span>{ord.orderDate || '2026-10-30 15:52'}</span>
                        </div>
                      </div>

                      {/* Hàng 3: Địa chỉ nhận hàng & Ghi chú (Không hiển thị tên khách) */}
                      <div className="flex items-center justify-between gap-2 text-[11px] pt-0.5 text-stone-500 border-t border-stone-100/80">
                        <div className="flex items-center gap-1.5 truncate">
                          <MapPin className="w-3 h-3 text-stone-400 shrink-0" />
                          <span className="truncate">{ord.shippingAddress || 'Nhận tại cửa hàng'}</span>
                        </div>
                        {ord.note && (
                          <span className="shrink-0 bg-orange-50 text-orange-700 px-2 py-0.5 rounded text-[10px] font-semibold border border-orange-100">
                            Ghi chú: "{ord.note}"
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* CỘT PHẢI: SUB FORM (DETAIL) - RỘNG 1/3 KHUNG HÌNH (4/12) */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden sticky top-20">
            {activeSubOrder ? (
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <div>
                    <span className="text-[10px] font-black uppercase text-blue-600 tracking-wider bg-blue-50 px-2 py-0.5 rounded-lg">
                      SUB FORM (DETAIL)
                    </span>
                    <h3 className="text-sm font-black text-stone-900 mt-1">
                      Chi Tiết Đơn #{activeSubOrder.id}
                    </h3>
                  </div>

                  <button
                    onClick={() => triggerPrintReceipt(activeSubOrder)}
                    className="p-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-xs"
                    title="In Hóa Đơn / Xuất PDF"
                  >
                    <Printer className="w-3.5 h-3.5 text-orange-400" />
                    <span className="text-[10px]">In PDF</span>
                  </button>
                </div>

                {/* 1. DANH SÁCH MÓN ĂN TRONG ĐƠN (ĐƯA LÊN TRÊN THEO YÊU CẦU) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-stone-800">
                      Danh Sách Món Ăn ({activeSubOrder.items?.length || 0} món):
                    </span>
                    <span className="text-[10px] text-stone-400 font-semibold">SL & Đơn giá</span>
                  </div>
                  <div className="border border-stone-200 rounded-2xl overflow-hidden bg-white">
                    <div className="divide-y divide-stone-100 max-h-[260px] overflow-y-auto">
                      {activeSubOrder.items?.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 hover:bg-stone-50/70 flex items-center justify-between text-xs transition"
                        >
                          <div className="space-y-0.5 pr-2">
                            <p className="font-bold text-stone-900 leading-tight">{item.name}</p>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {item.spiceLevel && (
                                <span className="text-[9px] bg-orange-100 text-orange-700 font-bold px-1.5 py-0.2 rounded">
                                  {item.spiceLevel}
                                </span>
                              )}
                              <span className="text-[10px] text-stone-400">
                                {item.price?.toLocaleString('vi-VN')}đ
                              </span>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-[10px] font-bold text-stone-600 block">
                              x{item.quantity}
                            </span>
                            <span className="font-black text-xs text-stone-900">
                              {(item.price * item.quantity).toLocaleString('vi-VN')}đ
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 2. KHỐI TỔNG TIỀN THANH TOÁN (ĐƯA XUỐNG DƯỚI DANH SÁCH MÓN ĂN) */}
                <div className="bg-gradient-to-br from-orange-50/80 to-amber-50/50 p-3.5 rounded-2xl border border-orange-200/80 space-y-1.5 text-xs">
                  <div className="flex justify-between text-stone-600 text-[11px]">
                    <span>Tạm tính tiền món:</span>
                    <span className="font-semibold">
                      {activeSubOrder.items
                        ?.reduce((sum, it) => sum + it.price * it.quantity, 0)
                        ?.toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                  <div className="flex justify-between text-stone-600 text-[11px]">
                    <span>Phí vận chuyển:</span>
                    <span className="font-semibold">
                      {activeSubOrder.shippingFee?.toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                  {activeSubOrder.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-bold text-[11px]">
                      <span>Mã giảm ({activeSubOrder.voucherCode}):</span>
                      <span>-{activeSubOrder.discountAmount?.toLocaleString('vi-VN')}đ</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-xs font-black text-stone-900 pt-2 border-t border-orange-200/60">
                    <div className="flex items-center gap-1">
                      <span>Tổng Tiền:</span>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-orange-100 text-orange-800 uppercase">
                        {activeSubOrder.paymentMethod || 'VIETQR'}
                      </span>
                    </div>
                    <span className="text-orange-600 text-sm font-black">
                      {activeSubOrder.totalAmount?.toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                </div>

                {/* 3. THÔNG TIN KHÁCH HÀNG & GIAO NHẬN (Ở DƯỚI) */}
                <div className="space-y-1.5 text-xs p-3 bg-stone-50 rounded-2xl border border-stone-200">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-stone-400 font-bold">Khách Nhận:</span>
                    <span className="font-bold text-stone-800 text-[11px]">
                      {activeSubOrder.customerName} - {activeSubOrder.customerPhone}
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-600 leading-tight">
                    <span className="text-[10px] text-stone-400 font-bold block">Địa Chỉ:</span>
                    {activeSubOrder.shippingAddress}
                  </div>
                  {activeSubOrder.note && (
                    <div className="text-[10px] bg-orange-50 p-1.5 rounded-xl text-orange-700 font-medium border border-orange-100">
                      Ghi chú: "{activeSubOrder.note}"
                    </div>
                  )}
                </div>

                {/* 4. CÁC NÚT THAO TÁC QUY TRÌNH */}
                <div className="space-y-2 pt-1">
                  {activeSubOrder.status === 'pending' && (
                    <button
                      onClick={() => handleNextStatus(activeSubOrder)}
                      className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold text-xs shadow-xs transition"
                    >
                      Duyệt Đơn Vào Bếp ➔
                    </button>
                  )}
                  {activeSubOrder.status === 'confirmed' && (
                    <button
                      onClick={() => handleNextStatus(activeSubOrder)}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-xs transition"
                    >
                      Bàn Giao Cho Shipper ➔
                    </button>
                  )}
                  {activeSubOrder.status === 'shipping' && (
                    <button
                      onClick={() => handleNextStatus(activeSubOrder)}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-xs transition"
                    >
                      Xác Nhận Đã Giao Thành Công ✓
                    </button>
                  )}
                  {['pending', 'confirmed'].includes(activeSubOrder.status) && (
                    <button
                      onClick={() => setCancelModalOrder(activeSubOrder)}
                      className="w-full py-2 bg-stone-100 hover:bg-red-50 text-stone-600 hover:text-red-600 rounded-xl font-bold text-xs transition"
                    >
                      Hủy Đơn Này
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-stone-400 text-xs">
                Vui lòng chọn một đơn hàng ở cột bên trái để xem Sub Form chi tiết!
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL XEM CHI TIẾT ĐƠN HÀNG (KHI ẤN VÔ CON MẮT) */}
      {/* ================================================================= */}
      {viewingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-4 shadow-2xl relative text-xs">
            <button
              onClick={() => setViewingOrder(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-stone-100 flex items-center justify-center text-stone-400"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center justify-between pr-8">
              <h3 className="text-base font-black text-stone-900">
                Chi Tiết Đơn Hàng #{viewingOrder.id}
              </h3>
              <button
                onClick={() => triggerPrintReceipt(viewingOrder)}
                className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
              >
                <Printer className="w-3.5 h-3.5 text-orange-400" />
                <span>In Hóa Đơn / PDF</span>
              </button>
            </div>

            {/* 1. DANH SÁCH MÓN ĂN TRONG ĐƠN (ĐƯA LÊN TRÊN THEO YÊU CẦU) */}
            <div>
              <span className="font-bold text-stone-800 block mb-2">
                Các món trong đơn ({viewingOrder.items?.length}):
              </span>
              <div className="space-y-2 max-h-[260px] overflow-y-auto">
                {viewingOrder.items?.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 bg-stone-50 rounded-xl"
                  >
                    <div>
                      <p className="font-bold text-stone-800">{item.name}</p>
                      <span className="text-[10px] bg-orange-100 text-orange-700 font-bold px-1.5 py-0.2 rounded">
                        {item.spiceLevel}
                      </span>
                    </div>
                    <span className="font-bold text-stone-900">
                      x{item.quantity} ({(item.price * item.quantity).toLocaleString('vi-VN')}đ)
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. PHẦN TỔNG TIỀN (ĐƯA XUỐNG DƯỚI DANH SÁCH MÓN ĂN) */}
            <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-2">
              <div className="flex justify-between text-stone-600">
                <span>Phí giao hàng:</span>
                <span className="font-semibold">{viewingOrder.shippingFee?.toLocaleString('vi-VN')}đ</span>
              </div>
              {viewingOrder.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Voucher ({viewingOrder.voucherCode}):</span>
                  <span>-{viewingOrder.discountAmount?.toLocaleString('vi-VN')}đ</span>
                </div>
              )}
              <div className="flex justify-between items-center text-sm font-black text-stone-900 pt-2 border-t border-stone-200">
                <span>Tổng tiền:</span>
                <span className="text-orange-600 text-lg">
                  {viewingOrder.totalAmount?.toLocaleString('vi-VN')}đ
                </span>
              </div>
            </div>

            {/* 3. THÔNG TIN KHÁCH HÀNG (Ở DƯỚI CÙNG) */}
            <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-1.5">
              <p className="font-bold text-stone-800">
                👤 {viewingOrder.customerName} - 📞 {viewingOrder.customerPhone}
              </p>
              <p className="text-stone-500">📍 {viewingOrder.shippingAddress}</p>
              {viewingOrder.note && (
                <p className="text-orange-700 bg-orange-50 p-2 rounded-lg font-medium text-[11px]">
                  Ghi chú bếp: "{viewingOrder.note}"
                </p>
              )}
            </div>

            <div className="pt-2">
              <button
                onClick={() => setViewingOrder(null)}
                className="w-full py-2.5 bg-stone-100 hover:bg-stone-200 font-bold rounded-xl text-stone-700"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL IN HÓA ĐƠN BÁN LẺ CHUẨN IN VÀ XUẤT PDF (WINDOW.PRINT) */}
      {/* ================================================================= */}
      {printingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl relative text-xs space-y-4 max-h-[95vh] overflow-y-auto">
            <button
              onClick={() => setPrintingOrder(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-stone-100 flex items-center justify-center text-stone-400"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Khung Hóa Đơn Chuẩn Bị In */}
            <div id="printable-receipt" className="border border-stone-300 p-5 rounded-2xl space-y-3 font-mono text-stone-800 bg-white">
              <div className="text-center border-b border-dashed border-stone-300 pb-3">
                <h2 className="text-base font-black uppercase text-stone-900">TIỆM ĂN VẶT PRO</h2>
                <p className="text-[10px] text-stone-500">Đồ Ăn Vặt Ngon - Nóng Hổi - Chuẩn Vị</p>
                <p className="text-[10px] text-stone-500">123 Đường Số 7, Linh Trung, TP. Thủ Đức, TP.HCM</p>
                <p className="text-[10px] text-stone-500">Hotline: 0901.234.567</p>
                <h3 className="font-bold text-xs uppercase mt-2">HÓA ĐƠN BÁN LẺ #{printingOrder.id}</h3>
              </div>

              <div className="text-[11px] space-y-1">
                <p>Khách hàng: <span className="font-bold">{printingOrder.customerName}</span></p>
                <p>Số ĐT: {printingOrder.customerPhone}</p>
                <p>Địa chỉ: {printingOrder.shippingAddress}</p>
                <p>Thời gian: {printingOrder.orderDate || new Date().toLocaleString('vi-VN')}</p>
                <p>Hình thức: {printingOrder.paymentMethod?.toUpperCase()} ({printingOrder.paymentStatus || 'Đã thanh toán'})</p>
              </div>

              <div className="border-t border-b border-dashed border-stone-300 py-2">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="border-b border-stone-200">
                      <th>Món</th>
                      <th className="text-center">SL</th>
                      <th className="text-right">Đ.Giá</th>
                      <th className="text-right">T.Tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {printingOrder.items?.map((it, idx) => (
                      <tr key={idx}>
                        <td className="py-1">
                          {it.name} <span className="text-[9px]">({it.spiceLevel})</span>
                        </td>
                        <td className="text-center">{it.quantity}</td>
                        <td className="text-right">{it.price?.toLocaleString('vi-VN')}</td>
                        <td className="text-right">{(it.price * it.quantity).toLocaleString('vi-VN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-1 text-right text-[11px]">
                <p>Phí giao hàng: {printingOrder.shippingFee?.toLocaleString('vi-VN')}đ</p>
                {printingOrder.discountAmount > 0 && (
                  <p className="text-emerald-700">Voucher giảm giá: -{printingOrder.discountAmount?.toLocaleString('vi-VN')}đ</p>
                )}
                <p className="text-sm font-black text-stone-900 pt-1 border-t border-dashed border-stone-300">
                  TỔNG CỘNG: {printingOrder.totalAmount?.toLocaleString('vi-VN')}đ
                </p>
              </div>

              <div className="text-center pt-2 border-t border-dashed border-stone-300 text-[10px] text-stone-500">
                <p>*** Cảm ơn quý khách và hẹn gặp lại! ***</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs transition"
              >
                <Printer className="w-4 h-4" />
                <span>Xác Nhận In / Xuất PDF (Ctrl + P)</span>
              </button>
              <button
                onClick={() => setPrintingOrder(null)}
                className="py-2.5 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl text-xs"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Order Modal */}
      {cancelModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="font-black text-stone-900 text-sm">
              Hủy Đơn Hàng #{cancelModalOrder.id}
            </h3>
            <p className="text-xs text-stone-500">
              Vui lòng chọn lý do hủy đơn để lưu vào nhật ký đối soát:
            </p>

            <select
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 text-xs font-medium outline-none"
            >
              <option value="Khách đổi ý hủy đơn">Khách đổi ý hủy đơn</option>
              <option value="Hết nguyên liệu làm món">Hết nguyên liệu làm món</option>
              <option value="Không liên lạc được số điện thoại">Không liên lạc được với khách</option>
              <option value="Khu vực ngoài phạm vi ship">Khu vực ngoài phạm vi ship</option>
            </select>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setCancelModalOrder(null)}
                className="flex-1 py-2 border border-stone-200 text-stone-600 font-bold rounded-xl text-xs"
              >
                Giữ đơn
              </button>
              <button
                onClick={handleConfirmCancel}
                className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs shadow-xs"
              >
                Xác nhận hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
