import React from 'react';
import { useApp, IS_MOBILE_APP } from '../context/AppContext';
import {
  Flame,
  PhoneCall,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  Heart,
  LayoutDashboard,
  GraduationCap,
} from 'lucide-react';

export default function Footer() {
  const { setCustomerTab, setViewMode } = useApp();

  return (
    <footer className="bg-slate-900 text-slate-300 text-xs border-t border-slate-800 mt-12">
      {/* Top Banner with Guarantee & Switch to Admin - Ẩn trên bản Mobile App */}
      {!IS_MOBILE_APP && (
        <div className="border-b border-slate-800 py-4 px-4 bg-slate-950">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-orange-600/20 text-orange-400 flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5 text-orange-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">
                  Báo Cáo Đồ Án Môn Học: Công Nghệ Phần Mềm (CNPM)
                </p>
                <p className="text-slate-400 text-[11px]">
                  Đề tài: Xây dựng hệ thống website thương mại điện tử đặt đồ ăn vặt trực tuyến ĂnVặtPro
                </p>
              </div>
            </div>

            <button
              onClick={() => setViewMode('admin')}
              className="px-3.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-semibold text-xs transition flex items-center gap-1.5 shadow-2xs"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Mở Trang Quản Trị Hệ Thống (Admin Portal)</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Footer content */}
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Col 1: Brand Info */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-600 flex items-center justify-center text-white">
              <Flame className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold text-white tracking-tight">
              ĂnVặt<span className="text-orange-400">Pro</span>
            </span>
          </div>

          <p className="text-slate-400 text-[11px] leading-relaxed">
            Hệ thống cung cấp các món ăn vặt đường phố Sài Gòn chất lượng: Bánh tráng cuốn sốt bơ, chân gà rút xương sốt Thái cay tê, cá viên chiên mắm tópico, trà sữa giải nhiệt và các combo tiết kiệm cho học sinh sinh viên.
          </p>

          <div className="flex items-center gap-2 text-slate-400 text-[11px]">
            <Clock className="w-4 h-4 text-orange-400 shrink-0" />
            <span>Giờ phục vụ: 08:00 - 23:00 hàng ngày</span>
          </div>
        </div>

        {/* Col 2: Hệ Thống Cửa Hàng & Hotline */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">
            Liên Hệ Cửa Hàng
          </h4>

          <div className="space-y-1.5 text-slate-400 text-[11px]">
            <div className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
              <span>Cơ sở 1: 72 Lê Thánh Tôn, Bến Nghé, Quận 1, TP.HCM</span>
            </div>

            <div className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
              <span>Cơ sở 2: 123 Sư Vạn Hạnh, Phường 12, Quận 10, TP.HCM</span>
            </div>

            <div className="flex items-center gap-2 pt-1 text-white font-semibold">
              <PhoneCall className="w-3.5 h-3.5 text-orange-400 shrink-0" />
              <span>Hotline đặt món: 0988.123.456</span>
            </div>

            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>Email: lienhe@anvatpro.vn</span>
            </div>
          </div>
        </div>

        {/* Col 3: Danh Mục & Quick Links */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">
            Món Ăn Nổi Bật
          </h4>

          <ul className="space-y-1.5 text-[11px] text-slate-400">
            <li>
              <button
                onClick={() => setCustomerTab('menu')}
                className="hover:text-orange-400 transition"
              >
                • Bánh Tráng Cuốn Sốt Bơ Trứng Muối
              </button>
            </li>
            <li>
              <button
                onClick={() => setCustomerTab('menu')}
                className="hover:text-orange-400 transition"
              >
                • Chân Gà Rút Xương Sốt Thái Cay Tê
              </button>
            </li>
            <li>
              <button
                onClick={() => setCustomerTab('menu')}
                className="hover:text-orange-400 transition"
              >
                • Cá Viên Chiên Mắm Tỏi Tóp Mỡ
              </button>
            </li>
            <li>
              <button
                onClick={() => setCustomerTab('menu')}
                className="hover:text-orange-400 transition"
              >
                • Trà Mãng Cầu Đậm Vị Nhiệt Đới
              </button>
            </li>
            <li>
              <button
                onClick={() => setCustomerTab('menu')}
                className="hover:text-orange-400 transition"
              >
                • Combo Cày Phim Cuối Tuần
              </button>
            </li>
          </ul>
        </div>

        {/* Col 4: Đối tác & Pháp lý */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">
            Thanh Toán Đa Kênh
          </h4>

          <div className="grid grid-cols-2 gap-1.5 text-center text-[10px] font-semibold">
            <div className="p-1.5 bg-slate-800 rounded border border-slate-700 text-blue-400">
              VietQR 24/7
            </div>
            <div className="p-1.5 bg-slate-800 rounded border border-slate-700 text-pink-400">
              Ví MoMo
            </div>
            <div className="p-1.5 bg-slate-800 rounded border border-slate-700 text-emerald-400">
              Tiền Mặt (COD)
            </div>
            <div className="p-1.5 bg-slate-800 rounded border border-slate-700 text-amber-400">
              VNPay QR
            </div>
          </div>

          <div className="pt-2 text-[10px] text-slate-400 leading-relaxed">
            Học phần: Công Nghệ Phần Mềm • Đồ án thực hành xây dựng ứng dụng Web Fullstack React + Tailwind.
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-slate-800 py-3 text-center text-[11px] text-slate-400">
        <p>
          © 2026 ĂnVặtPro • Đồ Án Môn Học Công Nghệ Phần Mềm • Học Kỳ 1 (2026 - 2027) • Nhóm Sinh Viên Thực Hiện.
        </p>
      </div>
    </footer>
  );
}
