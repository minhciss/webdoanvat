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

// =============================================================================
// 1. BIỂU ĐỒ DOANH THU THEO THỜI GIAN (BÁO CÁO KỲ)
// =============================================================================
export function PeriodRevenueChart({ filteredOrders, startDate, endDate, totalRevenue, totalCost, netProfit }) {
  const [activeTooltip, setActiveTooltip] = useState(null);

  // Nhóm doanh thu theo từng ngày từ danh sách đơn hàng đã lọc
  const dailyDataMap = {};
  filteredOrders.forEach((ord) => {
    // Trích ngày định dạng YYYY-MM-DD
    const dateStr = ord.orderDate ? ord.orderDate.split(' ')[0] : '2026-10-30';
    if (!dailyDataMap[dateStr]) {
      dailyDataMap[dateStr] = {
        date: dateStr,
        revenue: 0,
        completedCount: 0,
        totalCount: 0,
      };
    }
    dailyDataMap[dateStr].totalCount += 1;
    if (ord.status === 'completed') {
      dailyDataMap[dateStr].revenue += ord.totalAmount || 0;
      dailyDataMap[dateStr].completedCount += 1;
    }
  });

  let dailyList = Object.values(dailyDataMap).sort((a, b) => a.date.localeCompare(b.date));

  // Nếu trong khoảng lọc chưa có đơn hàng nào
  if (dailyList.length === 0) {
    if (startDate === endDate) {
      dailyList = [{ date: startDate, revenue: 0, completedCount: 0, totalCount: 0 }];
    } else {
      dailyList = [
        { date: startDate, revenue: 0, completedCount: 0, totalCount: 0 },
        { date: endDate, revenue: 0, completedCount: 0, totalCount: 0 },
      ];
    }
  }

  // Tính giá trị max để scale chiều cao cột
  const maxRevenue = Math.max(...dailyList.map((d) => d.revenue), 100000);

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
      <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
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
              Lợi Nhuận Gộp (~45%)
            </span>
          </div>
        </div>

        {/* Khung vẽ cột biểu đồ */}
        <div className="relative pt-6">
          {/* Mốc chỉ số Y Axis */}
          <div className="absolute left-0 top-6 bottom-7 w-full flex flex-col justify-between pointer-events-none text-[10px] text-stone-300">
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
              const revHeightPx = Math.max(item.revenue > 0 ? 12 : 4, Math.round((item.revenue / maxRevenue) * maxBarHeight));
              const profitHeightPx = Math.max(item.revenue > 0 ? 6 : 2, Math.round(revHeightPx * 0.45));
              const isHovered = activeTooltip === idx;
              // Rút gọn ngày: MM-DD
              const displayDate = item.date.slice(5);

              return (
                <div
                  key={idx}
                  onMouseEnter={() => setActiveTooltip(idx)}
                  onMouseLeave={() => setActiveTooltip(null)}
                  className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer relative"
                >
                  {/* Tooltip khi hover */}
                  {isHovered && (
                    <div className="absolute bottom-full mb-2 bg-stone-900 text-white p-2.5 rounded-2xl shadow-xl text-left whitespace-nowrap z-30 pointer-events-none text-[11px] animate-in fade-in zoom-in-95">
                      <p className="font-black text-amber-300">📅 Ngày {item.date}</p>
                      <p className="text-white mt-1">
                        Doanh thu: <span className="font-bold text-orange-400">{item.revenue.toLocaleString('vi-VN')}đ</span>
                      </p>
                      <p className="text-stone-300">
                        Lợi nhuận gộp: <span className="font-bold text-emerald-400">{Math.round(item.revenue * 0.45).toLocaleString('vi-VN')}đ</span>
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

                  {/* Khung chứa cột với chiều cao cố định để cột đứng vững trên baseline */}
                  <div className="h-[150px] w-full max-w-[46px] flex items-end justify-center gap-1.5">
                    {/* Cột Doanh Thu */}
                    <div
                      style={{ height: `${revHeightPx}px` }}
                      className="w-1/2 bg-gradient-to-t from-orange-500 to-amber-400 rounded-t-lg transition-all duration-300 group-hover:from-orange-600 group-hover:to-amber-500 shadow-xs"
                    ></div>
                    {/* Cột Lợi Nhuận */}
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

        {/* Footer tóm tắt nhanh dưới biểu đồ */}
        <div className="flex flex-wrap items-center justify-between text-xs text-stone-500 pt-2 border-t border-stone-100">
          <div className="flex items-center gap-1.5 text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-xl">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Biên LN trung bình: 45.0% ổn định</span>
          </div>
          <span>Tổng thu kỳ này: <strong className="text-orange-600 font-black">{totalRevenue.toLocaleString('vi-VN')}đ</strong></span>
        </div>
      </div>

      {/* CỘT PHẢI: BIỂU ĐỒ DONUT CƠ CẤU PHƯƠNG THỨC THANH TOÁN */}
      <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs flex flex-col justify-between space-y-4">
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

  const maxVal = Math.max(...quarters.map((q) => q.revenue), 100000000);

  // Tính phần trăm đóng góp doanh thu của 4 quý
  const donutQuarters = quarters.map((q, idx) => {
    const percentage = q.revenue / totalRevenue;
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
    const p = dq.revenue / totalRevenue;
    const strokeDasharray = `${p * 100} ${100 - p * 100}`;
    const strokeDashoffset = -accum;
    accum += p * 100;
    return {
      ...dq,
      strokeDasharray,
      strokeDashoffset,
    };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* CỘT TRÁI: BIỂU ĐỒ CỘT NHÓM SO SÁNH 3 CHỈ SỐ Q1-Q4 */}
      <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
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
              So sánh Doanh thu - Giá vốn - Lợi nhuận gộp qua từng Quý
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-stone-600">
              <span className="w-3 h-3 rounded-md bg-emerald-500 inline-block"></span>
              Doanh Thu
            </span>
            <span className="inline-flex items-center gap-1.5 text-stone-600">
              <span className="w-3 h-3 rounded-md bg-amber-500 inline-block"></span>
              Giá Vốn
            </span>
            <span className="inline-flex items-center gap-1.5 text-stone-600">
              <span className="w-3 h-3 rounded-md bg-orange-500 inline-block"></span>
              Lợi Nhuận
            </span>
          </div>
        </div>

        {/* Khung vẽ biểu đồ cột nhóm */}
        <div className="relative pt-6">
          {/* Mốc chỉ số Y Axis */}
          <div className="absolute left-0 top-6 bottom-7 w-full flex flex-col justify-between pointer-events-none text-[10px] text-stone-300">
            <div className="border-b border-dashed border-stone-100 w-full flex justify-between pb-1">
              <span>{Math.round(maxVal / 1000000)} Tr</span>
            </div>
            <div className="border-b border-dashed border-stone-100 w-full flex justify-between pb-1">
              <span>{Math.round((maxVal * 0.66) / 1000000)} Tr</span>
            </div>
            <div className="border-b border-dashed border-stone-100 w-full flex justify-between pb-1">
              <span>{Math.round((maxVal * 0.33) / 1000000)} Tr</span>
            </div>
            <div className="border-b border-stone-200 w-full flex justify-between">
              <span>0 Tr</span>
            </div>
          </div>

          {/* Các nhóm cột 4 Quý */}
          <div className="h-60 flex items-end justify-around gap-4 pt-4 pb-1 px-3 z-10 relative">
            {quarters.map((q, idx) => {
              const maxBarHeight = 150;
              const revPx = Math.max(14, Math.round((q.revenue / maxVal) * maxBarHeight));
              const costPx = Math.max(10, Math.round((q.cost / maxVal) * maxBarHeight));
              const profitPx = Math.max(8, Math.round((q.profit / maxVal) * maxBarHeight));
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
                        Doanh thu: <strong>{q.revenue.toLocaleString('vi-VN')}đ</strong>
                      </p>
                      <p className="text-amber-300">
                        Giá vốn: <strong>{q.cost.toLocaleString('vi-VN')}đ</strong>
                      </p>
                      <p className="text-orange-400">
                        Lợi nhuận: <strong>{q.profit.toLocaleString('vi-VN')}đ</strong>
                      </p>
                      <p className="text-stone-300 text-[10px] mt-0.5 border-t border-stone-700 pt-1">
                        Biên LN: <strong>{q.margin}</strong>
                      </p>
                    </div>
                  )}

                  {/* Giá trị Doanh thu Quý trên đầu nhóm cột */}
                  <span
                    className={`text-[10px] font-bold mb-1 transition-all ${
                      isHovered ? 'text-emerald-700 font-black scale-105' : 'text-stone-600'
                    }`}
                  >
                    {Math.round(q.revenue / 1000000)} Tr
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
            Quý 4 đạt đỉnh tăng trưởng cao nhất (+38.4%) nhờ sự bùng nổ đơn hàng dịp cuối năm
          </span>
          <span className="font-bold text-stone-800">
            Tổng LN năm {year}: <strong className="text-orange-600 font-black">{totalProfit.toLocaleString('vi-VN')}đ</strong>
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
              <span className="text-base font-black text-stone-900 block">
                {Math.round(totalRevenue / 1000000)} Tr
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
                    ({(seg.revenue / 1000000).toLocaleString('vi-VN')}Tr)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100 text-[11px] text-emerald-800">
          🎯 Quý 4 đóng góp {donutSegments[3]?.percentage}% tổng doanh thu, giữ vai trò đầu tàu tài chính cả năm.
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// 3. BIỂU ĐỒ DOANH THU THEO MÓN ĂN
// =============================================================================

// 3.1 BIỂU ĐỒ CỘT TOP 10 MẶT HÀNG
export function ProductTop10BarChart({
  top10Products = [],
  maxSales = 1,
  hoveredIndex = null,
  setHoveredIndex = () => {},
  filterLabel = '',
}) {
  const [tooltipItem, setTooltipItem] = useState(null);

  return (
    <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4 flex flex-col justify-between h-full">
      {/* Header */}
      <div className="border-b border-stone-100 pb-3">
        <div className="flex items-center gap-2">
          <span className="p-1.5 bg-orange-100 text-orange-600 rounded-xl">
            <BarChart3 className="w-4 h-4" />
          </span>
          <div>
            <h4 className="text-xs font-black text-stone-900 uppercase tracking-wide">
              Biểu Đồ Top 10 Mặt Hàng
            </h4>
            <p className="text-[10px] text-stone-400 mt-0.5">
              Xếp hạng theo tổng doanh thu bán
            </p>
          </div>
        </div>
      </div>

      {/* Bar Chart Area */}
      <div className="relative pt-6 pb-2">
        {/* Y Axis Guides */}
        <div className="absolute left-0 top-6 bottom-14 w-full flex flex-col justify-between pointer-events-none text-[9px] text-stone-300">
          <div className="border-b border-dashed border-stone-100 w-full flex justify-between pb-0.5">
            <span>{(maxSales / 1000000).toFixed(1)}M</span>
          </div>
          <div className="border-b border-dashed border-stone-100 w-full flex justify-between pb-0.5">
            <span>{((maxSales * 0.66) / 1000000).toFixed(1)}M</span>
          </div>
          <div className="border-b border-dashed border-stone-100 w-full flex justify-between pb-0.5">
            <span>{((maxSales * 0.33) / 1000000).toFixed(1)}M</span>
          </div>
          <div className="border-b border-stone-200 w-full flex justify-between">
            <span>0đ</span>
          </div>
        </div>

        {/* 10 Columns Container */}
        <div className="h-64 flex items-end justify-between gap-1 pt-4 pb-1 px-1 z-10 relative">
          {top10Products.map((item, idx) => {
            const heightPercent = Math.max(12, Math.round((item.totalSales / maxSales) * 100));
            const isHovered = hoveredIndex === idx;

            // Gradient colors based on rank
            let barGradient = 'from-blue-500 to-indigo-600';
            if (idx === 0) barGradient = 'from-amber-400 to-orange-500';
            else if (idx === 1) barGradient = 'from-slate-400 to-slate-600';
            else if (idx === 2) barGradient = 'from-amber-700 to-amber-900';

            // Shorten name for column label
            const shortName = item.name.split(' ').slice(0, 2).join(' ');

            return (
              <div
                key={item.id}
                onMouseEnter={() => {
                  setHoveredIndex(idx);
                  setTooltipItem(item);
                }}
                onMouseLeave={() => {
                  setHoveredIndex(null);
                  setTooltipItem(null);
                }}
                className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer relative"
              >
                {/* Tooltip on hover */}
                {isHovered && (
                  <div className="absolute -top-14 z-30 bg-stone-900 text-white p-2 rounded-xl text-[10px] whitespace-nowrap shadow-xl pointer-events-none transform -translate-x-1/2 left-1/2">
                    <p className="font-extrabold text-amber-300">
                      Top #{item.rank}: {item.name}
                    </p>
                    <p>
                      Doanh thu: {item.totalSales.toLocaleString('vi-VN')}đ ({item.percent}%)
                    </p>
                    <p>Đã bán: {item.soldQty} phần</p>
                  </div>
                )}

                {/* Amount on Top of Bar */}
                <span
                  className={`text-[8px] font-black mb-1 transition ${
                    isHovered ? 'text-orange-600 scale-110 font-bold' : 'text-stone-500'
                  }`}
                >
                  {(item.totalSales / 1000000).toFixed(1)}M
                </span>

                {/* Vertical Bar */}
                <div className="w-full max-w-[26px] h-full flex items-end">
                  <div
                    className={`w-full rounded-t-lg bg-gradient-to-t ${barGradient} transition-all duration-300 shadow-xs ${
                      isHovered ? 'brightness-110 ring-2 ring-orange-400 scale-x-105' : 'opacity-90'
                    }`}
                    style={{ height: `${heightPercent}%` }}
                  ></div>
                </div>

                {/* Bottom Labels: Rank Badge & Short Name */}
                <div className="mt-2 text-center w-full">
                  <span
                    className={`inline-block px-1 py-0.2 rounded text-[8px] font-black ${
                      idx === 0
                        ? 'bg-amber-100 text-amber-800'
                        : idx === 1
                        ? 'bg-slate-200 text-slate-800'
                        : idx === 2
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    #{item.rank}
                  </span>
                  <span
                    className="block text-[8px] text-stone-500 font-semibold truncate max-w-[28px] mt-0.5"
                    title={item.name}
                  >
                    {shortName}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend & Summary */}
      <div className="p-3 bg-stone-50 rounded-2xl border border-stone-100 text-[10px] text-stone-600 space-y-1">
        <div className="flex items-center justify-between font-bold">
          <span className="flex items-center gap-1.5 text-stone-800">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block"></span>
            Doanh thu bán theo:
          </span>
          <span className="text-orange-600 font-extrabold">{filterLabel}</span>
        </div>
        <p className="text-stone-500 text-[9px] leading-tight">
          Rê chuột vào từng cột để xem chi tiết số lượng và doanh thu từng món.
        </p>
      </div>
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
