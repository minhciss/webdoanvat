import React, { useState } from 'react';
import {
  TrendingUp,
  DollarSign,
  PieChart as PieIcon,
  BarChart3,
  CreditCard,
  CheckCircle2,
  Award,
  Layers,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';

function formatCompactMoney(v) {
  const num = Number(v) || 0;
  if (Math.abs(num) >= 1000000) return `${(num / 1000000).toFixed(1)} Tr`;
  if (Math.abs(num) >= 1000) return `${Math.round(num / 1000)}K`;
  return `${Math.round(num)}đ`;
}

// =============================================================================
// 1. BIỂU ĐỒ DOANH THU THEO THỜI GIAN (BÁO CÁO KỲ)
// =============================================================================
export function PeriodRevenueChart({
  filteredOrders,
  startDate,
  endDate,
  totalRevenue,
  totalCost,
  netProfit,
  productCostMap = {},
}) {
  const [activeTooltip, setActiveTooltip] = useState(null);

  // Nhóm doanh thu & giá vốn thực tế theo từng ngày từ danh sách đơn hàng đã lọc
  const dailyDataMap = {};
  filteredOrders.forEach((ord) => {
    const dateStr = ord.orderDate ? String(ord.orderDate).trim().slice(0, 10) : '';
    if (!dateStr) return;
    if (!dailyDataMap[dateStr]) {
      dailyDataMap[dateStr] = {
        date: dateStr,
        revenue: 0,
        cost: 0,
        profit: 0,
        completedCount: 0,
        totalCount: 0,
      };
    }
    dailyDataMap[dateStr].totalCount += 1;
    if (ord.status === 'completed') {
      const ordRev = Number(ord.totalAmount) || 0;
      const ordCost = (ord.items || []).reduce((s, item) => {
        const unitCost =
          item.costPrice != null ? Number(item.costPrice) : Number(productCostMap[item.id]) || 0;
        return s + unitCost * (Number(item.quantity) || 0);
      }, 0);
      dailyDataMap[dateStr].revenue += ordRev;
      dailyDataMap[dateStr].cost += ordCost;
      dailyDataMap[dateStr].profit += ordRev - ordCost;
      dailyDataMap[dateStr].completedCount += 1;
    }
  });

  let dailyList = Object.values(dailyDataMap).sort((a, b) => a.date.localeCompare(b.date));

  // Nếu trong khoảng lọc chưa có đơn hàng nào
  if (dailyList.length === 0) {
    if (startDate === endDate) {
      dailyList = [{ date: startDate, revenue: 0, cost: 0, profit: 0, completedCount: 0, totalCount: 0 }];
    } else {
      dailyList = [
        { date: startDate, revenue: 0, cost: 0, profit: 0, completedCount: 0, totalCount: 0 },
        { date: endDate, revenue: 0, cost: 0, profit: 0, completedCount: 0, totalCount: 0 },
      ];
    }
  }

  // Tính giá trị max để scale chiều cao cột
  const maxRevenue = Math.max(...dailyList.map((d) => d.revenue), 100000);
  const overallMargin =
    totalRevenue > 0 ? `${((netProfit / totalRevenue) * 100).toFixed(1)}%` : '0.0%';

  // Thống kê phương thức thanh toán
  const paymentStats = {
    vietqr: { label: 'VietQR Chuyển Khoản', count: 0, amount: 0, color: '#f97316' },
    cod: { label: 'Tiền Mặt (COD)', count: 0, amount: 0, color: '#10b981' },
    momo: { label: 'Ví MoMo', count: 0, amount: 0, color: '#ec4899' },
    vnpay: { label: 'Cổng VNPAY', count: 0, amount: 0, color: '#3b82f6' },
  };

  filteredOrders.forEach((o) => {
    const method = o.paymentMethod?.toLowerCase() || 'vietqr';
    if (paymentStats[method]) {
      paymentStats[method].count += 1;
      if (o.status === 'completed') {
        paymentStats[method].amount += o.totalAmount || 0;
      }
    } else {
      paymentStats.vietqr.count += 1;
      if (o.status === 'completed') paymentStats.vietqr.amount += o.totalAmount || 0;
    }
  });

  const paymentList = Object.entries(paymentStats).filter(([_, data]) => data.count > 0);
  const totalPaymentOrders = filteredOrders.length;
  const divisor = totalPaymentOrders > 0 ? totalPaymentOrders : 1;

  // Tính tọa độ Donut Chart
  let accumulatedAngle = 0;
  const donutSegments = paymentList.map(([key, data]) => {
    const percentage = data.count / divisor;
    const strokeDasharray = `${percentage * 100} ${100 - percentage * 100}`;
    const strokeDashoffset = -accumulatedAngle;
    accumulatedAngle += percentage * 100;
    return {
      key,
      ...data,
      percentage: Math.round(percentage * 100),
      strokeDasharray,
      strokeDashoffset,
    };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* CỘT TRÁI: BIỂU ĐỒ CỘT DOANH THU & LỢI NHUẬN THEO NGÀY */}
      <div className="lg:col-span-8 min-w-0 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-orange-100 text-orange-600 rounded-xl">
                <BarChart3 className="w-4 h-4" />
              </span>
              <h4 className="text-sm font-black text-stone-900 uppercase tracking-wide">
                Biểu Đồ Doanh Thu & Lợi Nhuận Theo Ngày
              </h4>
            </div>
            <p className="text-xs text-stone-400 mt-0.5">
              Thời gian: {startDate} ➔ {endDate}
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-stone-600">
              <span className="w-3 h-3 rounded-md bg-gradient-to-t from-orange-500 to-amber-400 inline-block"></span>
              Doanh Thu
            </span>
            <span className="inline-flex items-center gap-1.5 text-stone-600">
              <span className="w-3 h-3 rounded-md bg-gradient-to-t from-emerald-500 to-teal-400 inline-block"></span>
              Tổng Dư / Lợi Nhuận Thực
            </span>
          </div>
        </div>

        {/* Khung vẽ cột biểu đồ (cuộn ngang mượt trong card nếu nhiều ngày) */}
        <div className="overflow-x-auto pb-2">
          <div
            className="relative pt-14"
            style={
              dailyList.length > 8
                ? { minWidth: `${dailyList.length * 54}px` }
                : undefined
            }
          >
            {/* Mốc chỉ số Y Axis */}
            <div className="absolute left-0 top-14 bottom-7 w-full flex flex-col justify-between pointer-events-none text-[10px] text-stone-300">
              <div className="border-b border-dashed border-stone-100 w-full flex justify-between pb-1">
                <span>{Math.round(maxRevenue).toLocaleString('vi-VN')}đ</span>
              </div>
              <div className="border-b border-dashed border-stone-100 w-full flex justify-between pb-1">
                <span>{Math.round(maxRevenue * 0.66).toLocaleString('vi-VN')}đ</span>
              </div>
              <div className="border-b border-dashed border-stone-100 w-full flex justify-between pb-1">
                <span>{Math.round(maxRevenue * 0.33).toLocaleString('vi-VN')}đ</span>
              </div>
              <div className="border-b border-stone-200 w-full flex justify-between">
                <span>0đ</span>
              </div>
            </div>

            {/* Các cột thanh bar */}
            <div className="h-60 flex items-end justify-around gap-2 pt-4 pb-1 px-2 z-10 relative">
              {dailyList.map((item, idx) => {
                const maxBarHeight = 150;
                const revHeightPx = Math.max(
                  item.revenue > 0 ? 12 : 4,
                  Math.round((item.revenue / maxRevenue) * maxBarHeight)
                );
                const profitHeightPx = Math.max(
                  item.profit > 0 ? 6 : 2,
                  Math.round((Math.max(0, item.profit) / maxRevenue) * maxBarHeight)
                );
                const isHovered = activeTooltip === idx;
                const tooltipAlign =
                  idx === 0
                    ? 'left-0'
                    : idx === dailyList.length - 1
                    ? 'right-0'
                    : 'left-1/2 -translate-x-1/2';
                const displayDate = item.date.slice(5);

                return (
                  <div
                    key={idx}
                    onMouseEnter={() => setActiveTooltip(idx)}
                    onMouseLeave={() => setActiveTooltip(null)}
                    className="flex-1 min-w-[40px] flex flex-col items-center justify-end h-full group cursor-pointer relative"
                  >
                    {/* Tooltip khi hover */}
                    {isHovered && (
                      <div
                        className={`absolute bottom-full mb-2 bg-stone-900 text-white p-2.5 rounded-2xl shadow-xl text-left whitespace-nowrap z-30 pointer-events-none text-[11px] animate-in fade-in zoom-in-95 ${tooltipAlign}`}
                      >
                        <p className="font-black text-amber-300">📅 Ngày {item.date}</p>
                        <p className="text-white mt-1">
                          Doanh thu:{' '}
                          <span className="font-bold text-orange-400">
                            {item.revenue.toLocaleString('vi-VN')}đ
                          </span>
                        </p>
                        <p className="text-amber-300">
                          Giá vốn: <span className="font-bold">{item.cost.toLocaleString('vi-VN')}đ</span>
                        </p>
                        <p className="text-stone-300">
                          Tổng dư / LN:{' '}
                          <span className="font-bold text-emerald-400">
                            {item.profit.toLocaleString('vi-VN')}đ
                          </span>
                        </p>
                        <p className="text-stone-400 text-[10px] mt-0.5">
                          Đã giao: {item.completedCount}/{item.totalCount} đơn
                        </p>
                      </div>
                    )}

                    {/* Giá trị hiển thị trên đầu cột */}
                    <span
                      className={`text-[10px] font-bold mb-1 transition-all ${
                        isHovered ? 'text-orange-600 font-black scale-110' : 'text-stone-500'
                      }`}
                    >
                      {item.revenue > 0 ? `${Math.round(item.revenue / 1000)}k` : '0đ'}
                    </span>

                    {/* Khung chứa cột với chiều cao cố định */}
                    <div className="h-[150px] w-full max-w-[42px] flex items-end justify-center gap-1">
                      <div
                        style={{ height: `${revHeightPx}px` }}
                        className="w-1/2 bg-gradient-to-t from-orange-500 to-amber-400 rounded-t-lg transition-all duration-300 group-hover:from-orange-600 group-hover:to-amber-500 shadow-xs"
                      ></div>
                      <div
                        style={{ height: `${profitHeightPx}px` }}
                        className="w-1/2 bg-gradient-to-t from-emerald-500 to-teal-400 rounded-t-lg transition-all duration-300 group-hover:from-emerald-600 group-hover:to-teal-500 shadow-xs"
                      ></div>
                    </div>

                    {/* Label Ngày ở trục X */}
                    <span className="text-[11px] font-bold text-stone-700 mt-1.5 whitespace-nowrap bg-stone-50 px-1.5 py-0.5 rounded-md">
                      {displayDate}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer tóm tắt nhanh dưới biểu đồ */}
        <div className="flex flex-wrap items-center justify-between text-xs text-stone-500 pt-2 border-t border-stone-100">
          <div className="flex items-center gap-1.5 text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-xl">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Biên lợi nhuận thực tế: {overallMargin} (Vốn {(totalCost || 0).toLocaleString('vi-VN')}đ)</span>
          </div>
          <span>Tổng thu kỳ này: <strong className="text-orange-600 font-black">{totalRevenue.toLocaleString('vi-VN')}đ</strong></span>
        </div>
      </div>

      {/* CỘT PHẢI: BIỂU ĐỒ DONUT CƠ CẤU PHƯƠNG THỨC THANH TOÁN */}
      <div className="lg:col-span-4 min-w-0 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
            <span className="p-1.5 bg-emerald-100 text-emerald-700 rounded-xl">
              <PieIcon className="w-4 h-4" />
            </span>
            <div>
              <h4 className="text-sm font-black text-stone-900 uppercase tracking-wide">
                Cơ Cấu Phương Thức
              </h4>
              <p className="text-xs text-stone-400">Tỷ lệ thanh toán đơn hàng</p>
            </div>
          </div>

          {/* SVG Donut Chart */}
          <div className="relative flex items-center justify-center my-6">
            <svg viewBox="0 0 36 36" className="w-36 h-36 transform -rotate-90">
              <circle
                cx="18"
                cy="18"
                r="15.91549430918954"
                fill="transparent"
                stroke="#f3f4f6"
                strokeWidth="4"
              />
              {donutSegments.map((seg) => (
                <circle
                  key={seg.key}
                  cx="18"
                  cy="18"
                  r="15.91549430918954"
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth="4"
                  strokeDasharray={seg.strokeDasharray}
                  strokeDashoffset={seg.strokeDashoffset}
                  className="transition-all duration-500 hover:stroke-[5]"
                />
              ))}
            </svg>
            {/* Tâm Donut */}
            <div className="absolute text-center pointer-events-none">
              <span className="text-[10px] uppercase font-bold text-stone-400 block">Tổng Đơn</span>
              <span className="text-lg font-black text-stone-900 block">{totalPaymentOrders}</span>
            </div>
          </div>

          {/* Danh sách chú giải (Legend) */}
          {paymentList.length === 0 ? (
            <div className="py-4 text-center text-stone-400 text-xs bg-stone-50 rounded-2xl border border-stone-100 p-3">
              <p className="font-semibold text-stone-600">Chưa có đơn hàng trong ngày này</p>
              <p className="text-[11px] text-stone-400 mt-1">Chọn "7 ngày qua", "Tháng này" hoặc "Cả năm 2026" để xem dữ liệu</p>
            </div>
          ) : (
            <div className="space-y-2 text-xs">
              {donutSegments.map((seg) => (
                <div
                  key={seg.key}
                  className="flex items-center justify-between p-2 rounded-xl bg-stone-50 border border-stone-100"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }}></span>
                    <span className="font-bold text-stone-700">{seg.label}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-black text-stone-900 mr-1.5">{seg.percentage}%</span>
                    <span className="text-[10px] text-stone-400">({seg.count} đơn)</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-3 bg-orange-50 rounded-2xl border border-orange-100 text-[11px] text-orange-800">
          {totalPaymentOrders > 0
            ? '💡 VietQR và chuyển khoản chiếm phần lớn doanh thu, giảm rủi ro tiền lẻ & bom hàng COD.'
            : '💡 Gợi ý: Hãy chọn khoảng thời gian có đơn hàng để phân tích cơ cấu thanh toán.'}
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// 2. BIỂU ĐỒ BÁO CÁO TÀI CHÍNH (THEO QUÝ & NĂM)
// =============================================================================
export function QuarterlyFinancialChart({ quarters, totalRevenue, totalCost, totalProfit, year }) {
  const [hoveredQuarter, setHoveredQuarter] = useState(null);

  const maxVal = Math.max(...quarters.map((q) => q.revenue), 100000);
  const safeTotalRevenue = totalRevenue > 0 ? totalRevenue : 0;

  // Tính phần trăm đóng góp doanh thu của 4 quý
  const donutQuarters = quarters.map((q, idx) => {
    const percentage = safeTotalRevenue > 0 ? q.revenue / safeTotalRevenue : 0;
    const colors = ['#f97316', '#3b82f6', '#10b981', '#8b5cf6'];
    return {
      quarter: q.quarter,
      shortName: `Q${idx + 1}`,
      revenue: q.revenue,
      percentage: Math.round(percentage * 100),
      color: colors[idx % colors.length],
    };
  });

  let accum = 0;
  const donutSegments = donutQuarters.map((dq) => {
    const p = safeTotalRevenue > 0 ? dq.revenue / safeTotalRevenue : 0;
    const strokeDasharray = `${p * 100} ${100 - p * 100}`;
    const strokeDashoffset = -accum;
    accum += p * 100;
    return {
      ...dq,
      strokeDasharray,
      strokeDashoffset,
    };
  });

  const topQuarter = [...quarters].sort((a, b) => b.revenue - a.revenue)[0];
  const topDonut = [...donutSegments].sort((a, b) => b.revenue - a.revenue)[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* CỘT TRÁI: BIỂU ĐỒ CỘT NHÓM SO SÁNH 3 CHỈ SỐ Q1-Q4 */}
      <div className="lg:col-span-8 min-w-0 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-emerald-100 text-emerald-700 rounded-xl">
                <TrendingUp className="w-4 h-4" />
              </span>
              <h4 className="text-sm font-black text-stone-900 uppercase tracking-wide">
                So Sánh Kết Quả Tài Chính 4 Quý (Năm {year})
              </h4>
            </div>
            <p className="text-xs text-stone-400 mt-0.5">
              So sánh Tổng tiền thu - Giá vốn - Tổng dư (Lợi nhuận) từ dữ liệu MySQL
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-stone-600">
              <span className="w-3 h-3 rounded-md bg-emerald-500 inline-block"></span>
              Tổng Tiền
            </span>
            <span className="inline-flex items-center gap-1.5 text-stone-600">
              <span className="w-3 h-3 rounded-md bg-amber-500 inline-block"></span>
              Giá Vốn
            </span>
            <span className="inline-flex items-center gap-1.5 text-stone-600">
              <span className="w-3 h-3 rounded-md bg-orange-500 inline-block"></span>
              Tổng Dư / LN
            </span>
          </div>
        </div>

        {/* Khung vẽ biểu đồ cột nhóm */}
        <div className="relative pt-6">
          {/* Mốc chỉ số Y Axis */}
          <div className="absolute left-0 top-6 bottom-7 w-full flex flex-col justify-between pointer-events-none text-[10px] text-stone-300">
            <div className="border-b border-dashed border-stone-100 w-full flex justify-between pb-1">
              <span>{formatCompactMoney(maxVal)}</span>
            </div>
            <div className="border-b border-dashed border-stone-100 w-full flex justify-between pb-1">
              <span>{formatCompactMoney(maxVal * 0.66)}</span>
            </div>
            <div className="border-b border-dashed border-stone-100 w-full flex justify-between pb-1">
              <span>{formatCompactMoney(maxVal * 0.33)}</span>
            </div>
            <div className="border-b border-stone-200 w-full flex justify-between">
              <span>0đ</span>
            </div>
          </div>

          {/* Các nhóm cột 4 Quý */}
          <div className="h-60 flex items-end justify-around gap-4 pt-4 pb-1 px-3 z-10 relative">
            {quarters.map((q, idx) => {
              const maxBarHeight = 150;
              const revPx = Math.max(q.revenue > 0 ? 14 : 4, Math.round((q.revenue / maxVal) * maxBarHeight));
              const costPx = Math.max(q.cost > 0 ? 10 : 3, Math.round((q.cost / maxVal) * maxBarHeight));
              const profitPx = Math.max(q.profit > 0 ? 8 : 2, Math.round((Math.max(0, q.profit) / maxVal) * maxBarHeight));
              const isHovered = hoveredQuarter === idx;

              return (
                <div
                  key={idx}
                  onMouseEnter={() => setHoveredQuarter(idx)}
                  onMouseLeave={() => setHoveredQuarter(null)}
                  className="flex-1 flex flex-col items-center justify-end h-full cursor-pointer relative group"
                >
                  {/* Tooltip khi hover */}
                  {isHovered && (
                    <div className="absolute bottom-full mb-2 bg-stone-900 text-white p-3 rounded-2xl shadow-xl text-left whitespace-nowrap z-30 pointer-events-none text-[11px] animate-in fade-in zoom-in-95">
                      <p className="font-black text-amber-300">📊 {q.quarter}</p>
                      <p className="text-emerald-300 mt-1">
                        Tổng tiền: <strong>{q.revenue.toLocaleString('vi-VN')}đ</strong>
                      </p>
                      <p className="text-amber-300">
                        Giá vốn: <strong>{q.cost.toLocaleString('vi-VN')}đ</strong>
                      </p>
                      <p className="text-orange-400">
                        Tổng dư (LN): <strong>{q.profit.toLocaleString('vi-VN')}đ</strong>
                      </p>
                      <p className="text-stone-300 text-[10px] mt-0.5 border-t border-stone-700 pt-1">
                        Biên LN: <strong>{q.margin}</strong> • {q.orderCount || 0} đơn
                      </p>
                    </div>
                  )}

                  {/* Giá trị Doanh thu Quý trên đầu nhóm cột */}
                  <span
                    className={`text-[10px] font-bold mb-1 transition-all ${
                      isHovered ? 'text-emerald-700 font-black scale-105' : 'text-stone-600'
                    }`}
                  >
                    {formatCompactMoney(q.revenue)}
                  </span>

                  {/* 3 Cột nhóm trong khung h-[150px] cố định */}
                  <div className="h-[150px] flex items-end gap-1.5 w-full max-w-[72px] justify-center p-1.5 bg-stone-50/80 rounded-2xl border border-stone-100 transition-all hover:bg-stone-100/80">
                    <div
                      style={{ height: `${revPx}px` }}
                      className="w-1/3 bg-emerald-500 rounded-t-md hover:brightness-110 shadow-xs transition-all duration-300"
                      title={`Doanh thu: ${q.revenue.toLocaleString('vi-VN')}đ`}
                    ></div>
                    <div
                      style={{ height: `${costPx}px` }}
                      className="w-1/3 bg-amber-500 rounded-t-md hover:brightness-110 shadow-xs transition-all duration-300"
                      title={`Giá vốn: ${q.cost.toLocaleString('vi-VN')}đ`}
                    ></div>
                    <div
                      style={{ height: `${profitPx}px` }}
                      className="w-1/3 bg-orange-500 rounded-t-md hover:brightness-110 shadow-xs transition-all duration-300"
                      title={`Lợi nhuận: ${q.profit.toLocaleString('vi-VN')}đ`}
                    ></div>
                  </div>

                  {/* Tên Quý ở trục X */}
                  <span className="text-xs font-black text-stone-700 mt-1.5">
                    Quý {idx + 1}
                  </span>
                  <span className="text-[10px] text-stone-400 -mt-0.5">
                    {idx === 0 ? 'Th.1-3' : idx === 1 ? 'Th.4-6' : idx === 2 ? 'Th.7-9' : 'Th.10-12'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer ghi chú xu hướng */}
        <div className="flex flex-wrap items-center justify-between text-xs text-stone-500 pt-2 border-t border-stone-100">
          <span className="flex items-center gap-1 text-orange-600 font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            {topQuarter && topQuarter.revenue > 0
              ? `${topQuarter.quarter} đạt doanh thu cao nhất (${topQuarter.revenue.toLocaleString('vi-VN')}đ • Biên LN ${topQuarter.margin})`
              : `Chưa có đơn hàng hoàn tất trong năm ${year}`}
          </span>
          <span className="font-bold text-stone-800">
            Tổng dư năm {year}: <strong className="text-orange-600 font-black">{totalProfit.toLocaleString('vi-VN')}đ</strong>
          </span>
        </div>
      </div>

      {/* CỘT PHẢI: BIỂU ĐỒ DONUT TỶ TRỌNG DOANH THU 4 QUÝ */}
      <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
            <span className="p-1.5 bg-orange-100 text-orange-600 rounded-xl">
              <PieIcon className="w-4 h-4" />
            </span>
            <div>
              <h4 className="text-sm font-black text-stone-900 uppercase tracking-wide">
                Tỷ Trọng Đóng Góp 4 Quý
              </h4>
              <p className="text-xs text-stone-400">Doanh thu năm {year}</p>
            </div>
          </div>

          {/* SVG Donut */}
          <div className="relative flex items-center justify-center my-6">
            <svg viewBox="0 0 36 36" className="w-36 h-36 transform -rotate-90">
              <circle
                cx="18"
                cy="18"
                r="15.91549430918954"
                fill="transparent"
                stroke="#f3f4f6"
                strokeWidth="4"
              />
              {donutSegments.map((seg, idx) => (
                <circle
                  key={idx}
                  cx="18"
                  cy="18"
                  r="15.91549430918954"
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth="4"
                  strokeDasharray={seg.strokeDasharray}
                  strokeDashoffset={seg.strokeDashoffset}
                  className="transition-all duration-500 hover:stroke-[5]"
                />
              ))}
            </svg>
            <div className="absolute text-center pointer-events-none">
              <span className="text-[10px] uppercase font-bold text-stone-400 block">Tổng Doanh Thu</span>
              <span className="text-sm font-black text-stone-900 block">
                {formatCompactMoney(totalRevenue)}
              </span>
            </div>
          </div>

          {/* Legend */}
          <div className="space-y-2 text-xs">
            {donutSegments.map((seg, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2 rounded-xl bg-stone-50 border border-stone-100"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }}></span>
                  <span className="font-bold text-stone-700">{seg.quarter}</span>
                </div>
                <div className="text-right">
                  <span className="font-black text-stone-900 mr-1.5">{seg.percentage}%</span>
                  <span className="text-[10px] text-stone-500">
                    ({formatCompactMoney(seg.revenue)})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100 text-[11px] text-emerald-800">
          {topDonut && topDonut.revenue > 0
            ? `🎯 ${topDonut.quarter} đóng góp ${topDonut.percentage}% tổng doanh thu năm ${year}.`
            : `🎯 Chưa có dữ liệu đóng góp doanh thu trong năm ${year}.`}
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// 2B. BIỂU ĐỒ SO SÁNH DOANH THU THEO THÁNG CỦA 3 NĂM GẦN NHẤT
// =============================================================================
export function Monthly3YearsChart({ monthlyRows = [], years = [2024, 2025, 2026] }) {
  const [hoveredMonth, setHoveredMonth] = useState(null);
  const yearColors = ['#3b82f6', '#f59e0b', '#10b981'];

  const allValues = [];
  monthlyRows.forEach((row) => {
    years.forEach((y) => {
      allValues.push(Number(row.byYear?.[y]?.revenue) || 0);
    });
  });
  const maxMonthVal = Math.max(...allValues, 100000);

  return (
    <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-blue-100 text-blue-700 rounded-xl">
              <BarChart3 className="w-4 h-4" />
            </span>
            <h4 className="text-sm font-black text-stone-900 uppercase tracking-wide">
              So Sánh Doanh Thu 12 Tháng — 3 Năm Gần Nhất ({years.join(', ')})
            </h4>
          </div>
          <p className="text-xs text-stone-400 mt-0.5">
            Tổng hợp doanh thu thực tế theo từng tháng trong 3 năm gần nhất
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-bold">
          {years.map((y, idx) => (
            <span key={y} className="inline-flex items-center gap-1.5 text-stone-700">
              <span
                className="w-3 h-3 rounded-sm inline-block"
                style={{ backgroundColor: yearColors[idx % yearColors.length] }}
              ></span>
              Năm {y}
            </span>
          ))}
        </div>
      </div>

      <div className="relative pt-6 overflow-x-auto">
        <div className="min-w-[680px]">
          <div className="h-56 flex items-end justify-between gap-2 pt-4 pb-1 px-2 border-b border-stone-200">
            {monthlyRows.map((row, mIdx) => {
              const isHovered = hoveredMonth === mIdx;
              return (
                <div
                  key={row.month}
                  onMouseEnter={() => setHoveredMonth(mIdx)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  className="flex-1 flex flex-col items-center justify-end h-full relative cursor-pointer group"
                >
                  {isHovered && (
                    <div className="absolute bottom-full mb-2 bg-stone-900 text-white p-2.5 rounded-2xl shadow-xl text-left whitespace-nowrap z-30 pointer-events-none text-[11px]">
                      <p className="font-black text-amber-300">Tháng {row.month}</p>
                      {years.map((y, yi) => {
                        const cell = row.byYear?.[y] || { revenue: 0, profit: 0 };
                        return (
                          <p key={y} className="mt-0.5" style={{ color: yearColors[yi % yearColors.length] }}>
                            {y}: Thu <strong>{(cell.revenue || 0).toLocaleString('vi-VN')}đ</strong> • Dư{' '}
                            <strong>{(cell.profit || 0).toLocaleString('vi-VN')}đ</strong>
                          </p>
                        );
                      })}
                    </div>
                  )}

                  <div className="h-[155px] flex items-end justify-center gap-1 w-full px-1">
                    {years.map((y, yi) => {
                      const val = Number(row.byYear?.[y]?.revenue) || 0;
                      const hPx = Math.max(val > 0 ? 10 : 3, Math.round((val / maxMonthVal) * 145));
                      return (
                        <div
                          key={y}
                          style={{
                            height: `${hPx}px`,
                            backgroundColor: yearColors[yi % yearColors.length],
                          }}
                          className="flex-1 max-w-[14px] rounded-t transition-all duration-300 hover:brightness-110"
                          title={`Th${row.month}/${y}: ${val.toLocaleString('vi-VN')}đ`}
                        />
                      );
                    })}
                  </div>

                  <span className="text-[11px] font-bold text-stone-700 mt-1.5">T{row.month}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// 3. BIỂU ĐỒ DOANH THU THEO MÓN ĂN
// =============================================================================

// Bảng 10 màu phân biệt rõ ràng cho Top 10 sản phẩm (giữ cố định theo thứ hạng #1 -> #10)
const TOP_PRODUCT_COLORS = [
  '#0ea5e9', // 1. Sky Blue
  '#f59e0b', // 2. Amber
  '#10b981', // 3. Emerald
  '#8b5cf6', // 4. Violet
  '#f43f5e', // 5. Rose
  '#06b6d4', // 6. Cyan
  '#ec4899', // 7. Pink
  '#84cc16', // 8. Lime
  '#6366f1', // 9. Indigo
  '#ea580c', // 10. Deep Orange
];

// Helper định dạng tiền rút gọn cho trục biểu đồ
function formatShortCurrency(value) {
  const num = Number(value) || 0;
  if (num === 0) return '0đ';
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1).replace(/\.0$/, '')}Tr`;
  }
  if (num >= 1000) {
    return `${Math.round(num / 1000)}K`;
  }
  return `${num}đ`;
}

// Helper chia 4 mốc trục Y đẹp mắt cho cả Doanh thu (VNĐ) và Số lượng (phần)
function computeNiceYAxis(rawMax, isRevenue) {
  const safeMax = Math.max(1, Number(rawMax) || 0);
  const steps = 4;

  if (!isRevenue) {
    const rawStep = safeMax / steps;
    const mag = 10 ** Math.floor(Math.log10(Math.max(1, rawStep)));
    const niceBases = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
    let step = mag;
    for (const base of niceBases) {
      const candidate = Math.ceil(base * mag);
      if (candidate * steps >= safeMax) {
        step = candidate;
        break;
      }
    }
    if (step * steps < safeMax) {
      step = Math.ceil(rawStep);
    }
    const maxVal = step * steps;
    return {
      maxVal,
      ticks: [maxVal, step * 3, step * 2, step, 0],
    };
  }

  const rawStep = safeMax / steps;
  const revSteps = [
    10000, 20000, 25000, 50000, 75000, 100000, 150000, 200000, 250000,
    300000, 400000, 500000, 750000, 1000000, 1500000, 2000000, 2500000, 5000000,
  ];
  let step = revSteps.find((s) => s * steps >= safeMax);
  if (!step) {
    const mag = 10 ** Math.floor(Math.log10(rawStep));
    step = Math.ceil(rawStep / mag) * mag;
  }
  const maxVal = step * steps;
  return {
    maxVal,
    ticks: [maxVal, step * 3, step * 2, step, 0],
  };
}

// 3.1 BIỂU ĐỒ CỘT TOP 10 SẢN PHẨM THEO QUÝ / THÁNG / NĂM (TRỤC X = 4 QUÝ, MỖI QUÝ 10 CỘT MÓN)
export function ProductTop10BarChart({
  top10Products = [],
  periodBuckets = [], // [{ key, label, fullLabel }] (vd: Q1..Q4, T1..T12, 2025..2026)
  periodMode = 'quarter', // 'month' | 'quarter' | 'year'
  selectedYear = '2026',
  selectedProductId = 'all',
  onSelectProduct = () => {},
  hoveredProductId = null,
  setHoveredProductId = () => {},
  productLimit = 10,
}) {
  const [metric, setMetric] = useState('rev'); // 'rev' (mặc định: Tổng tiền bán) | 'qty' (Số lượng bán)
  const [hoveredBar, setHoveredBar] = useState(null); // { bucketKey, productId }

  const activeProducts =
    selectedProductId !== 'all'
      ? top10Products.filter((p) => p.id === selectedProductId)
      : top10Products;

  const selectedProductObj =
    selectedProductId !== 'all'
      ? top10Products.find((p) => p.id === selectedProductId) || null
      : null;

  const isRevenue = metric === 'rev';

  const getCellValue = (product, bucketKey, type = metric) => {
    const entry = product?.buckets?.[bucketKey];
    if (!entry) return 0;
    return type === 'rev' ? entry.rev || 0 : entry.qty || 0;
  };

  // Tổng số lượng & Tổng doanh thu hiển thị ở 2 ô KPI trên biểu đồ
  const totalSummaryQty = activeProducts.reduce((sum, p) => sum + (p.periodQty || 0), 0);
  const totalSummaryRev = activeProducts.reduce((sum, p) => sum + (p.periodRev || 0), 0);

  // Tìm giá trị lớn nhất trên tất cả các kỳ & các sản phẩm đang vẽ
  const rawMax = Math.max(
    0,
    ...activeProducts.flatMap((p) =>
      periodBuckets.map((b) => getCellValue(p, b.key, metric))
    )
  );
  const { maxVal, ticks } = computeNiceYAxis(rawMax, isRevenue);
  const hasAnySales = activeProducts.some((p) => (p.periodRev || 0) > 0 || (p.periodQty || 0) > 0);

  const periodNoun =
    periodMode === 'month' ? 'Tháng' : periodMode === 'year' ? 'Năm' : 'Quý';

  const chartTitle = isRevenue
    ? `Tổng Tiền Bán Theo ${periodNoun}`
    : `Số Lượng Bán Theo ${periodNoun}`;

  const footerCaption = `${isRevenue ? 'Tổng tiền bán sản phẩm' : 'Số lượng sản phẩm'} • ${
    periodMode === 'year' ? 'tất cả các năm' : `năm ${selectedYear}`
  }`;

  const BAR_AREA_HEIGHT = 216;
  const needsHorizontalScroll = periodMode === 'month' && selectedProductId === 'all';

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-stone-200/90 shadow-xs flex flex-col justify-between gap-4 h-full min-w-0 overflow-hidden">
      {/* Header + Metric Switch */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-stone-900 leading-snug">
              {chartTitle}
            </h3>
            <div className="flex flex-wrap items-center gap-2 mt-0.5">
              <p className="text-xs font-semibold text-rose-500">
                {selectedProductObj
                  ? selectedProductObj.name
                  : `Tất cả sản phẩm trong Top ${Math.min(productLimit, top10Products.length || productLimit)}`}
              </p>
              {selectedProductObj && (
                <button
                  type="button"
                  onClick={() => onSelectProduct('all')}
                  className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200 transition cursor-pointer"
                >
                  Xem tất cả
                </button>
              )}
            </div>
          </div>

          {/* Toggle nhanh giữa Doanh thu (yêu cầu #6) và Số lượng (như ảnh mẫu) */}
          <div className="flex items-center bg-stone-100 p-0.5 rounded-lg border border-stone-200/80 text-[11px] font-bold shrink-0">
            <button
              type="button"
              onClick={() => setMetric('rev')}
              className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                isRevenue
                  ? 'bg-white text-orange-600 shadow-2xs'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              Doanh thu
            </button>
            <button
              type="button"
              onClick={() => setMetric('qty')}
              className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                !isRevenue
                  ? 'bg-white text-sky-600 shadow-2xs'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              Số lượng
            </button>
          </div>
        </div>

        {/* 2 Thẻ KPI Tóm Tắt: Tổng số lượng & Doanh thu Top 10 */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-sky-50/90 border border-sky-100 rounded-xl px-4 py-3">
            <p className="text-xs font-medium text-stone-500">Tổng số lượng</p>
            <p className="text-xl sm:text-2xl font-black text-sky-600 mt-0.5 tracking-tight">
              {totalSummaryQty.toLocaleString('vi-VN')}
            </p>
          </div>
          <div className="bg-rose-50/90 border border-rose-100 rounded-xl px-4 py-3">
            <p className="text-xs font-medium text-stone-500">
              {selectedProductObj ? 'Doanh thu sản phẩm' : `Doanh thu Top ${Math.min(productLimit, top10Products.length || productLimit)}`}
            </p>
            <p className="text-xl sm:text-2xl font-black text-rose-600 mt-0.5 tracking-tight">
              {totalSummaryRev.toLocaleString('vi-VN')}đ
            </p>
          </div>
        </div>
      </div>

      {/* Khu vực Biểu Đồ Cột Nhóm */}
      {!hasAnySales ? (
        <div className="py-16 text-center bg-stone-50 rounded-xl border border-dashed border-stone-200 text-xs text-stone-500 space-y-1 my-auto">
          <p className="font-bold text-stone-700 text-sm">
            Chưa có dữ liệu đơn hàng hoàn tất trong kỳ này
          </p>
          <p className="text-stone-400">
            Hãy chọn năm 2026 / 2025 hoặc hoàn tất thêm đơn hàng để hiển thị biểu đồ.
          </p>
        </div>
      ) : (
        <div className="space-y-3 my-auto">
          <div className={needsHorizontalScroll ? 'overflow-x-auto pb-2' : 'w-full'}>
            <div className={needsHorizontalScroll ? 'min-w-[760px]' : 'w-full'}>
              <div className="relative pt-4 pl-9 pr-1">
                {/* Trục Y + đường kẻ ngang nhạt */}
                <div
                  className="absolute left-0 right-1 top-4 flex flex-col justify-between pointer-events-none text-[11px] font-medium text-stone-400"
                  style={{ height: `${BAR_AREA_HEIGHT}px` }}
                >
                  {ticks.map((tickVal, tIdx) => (
                    <div
                      key={tIdx}
                      className={`w-full flex items-center ${
                        tIdx === ticks.length - 1
                          ? 'border-b border-stone-200'
                          : 'border-b border-stone-100'
                      }`}
                    >
                      <span className="-translate-y-2 bg-white pr-1.5 tabular-nums text-[10px]">
                        {isRevenue
                          ? formatShortCurrency(tickVal)
                          : tickVal.toLocaleString('vi-VN')}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Các nhóm cột theo Quý (Q1, Q2, Q3, Q4) / Tháng (T1..T12) / Năm */}
                <div
                  className="relative z-10 flex items-end justify-around gap-1.5 sm:gap-2"
                  style={{ height: `${BAR_AREA_HEIGHT}px` }}
                >
                  {periodBuckets.map((bucket, bIdx) => {
                    const isSingleProductMode = activeProducts.length === 1;
                    const tooltipAlign =
                      bIdx === 0
                        ? 'left-0'
                        : bIdx === periodBuckets.length - 1
                        ? 'right-0'
                        : 'left-1/2 -translate-x-1/2';

                    return (
                      <div
                        key={bucket.key}
                        className="flex-1 min-w-0 h-full flex items-end justify-center gap-[1.5px] sm:gap-[2px] relative"
                      >
                        {activeProducts.map((product) => {
                          const globalIdx = top10Products.findIndex((p) => p.id === product.id);
                          const colorIdx = globalIdx >= 0 ? globalIdx : 0;
                          const barColor =
                            TOP_PRODUCT_COLORS[colorIdx % TOP_PRODUCT_COLORS.length];

                          const val = getCellValue(product, bucket.key, metric);
                          const revVal = getCellValue(product, bucket.key, 'rev');
                          const qtyVal = getCellValue(product, bucket.key, 'qty');

                          const heightPx =
                            val > 0
                              ? Math.max(6, Math.round((val / maxVal) * BAR_AREA_HEIGHT))
                              : 0;

                          const isThisBarHovered =
                            hoveredBar?.bucketKey === bucket.key &&
                            hoveredBar?.productId === product.id;
                          const isProductHighlighted =
                            hoveredProductId === product.id;
                          const isDimmed =
                            (hoveredProductId && hoveredProductId !== product.id) ||
                            (hoveredBar && hoveredBar.productId !== product.id);

                          return (
                            <div
                              key={product.id}
                              onMouseEnter={() => {
                                setHoveredBar({ bucketKey: bucket.key, productId: product.id });
                                setHoveredProductId(product.id);
                              }}
                              onMouseLeave={() => {
                                setHoveredBar(null);
                                setHoveredProductId(null);
                              }}
                              onClick={() =>
                                onSelectProduct(
                                  selectedProductId === product.id ? 'all' : product.id
                                )
                              }
                              className={`h-full flex flex-col items-center justify-end cursor-pointer relative ${
                                isSingleProductMode
                                  ? 'w-9 sm:w-11'
                                  : 'flex-1 max-w-[10px] min-w-[2px]'
                              }`}
                            >
                              {/* Tooltip chi tiết khi rê chuột vào từng cột */}
                              {isThisBarHovered && (
                                <div
                                  className={`absolute bottom-full mb-2 z-30 bg-stone-900 text-white px-3 py-2 rounded-xl text-[11px] whitespace-nowrap shadow-xl pointer-events-none space-y-0.5 ${tooltipAlign}`}
                                >
                                  <p className="font-bold text-amber-300 flex items-center gap-1.5">
                                    <span
                                      className="w-2 h-2 rounded-full inline-block shrink-0"
                                      style={{ backgroundColor: barColor }}
                                    ></span>
                                    <span>
                                      #{product.rank} {product.name}
                                    </span>
                                  </p>
                                  <p className="text-stone-300">
                                    {bucket.fullLabel}
                                    {periodMode !== 'year' ? ` • ${selectedYear}` : ''}
                                  </p>
                                  <p className="font-semibold text-white">
                                    Tiền bán:{' '}
                                    <span className="text-orange-300 font-bold">
                                      {revVal.toLocaleString('vi-VN')}đ
                                    </span>
                                  </p>
                                  <p className="text-stone-200">
                                    Đã bán: <strong>{qtyVal.toLocaleString('vi-VN')}</strong> phần
                                  </p>
                                </div>
                              )}

                              {/* Nhãn giá trị phía trên cột khi lọc 1 sản phẩm */}
                              {isSingleProductMode && val > 0 && (
                                <span className="text-[10px] font-bold text-stone-600 mb-1 whitespace-nowrap">
                                  {isRevenue
                                    ? formatShortCurrency(val)
                                    : val.toLocaleString('vi-VN')}
                                </span>
                              )}

                              {/* Thanh cột bo tròn đầu (pill-top) giống mẫu */}
                              {heightPx > 0 ? (
                                <div
                                  style={{
                                    height: `${heightPx}px`,
                                    backgroundColor: barColor,
                                  }}
                                  className={`w-full rounded-t-full transition-all duration-200 ${
                                    isDimmed
                                      ? 'opacity-25'
                                      : isThisBarHovered || isProductHighlighted
                                      ? 'opacity-100 brightness-110 scale-x-110 shadow-sm'
                                      : 'opacity-95'
                                  }`}
                                ></div>
                              ) : (
                                <div className="w-full h-[2px] rounded-full bg-stone-200/70"></div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>

                {/* Nhãn trục X: Q1, Q2, Q3, Q4 (hoặc T1..T12 / Năm) */}
                <div className="flex items-center justify-around gap-1.5 sm:gap-2 pt-2">
                  {periodBuckets.map((bucket) => (
                    <div
                      key={bucket.key}
                      className="flex-1 text-center text-xs font-semibold text-stone-500"
                    >
                      {bucket.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Chú thích (Legend) 10 chấm màu sản phẩm bên dưới biểu đồ */}
          <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 pt-2">
            {top10Products.map((product, idx) => {
              const color = TOP_PRODUCT_COLORS[idx % TOP_PRODUCT_COLORS.length];
              const isSelected = selectedProductId === product.id;
              const isHighlighted = hoveredProductId === product.id;
              const isDimmed =
                (selectedProductId !== 'all' && !isSelected) ||
                (hoveredProductId && !isHighlighted);

              return (
                <button
                  key={product.id}
                  type="button"
                  onMouseEnter={() => setHoveredProductId(product.id)}
                  onMouseLeave={() => setHoveredProductId(null)}
                  onClick={() => onSelectProduct(isSelected ? 'all' : product.id)}
                  className={`inline-flex items-center gap-1.5 text-xs transition cursor-pointer rounded-full px-1.5 py-0.5 ${
                    isSelected
                      ? 'bg-stone-100 font-bold text-stone-900 ring-1 ring-stone-300'
                      : isHighlighted
                      ? 'font-bold text-stone-900'
                      : 'text-stone-700 hover:text-stone-900'
                  } ${isDimmed ? 'opacity-40' : 'opacity-100'}`}
                  title={`Click để ${isSelected ? 'xem tất cả Top 10' : `xem riêng ${product.name}`}`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                    style={{ backgroundColor: color }}
                  ></span>
                  <span className="truncate max-w-[135px]">{product.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Dòng mô tả chân biểu đồ */}
      <p className="text-center text-xs text-stone-400 pt-1">{footerCaption}</p>
    </div>
  );
}

export function ProductRevenueChart({ productQuarterStats }) {
  // Lấy Top 6 món doanh thu cao nhất
  const topProducts = [...productQuarterStats]
    .sort((a, b) => b.totalRev - a.totalRev)
    .slice(0, 6);

  const maxProductRev = topProducts[0]?.totalRev || 1;
  const totalAllRev = productQuarterStats.reduce((s, p) => s + p.totalRev, 0) || 1;

  // Gom theo danh mục giả định dựa vào tên món
  const categoryStats = {
    'Trà Sữa & Nước Uống': { name: 'Trà Sữa & Đồ Uống', amount: 0, count: 0, color: '#f97316' },
    'Bánh Tráng & Cuốn': { name: 'Bánh Tráng & Cuốn', amount: 0, count: 0, color: '#eab308' },
    'Đồ Chiên Giòn & Lắc': { name: 'Đồ Chiên & Lắc', amount: 0, count: 0, color: '#10b981' },
    'Ăn Vặt Chua Ngọt / Cay': { name: 'Ăn Vặt Chua Cay', amount: 0, count: 0, color: '#3b82f6' },
    'Chè & Tráng Miệng': { name: 'Chè & Tráng Miệng', amount: 0, count: 0, color: '#ec4899' },
  };

  productQuarterStats.forEach((p) => {
    const nameLower = p.name.toLowerCase();
    if (nameLower.includes('trà') || nameLower.includes('nước') || nameLower.includes('milo')) {
      categoryStats['Trà Sữa & Nước Uống'].amount += p.totalRev;
      categoryStats['Trà Sữa & Nước Uống'].count += 1;
    } else if (nameLower.includes('bánh tráng')) {
      categoryStats['Bánh Tráng & Cuốn'].amount += p.totalRev;
      categoryStats['Bánh Tráng & Cuốn'].count += 1;
    } else if (nameLower.includes('chiên') || nameLower.includes('khoai tây') || nameLower.includes('gà')) {
      categoryStats['Đồ Chiên Giòn & Lắc'].amount += p.totalRev;
      categoryStats['Đồ Chiên Giòn & Lắc'].count += 1;
    } else if (nameLower.includes('chè') || nameLower.includes('flan') || nameLower.includes('dừa')) {
      categoryStats['Chè & Tráng Miệng'].amount += p.totalRev;
      categoryStats['Chè & Tráng Miệng'].count += 1;
    } else {
      categoryStats['Ăn Vặt Chua Ngọt / Cay'].amount += p.totalRev;
      categoryStats['Ăn Vặt Chua Ngọt / Cay'].count += 1;
    }
  });

  const catList = Object.values(categoryStats).filter((c) => c.amount > 0);
  let accumCat = 0;
  const donutCatSegments = catList.map((cat) => {
    const p = cat.amount / totalAllRev;
    const strokeDasharray = `${p * 100} ${100 - p * 100}`;
    const strokeDashoffset = -accumCat;
    accumCat += p * 100;
    return {
      ...cat,
      percentage: Math.round(p * 100),
      strokeDasharray,
      strokeDashoffset,
    };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* CỘT TRÁI: BIỂU ĐỒ THANH NGANG TOP MÓN ĂN DOANH THU CAO NHẤT */}
      <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-amber-100 text-amber-700 rounded-xl">
              <Award className="w-4 h-4" />
            </span>
            <div>
              <h4 className="text-sm font-black text-stone-900 uppercase tracking-wide">
                Top Món Ăn Bán Chạy & Doanh Thu Cao Nhất
              </h4>
              <p className="text-xs text-stone-400">Xếp hạng theo tổng doanh thu cả năm</p>
            </div>
          </div>

          <span className="text-xs font-bold bg-orange-50 text-orange-600 px-3 py-1 rounded-xl">
            Tổng {productQuarterStats.length} món trong menu
          </span>
        </div>

        {/* Danh sách thanh ngang */}
        <div className="space-y-3.5 pt-2">
          {topProducts.map((prod, idx) => {
            const percentWidth = Math.max(12, Math.round((prod.totalRev / maxProductRev) * 100));
            const shareOfTotal = Math.round((prod.totalRev / totalAllRev) * 100);

            return (
              <div key={prod.id} className="space-y-1 group">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                        idx === 0
                          ? 'bg-amber-400 text-amber-950 shadow-xs'
                          : idx === 1
                          ? 'bg-stone-300 text-stone-800'
                          : idx === 2
                          ? 'bg-amber-600 text-white'
                          : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="font-bold text-stone-800 group-hover:text-orange-600 transition">
                      {prod.name}
                    </span>
                    <span className="text-[10px] text-stone-400">
                      ({prod.totalSold} phần đã bán)
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-black text-stone-900">
                      {prod.totalRev.toLocaleString('vi-VN')}đ
                    </span>
                    <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">
                      {shareOfTotal}%
                    </span>
                  </div>
                </div>

                {/* Thanh Bar Ngang */}
                <div className="w-full h-3 bg-stone-100 rounded-full overflow-hidden flex">
                  <div
                    style={{ width: `${percentWidth}%` }}
                    className={`h-full rounded-full transition-all duration-500 ${
                      idx === 0
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                        : idx === 1
                        ? 'bg-gradient-to-r from-orange-400 to-amber-400'
                        : idx === 2
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                        : 'bg-gradient-to-r from-blue-400 to-indigo-400'
                    }`}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-xs text-stone-500 pt-2 border-t border-stone-100">
          <span>🏆 Món Quán Quân: <strong className="text-orange-600 font-bold">{topProducts[0]?.name}</strong></span>
          <span>Đơn giá: {topProducts[0]?.price.toLocaleString('vi-VN')}đ</span>
        </div>
      </div>

      {/* CỘT PHẢI: BIỂU ĐỒ DONUT CƠ CẤU DOANH THU THEO DANH MỤC */}
      <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
            <span className="p-1.5 bg-blue-100 text-blue-700 rounded-xl">
              <Layers className="w-4 h-4" />
            </span>
            <div>
              <h4 className="text-sm font-black text-stone-900 uppercase tracking-wide">
                Cơ Cấu Theo Nhóm Món
              </h4>
              <p className="text-xs text-stone-400">Phân bổ tỷ trọng doanh số</p>
            </div>
          </div>

          {/* SVG Donut */}
          <div className="relative flex items-center justify-center my-6">
            <svg viewBox="0 0 36 36" className="w-36 h-36 transform -rotate-90">
              <circle
                cx="18"
                cy="18"
                r="15.91549430918954"
                fill="transparent"
                stroke="#f3f4f6"
                strokeWidth="4"
              />
              {donutCatSegments.map((seg, idx) => (
                <circle
                  key={idx}
                  cx="18"
                  cy="18"
                  r="15.91549430918954"
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth="4"
                  strokeDasharray={seg.strokeDasharray}
                  strokeDashoffset={seg.strokeDashoffset}
                  className="transition-all duration-500 hover:stroke-[5]"
                />
              ))}
            </svg>
            <div className="absolute text-center pointer-events-none">
              <span className="text-[10px] uppercase font-bold text-stone-400 block">Danh Mục</span>
              <span className="text-base font-black text-stone-900 block">{donutCatSegments.length} Nhóm</span>
            </div>
          </div>

          {/* Legend */}
          <div className="space-y-2 text-xs">
            {donutCatSegments.map((seg, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2 rounded-xl bg-stone-50 border border-stone-100"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }}></span>
                  <span className="font-bold text-stone-700">{seg.name}</span>
                </div>
                <div className="text-right">
                  <span className="font-black text-stone-900 mr-1.5">{seg.percentage}%</span>
                  <span className="text-[10px] text-stone-400">
                    ({(seg.amount / 1000000).toFixed(1)}Tr)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 bg-amber-50 rounded-2xl border border-amber-100 text-[11px] text-amber-800">
          💡 Nhóm "Trà Sữa & Nước" và "Bánh Tráng" là 2 trụ cột tạo dòng tiền chính của quán!
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// 4. BIỂU ĐỒ TRA CỨU HÓA ĐƠN NÂNG CAO
// =============================================================================
export function AdvancedSearchChart({ searchResults }) {
  // Thống kê phân bố theo Trạng Thái
  const statusStats = {
    completed: { label: 'Đã hoàn tất', count: 0, color: '#10b981' },
    shipping: { label: 'Đang giao hàng', count: 0, color: '#3b82f6' },
    confirmed: { label: 'Bếp đang làm', count: 0, color: '#f59e0b' },
    pending: { label: 'Chờ duyệt', count: 0, color: '#eab308' },
    cancelled: { label: 'Đã hủy', count: 0, color: '#ef4444' },
  };

  // Thống kê theo Phương Thức Thanh Toán
  const paymentMethodStats = {
    vietqr: { label: 'VietQR', count: 0, amount: 0, color: '#f97316' },
    cod: { label: 'Tiền mặt (COD)', count: 0, amount: 0, color: '#10b981' },
    momo: { label: 'Ví MoMo', count: 0, amount: 0, color: '#ec4899' },
    vnpay: { label: 'Cổng VNPay', count: 0, amount: 0, color: '#3b82f6' },
  };

  let totalSearchRevenue = 0;

  searchResults.forEach((o) => {
    totalSearchRevenue += o.totalAmount || 0;
    const st = o.status || 'pending';
    if (statusStats[st]) statusStats[st].count += 1;

    const pm = o.paymentMethod?.toLowerCase() || 'vietqr';
    if (paymentMethodStats[pm]) {
      paymentMethodStats[pm].count += 1;
      paymentMethodStats[pm].amount += o.totalAmount || 0;
    }
  });

  const totalResultsCount = searchResults.length || 1;

  // Tính Donut cho Status
  const activeStatusList = Object.entries(statusStats).filter(([_, data]) => data.count > 0);
  let accumStatus = 0;
  const donutStatusSegments = activeStatusList.map(([key, data]) => {
    const p = data.count / totalResultsCount;
    const strokeDasharray = `${p * 100} ${100 - p * 100}`;
    const strokeDashoffset = -accumStatus;
    accumStatus += p * 100;
    return {
      key,
      ...data,
      percentage: Math.round(p * 100),
      strokeDasharray,
      strokeDashoffset,
    };
  });

  const activePayments = Object.values(paymentMethodStats).filter((p) => p.count > 0);
  const maxPaymentAmt = Math.max(...activePayments.map((p) => p.amount), 1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* CỘT TRÁI: BIỂU ĐỒ DONUT PHÂN BỐ TRẠNG THÁI ĐƠN HÀNG */}
      <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
          <span className="p-1.5 bg-orange-100 text-orange-600 rounded-xl">
            <CheckCircle2 className="w-4 h-4" />
          </span>
          <div>
            <h4 className="text-sm font-black text-stone-900 uppercase tracking-wide">
              Phân Bố Theo Trạng Thái Đơn
            </h4>
            <p className="text-xs text-stone-400">
              Tổng {searchResults.length} hóa đơn phù hợp điều kiện lọc
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          {/* SVG Donut */}
          <div className="sm:col-span-5 relative flex items-center justify-center my-2">
            <svg viewBox="0 0 36 36" className="w-32 h-32 transform -rotate-90">
              <circle
                cx="18"
                cy="18"
                r="15.91549430918954"
                fill="transparent"
                stroke="#f3f4f6"
                strokeWidth="4"
              />
              {donutStatusSegments.map((seg) => (
                <circle
                  key={seg.key}
                  cx="18"
                  cy="18"
                  r="15.91549430918954"
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth="4"
                  strokeDasharray={seg.strokeDasharray}
                  strokeDashoffset={seg.strokeDashoffset}
                  className="transition-all duration-500 hover:stroke-[5]"
                />
              ))}
            </svg>
            <div className="absolute text-center pointer-events-none">
              <span className="text-[10px] uppercase font-bold text-stone-400 block">Tổng Đơn</span>
              <span className="text-base font-black text-stone-900 block">{searchResults.length}</span>
            </div>
          </div>

          {/* Legend */}
          <div className="sm:col-span-7 space-y-2 text-xs">
            {donutStatusSegments.map((seg) => (
              <div
                key={seg.key}
                className="flex items-center justify-between p-2 rounded-xl bg-stone-50 border border-stone-100"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }}></span>
                  <span className="font-bold text-stone-700">{seg.label}</span>
                </div>
                <div>
                  <span className="font-black text-stone-900 mr-1.5">{seg.percentage}%</span>
                  <span className="text-[10px] text-stone-400">({seg.count} đơn)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CỘT PHẢI: BIỂU ĐỒ THANH PHƯƠNG THỨC THANH TOÁN VÀ GIÁ TRỊ TIỀN */}
      <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
          <span className="p-1.5 bg-blue-100 text-blue-700 rounded-xl">
            <CreditCard className="w-4 h-4" />
          </span>
          <div>
            <h4 className="text-sm font-black text-stone-900 uppercase tracking-wide">
              Doanh Số Theo Kênh Thanh Toán
            </h4>
            <p className="text-xs text-stone-400">
              Tổng giá trị: <strong className="text-orange-600">{totalSearchRevenue.toLocaleString('vi-VN')}đ</strong>
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          {activePayments.map((pm, idx) => {
            const widthPct = Math.max(12, Math.round((pm.amount / maxPaymentAmt) * 100));

            return (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: pm.color }}></span>
                    <span className="font-bold text-stone-800">{pm.label}</span>
                    <span className="text-[10px] text-stone-400">({pm.count} đơn)</span>
                  </div>
                  <span className="font-black text-stone-900">
                    {pm.amount.toLocaleString('vi-VN')}đ
                  </span>
                </div>

                <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden flex">
                  <div
                    style={{ width: `${widthPct}%`, backgroundColor: pm.color }}
                    className="h-full rounded-full transition-all duration-500"
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
