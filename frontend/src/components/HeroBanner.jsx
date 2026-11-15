import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Flame,
  Clock,
  Sparkles,
  Ticket,
  ChevronRight,
  ShieldCheck,
  Zap,
  Truck,
} from 'lucide-react';

export default function HeroBanner() {
  const { setCustomerTab, applyVoucher } = useApp();

  // Flash Sale Countdown Timer
  const [timeLeft, setTimeLeft] = useState({
    hours: 3,
    minutes: 42,
    seconds: 18,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return { hours: 4, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-4">
      {/* Main Banner Hero - Phong cách Đồ Án Sinh Viên */}
      <div className="relative rounded-2xl overflow-hidden shadow-xs bg-gradient-to-r from-orange-600 to-orange-700 text-white min-h-[320px] flex items-center">
        <div className="relative z-10 p-6 sm:p-8 max-w-7xl mx-auto w-full grid md:grid-cols-12 gap-6 items-center">
          {/* Left Content */}
          <div className="md:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 bg-black/20 border border-white/20 px-3 py-1 rounded-md text-xs font-semibold text-yellow-200">
              <Flame className="w-4 h-4 text-orange-300 fill-orange-300" />
              <span>THỰC ĐƠN ĂN VẶT SINH VIÊN - GIÁ BÌNH DÂN</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Bánh Tráng Sốt Bơ & <br />
              <span className="text-yellow-300">
                Chân Gà Cay Tê
              </span>{' '}
              Đậm Vị Sài Gòn
            </h1>

            <p className="text-orange-100 text-xs sm:text-sm max-w-xl font-normal leading-relaxed">
              Chế biến nóng hổi ngay khi nhận đơn. Tự do tùy chọn cấp độ cay: Không cay, Cay vừa
              cho đến Cay tê tái. Giao nhanh tận nơi phục vụ học tập và làm việc!
            </p>

            {/* Countdown Box */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex items-center gap-1.5 bg-black/25 px-3 py-1.5 rounded-lg border border-white/15">
                <Clock className="w-4 h-4 text-yellow-300" />
                <span className="text-xs font-medium text-orange-100">Ưu đãi hôm nay còn:</span>
                <div className="flex items-center gap-1 font-mono font-bold text-xs text-yellow-300">
                  <span className="bg-black/40 px-1.5 py-0.5 rounded">
                    {String(timeLeft.hours).padStart(2, '0')}
                  </span>
                  :
                  <span className="bg-black/40 px-1.5 py-0.5 rounded">
                    {String(timeLeft.minutes).padStart(2, '0')}
                  </span>
                  :
                  <span className="bg-black/40 px-1.5 py-0.5 rounded">
                    {String(timeLeft.seconds).padStart(2, '0')}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setCustomerTab('menu')}
                className="bg-white hover:bg-orange-50 text-orange-700 px-5 py-2 rounded-lg font-bold text-xs shadow-xs transition flex items-center gap-1"
              >
                <span>Xem Menu Đặt Ngay</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Vouchers Bar */}
            <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-orange-200 font-medium flex items-center gap-1 text-[11px]">
                <Ticket className="w-3.5 h-3.5" /> Mã giảm giá:
              </span>
              <button
                onClick={() => applyVoucher('ANVAT50')}
                className="bg-white/15 hover:bg-white/25 px-2 py-0.5 rounded border border-white/25 font-semibold text-[11px] transition flex items-center gap-1"
                title="Click để áp dụng ngay"
              >
                <span>ANVAT50</span>
                <span className="text-[10px] text-yellow-200">(-50K)</span>
              </button>
              <button
                onClick={() => applyVoucher('FREESHIP')}
                className="bg-white/15 hover:bg-white/25 px-2 py-0.5 rounded border border-white/25 font-semibold text-[11px] transition flex items-center gap-1"
                title="Click để áp dụng ngay"
              >
                <span>FREESHIP</span>
                <span className="text-[10px] text-yellow-200">(-20K)</span>
              </button>
              <button
                onClick={() => applyVoucher('CHAOBANMOI')}
                className="bg-white/15 hover:bg-white/25 px-2 py-0.5 rounded border border-white/25 font-semibold text-[11px] transition flex items-center gap-1"
                title="Click để áp dụng ngay"
              >
                <span>CHAOBANMOI</span>
                <span className="text-[10px] text-yellow-200">(-25K)</span>
              </button>
            </div>
          </div>

          {/* Right Showcase Photo */}
          <div className="md:col-span-5 relative flex justify-center">
            <div className="relative">
              <div className="w-56 h-56 sm:w-64 sm:h-64 rounded-xl overflow-hidden shadow-md border-2 border-white/30">
                <img
                  src="/images/products/banh_trang_cuon.jpg"
                  alt="Bánh tráng sốt bơ"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Floating Promo Card */}
              <div className="absolute -bottom-3 -left-4 bg-white text-slate-800 p-2.5 rounded-xl shadow-md border border-slate-200 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-orange-600 text-white flex items-center justify-center font-bold text-xs">
                  -50%
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Combo Cày Phim Cuối Tuần</p>
                  <p className="text-[11px] text-orange-600 font-semibold">Chỉ từ 135.000đ / 3 người</p>
                </div>
              </div>

              {/* Rating Card */}
              <div className="absolute -top-2 -right-2 bg-slate-900 text-white px-2.5 py-1 rounded-md shadow flex items-center gap-1 text-[11px] font-semibold">
                <Sparkles className="w-3 h-3 text-yellow-400" />
                <span>4.9 ★ (Hơn 1.000+ Đánh giá)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Feature Service Badges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <Truck className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800">Giao Hàng 30 Phút</h4>
            <p className="text-[11px] text-slate-500">Nóng hổi, đúng giờ hẹn</p>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800">Tùy Chọn Cấp Độ Cay</h4>
            <p className="text-[11px] text-slate-500">Từ không cay đến cay tê</p>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800">Nguyên Liệu Tươi Sạch</h4>
            <p className="text-[11px] text-slate-500">Đảm bảo vệ sinh an toàn</p>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800">Thanh Toán Quét QR</h4>
            <p className="text-[11px] text-slate-500">VietQR, MoMo tự động</p>
          </div>
        </div>
      </div>
    </div>
  );
}
