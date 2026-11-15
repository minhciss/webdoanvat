import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  DollarSign,
  ShoppingBag,
  AlertTriangle,
  Users,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Flame,
} from 'lucide-react';

export default function AdminDashboard() {
  const { orders, products, updateOrderStatus, setAdminTab } = useApp();

  // Metrics calculation
  const completedOrders = orders.filter((o) => o.status === 'completed');
  const totalRevenue = completedOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const pendingOrders = orders.filter((o) => o.status === 'pending');
  const lowStockProducts = products.filter((p) => p.stock > 0 && p.stock <= 5);
  const outOfStockProducts = products.filter((p) => p.stock <= 0);

  // Top 5 best selling snacks
  const topSellers = [...products]
    .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
    .slice(0, 5);

  // Simulated 7-day revenue bar data
  const revenueData = [
    { day: 'T2', value: 1250000, height: '45%' },
    { day: 'T3', value: 1820000, height: '65%' },
    { day: 'T4', value: 1400000, height: '50%' },
    { day: 'T5', value: 2100000, height: '75%' },
    { day: 'T6', value: 2850000, height: '90%' },
    { day: 'T7', value: 3400000, height: '100%' },
    { day: 'CN', value: 2950000, height: '92%' },
  ];

  return (
    <div className="space-y-5">
      {/* 4 KPI Cards - Chuẩn phong cách đồ án sinh viên */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Revenue */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border-l-4 border-l-emerald-600 border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Doanh Thu Đã Thu</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">
              {totalRevenue.toLocaleString('vi-VN')}đ
            </div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-semibold mt-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+18.4% so với kỳ trước</span>
            </div>
          </div>
        </div>

        {/* Card 2: Orders */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border-l-4 border-l-orange-500 border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Tổng Đơn Hàng</span>
            <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-700 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{orders.length} Đơn</div>
            <div className="flex items-center gap-1 text-[11px] text-amber-700 font-semibold mt-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{pendingOrders.length} đơn đang chờ duyệt</span>
            </div>
          </div>
        </div>

        {/* Card 3: Stock Alert */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border-l-4 border-l-amber-500 border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Cảnh Báo Tồn Kho</span>
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-amber-700">
              {lowStockProducts.length} Món (Tồn ≤ 5)
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {outOfStockProducts.length > 0 ? `${outOfStockProducts.length} món hết hàng` : 'Đủ nguyên liệu bán'}
            </div>
          </div>
        </div>

        {/* Card 4: Rating */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border-l-4 border-l-blue-600 border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Đánh Giá & Uy Tín</span>
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">4.9 ★ / 5.0</div>
            <div className="text-[11px] text-slate-500 mt-1">
              Hơn 98% thực khách hài lòng
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row: Revenue Chart & Status Breakdown */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* Revenue Chart (7 cols) */}
        <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Doanh Thu Bán Hàng 7 Ngày Gần Nhất
              </h3>
              <p className="text-xs text-slate-500">Đơn vị tính: VNĐ</p>
            </div>
            <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
              Cao nhất: 3.400.000đ (Thứ 7)
            </span>
          </div>

          {/* Bar Chart Visualization */}
          <div className="h-52 flex items-end justify-between gap-3 pt-6 pb-2 px-2 border-b border-slate-100">
            {revenueData.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                <span className="text-[10px] font-semibold text-slate-500 opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                  {(d.value / 1000).toLocaleString('vi-VN')}K
                </span>
                <div
                  className="w-full bg-orange-600 hover:bg-orange-700 rounded-t-md transition-all duration-200"
                  style={{ height: d.height }}
                ></div>
                <span className="text-xs font-semibold text-slate-700">{d.day}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
            <span>• Trung bình ngày: <strong className="text-slate-700">2.250.000đ</strong></span>
            <span>• Khung giờ đông: <strong className="text-slate-700">15:00 - 18:00 & 20:00 - 22:30</strong></span>
          </div>
        </div>

        {/* Order Status Breakdown & Urgent Action (5 cols) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center justify-between">
            <span>Trạng Thái Đơn Hàng</span>
            <button
              onClick={() => setAdminTab('orders')}
              className="text-xs font-semibold text-orange-600 hover:underline flex items-center gap-1"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </h3>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2.5 bg-amber-50 border border-amber-200 rounded-lg">
              <span className="font-semibold text-amber-900">1. Chờ duyệt (Pending)</span>
              <span className="font-bold text-amber-800 bg-white px-2 py-0.5 rounded border border-amber-200">
                {orders.filter((o) => o.status === 'pending').length} đơn
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 bg-blue-50 border border-blue-200 rounded-lg">
              <span className="font-semibold text-blue-900">2. Bếp làm món (Confirmed)</span>
              <span className="font-bold text-blue-800 bg-white px-2 py-0.5 rounded border border-blue-200">
                {orders.filter((o) => o.status === 'confirmed').length} đơn
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 bg-indigo-50 border border-indigo-200 rounded-lg">
              <span className="font-semibold text-indigo-900">3. Đang giao hàng (Shipping)</span>
              <span className="font-bold text-indigo-800 bg-white px-2 py-0.5 rounded border border-indigo-200">
                {orders.filter((o) => o.status === 'shipping').length} đơn
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg">
              <span className="font-semibold text-emerald-900">4. Đã hoàn tất (Completed)</span>
              <span className="font-bold text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-200">
                {orders.filter((o) => o.status === 'completed').length} đơn
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 bg-slate-100 rounded-lg text-slate-600 border border-slate-200">
              <span>5. Đã hủy (Cancelled)</span>
              <span className="font-bold text-slate-700">
                {orders.filter((o) => o.status === 'cancelled').length} đơn
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Urgent Orders & Top Selling Snacks */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* Urgent Orders (7 cols) */}
        <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-orange-600" />
              <span>Đơn Hàng Gần Đây Cần Xử Lý</span>
            </h3>
            <span className="text-xs text-slate-500">Xử lý nhanh đơn mới</span>
          </div>

          <div className="space-y-2.5">
            {orders.slice(0, 4).map((ord) => (
              <div
                key={ord.id}
                className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">#{ord.id}</span>
                    <span className="text-slate-600 font-medium">{ord.customerName}</span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
                        ord.status === 'pending'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : ord.status === 'confirmed'
                          ? 'bg-blue-100 text-blue-800 border border-blue-200'
                          : ord.status === 'shipping'
                          ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {ord.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {ord.orderDate} • {ord.items?.length || 0} món •{' '}
                    <strong className="text-orange-600 font-bold">
                      {ord.totalAmount?.toLocaleString('vi-VN')}đ
                    </strong>
                  </p>
                </div>

                {/* Quick Action Button */}
                {ord.status === 'pending' ? (
                  <button
                    onClick={() => updateOrderStatus(ord.id, 'confirmed')}
                    className="px-3 py-1 bg-orange-600 hover:bg-orange-700 text-white rounded-md font-semibold text-xs transition shadow-2xs whitespace-nowrap"
                  >
                    Duyệt đơn
                  </button>
                ) : ord.status === 'confirmed' ? (
                  <button
                    onClick={() => updateOrderStatus(ord.id, 'shipping')}
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-semibold text-xs transition shadow-2xs whitespace-nowrap"
                  >
                    Giao hàng
                  </button>
                ) : (
                  <span className="text-xs text-slate-400 font-medium">
                    Đã xử lý
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Top Selling Snacks (5 cols) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-600" />
            <span>Top 5 Món Bán Chạy Nhất</span>
          </h3>

          <div className="space-y-2.5">
            {topSellers.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-4 font-bold text-slate-400 text-xs">
                    #{idx + 1}
                  </span>
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-9 h-9 rounded-md object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 truncate">{item.name}</p>
                    <p className="text-[11px] text-orange-600 font-bold">
                      {item.price.toLocaleString('vi-VN')}đ
                    </p>
                  </div>
                </div>

                <span className="text-[11px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200 shrink-0">
                  {item.soldCount} đã bán
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
