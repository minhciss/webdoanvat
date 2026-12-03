import React, { useState } from 'react';
import { useApp, IS_MOBILE_APP } from '../context/AppContext';
import {
  ShoppingBag,
  Search,
  User,
  Clock,
  PhoneCall,
  LayoutDashboard,
  Flame,
  FileSearch,
  Sparkles,
  ChevronDown,
  LogOut,
  MapPin,
} from 'lucide-react';

export default function Navbar({ searchKeyword, setSearchKeyword }) {
  const {
    cart,
    cartTotal,
    setCustomerTab,
    customerTab,
    setIsCartDrawerOpen,
    user,
    setIsAuthModalOpen,
    logout,
    setViewMode,
  } = useApp();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const isLoggedIn = Boolean(user && user.role !== 'guest' && user.id !== 'GUEST');
  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCustomerTab('menu');
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow-xs border-b border-slate-200 pt-[env(safe-area-inset-top)]">
      {/* Top Banner Alert - Ẩn trên bản Mobile App để giao diện gọn, cân đối */}
      {!IS_MOBILE_APP && (
        <div className="bg-slate-900 text-slate-200 text-xs py-1.5 px-4 border-b border-slate-800">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="bg-orange-600 text-white px-2 py-0.5 rounded font-bold uppercase tracking-wider text-[10px]">
                ĐỒ ÁN CNPM
              </span>
              <span className="hidden sm:inline font-medium text-slate-300">
                Đề tài: Website Đặt Đồ Ăn Vặt Trực Tuyến ĂnVặtPro • Học kỳ 1 (2026-2027)
              </span>
              <span className="sm:hidden font-medium text-slate-300">ĂnVặtPro - Đồ án CNPM</span>
            </div>

            <div className="flex items-center gap-4 text-[11px]">
              <span className="hidden md:flex items-center gap-1 text-slate-300">
                <Clock className="w-3.5 h-3.5 text-orange-400" /> 08:00 - 23:00 Mỗi ngày
              </span>
              <span className="hidden lg:flex items-center gap-1 text-slate-300">
                <PhoneCall className="w-3.5 h-3.5 text-orange-400" /> Hotline: 0988.123.456
              </span>
              {/* Quick Switch to Admin Portal Button */}
              <button
                onClick={() => setViewMode('admin')}
                className="bg-orange-600 hover:bg-orange-700 text-white px-2.5 py-0.5 rounded font-semibold flex items-center gap-1 transition text-[11px] shadow-xs"
              >
                <LayoutDashboard className="w-3 h-3" />
                <span>Cổng Quản Trị (Admin)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo */}
          <div
            onClick={() => {
              setCustomerTab('home');
              setSearchKeyword('');
            }}
            className="flex items-center gap-2 sm:gap-2.5 cursor-pointer select-none group min-w-0"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-orange-600 flex items-center justify-center text-white shadow-sm group-hover:bg-orange-700 transition shrink-0">
              <Flame className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-orange-600 truncate">
                  ĂnVặt<span className="text-slate-800">Pro</span>
                </span>
                {!IS_MOBILE_APP && (
                  <span className="hidden sm:inline-block bg-orange-100 text-orange-800 text-[10px] font-bold px-1.5 py-0.5 rounded border border-orange-200">
                    ĐỒ ÁN SINH VIÊN
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Hệ thống đặt món ăn vặt & thức uống trực tuyến
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex-1 max-w-lg hidden md:flex items-center relative"
          >
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="Tìm kiếm bánh tráng cuốn, cá viên, chân gà, trà sữa..."
              className="w-full pl-10 pr-24 py-2 bg-slate-50 focus:bg-white text-sm rounded-lg border border-slate-300 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <button
              type="submit"
              className="absolute right-1 px-3.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold rounded-md transition shadow-xs"
            >
              Tìm kiếm
            </button>
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Order Tracking Button */}
            <button
              onClick={() => setCustomerTab('tracking')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition border ${
                customerTab === 'tracking'
                  ? 'bg-orange-50 text-orange-700 border-orange-300 font-bold'
                  : 'text-slate-700 hover:bg-slate-100 border-slate-200'
              }`}
            >
              <FileSearch className="w-4 h-4 text-orange-600" />
              <span className="hidden lg:inline">Tra cứu đơn</span>
            </button>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartDrawerOpen(true)}
              className="relative flex items-center gap-2 px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-800 rounded-lg transition border border-orange-200"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5 text-orange-600" />
                {totalCartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {totalCartCount}
                  </span>
                )}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-[10px] text-orange-600 font-semibold uppercase leading-none">
                  Giỏ hàng
                </p>
                <p className="text-xs font-bold text-orange-700 leading-tight">
                  {cartTotal.toLocaleString('vi-VN')}đ
                </p>
              </div>
            </button>

            {/* User Account / Auth */}
            <div className="relative">
              {isLoggedIn ? (
                <div>
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-orange-300 bg-white transition text-left cursor-pointer shadow-2xs"
                  >
                    <div className="w-7 h-7 rounded-lg bg-orange-600 text-white font-bold text-xs flex items-center justify-center">
                      {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <div className="hidden md:block">
                      <p className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[100px]">
                        {user.name}
                      </p>
                      <p className="text-[10px] text-orange-600 font-medium flex items-center gap-0.5">
                        <Sparkles className="w-2.5 h-2.5" /> {user.points || 0} điểm
                      </p>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {/* Dropdown Menu */}
                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <p className="text-xs text-slate-400">Đang đăng nhập với</p>
                        <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
                        <p className="text-xs text-slate-500 truncate">{user.email || user.phone}</p>
                      </div>

                      <button
                        onClick={() => {
                          setCustomerTab('profile');
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs text-stone-700 hover:bg-orange-50 hover:text-orange-600 flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <User className="w-4 h-4 text-orange-500" />
                        <span>Hồ sơ & Sổ địa chỉ</span>
                      </button>

                      <button
                        onClick={() => {
                          setCustomerTab('profile');
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs text-stone-700 hover:bg-orange-50 hover:text-orange-600 flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <ShoppingBag className="w-4 h-4 text-amber-500" />
                        <span>Lịch sử đơn hàng</span>
                      </button>

                      <div className="border-t border-stone-100 my-1"></div>

                      <button
                        onClick={() => {
                          logout();
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition cursor-pointer font-bold"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Đăng xuất tài khoản</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setIsAuthModalOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold rounded-xl transition shadow-sm active:scale-95 cursor-pointer"
                >
                  <User className="w-4 h-4" />
                  <span>Đăng nhập</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="mt-2.5 flex md:hidden items-center relative"
        >
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="Tìm món ăn vặt..."
            className="w-full pl-9 pr-20 py-2 bg-stone-100 text-sm rounded-xl border border-stone-200 outline-none"
          />
          <Search className="w-4 h-4 text-stone-400 absolute left-3" />
          <button
            type="submit"
            className="absolute right-1 px-3 py-1 bg-orange-500 text-white text-xs font-semibold rounded-lg"
          >
            Tìm
          </button>
        </form>

        {/* Navigation Links Bar */}
        <div className="flex items-center justify-between border-t border-stone-100 mt-2.5 pt-2 text-xs font-bold text-stone-600">
          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar py-0.5 w-full lg:w-auto">
            <button
              type="button"
              onClick={() => {
                setCustomerTab('home');
                setSearchKeyword('');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-orange-600 transition whitespace-nowrap pb-1.5 cursor-pointer ${
                customerTab === 'home'
                  ? 'text-orange-600 border-b-2 border-orange-600 font-extrabold'
                  : ''
              }`}
            >
              Trang Chủ
            </button>
            <button
              type="button"
              onClick={() => {
                setCustomerTab('menu');
                setSearchKeyword('');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-orange-600 transition whitespace-nowrap pb-1.5 cursor-pointer ${
                customerTab === 'menu' && !searchKeyword
                  ? 'text-orange-600 border-b-2 border-orange-600 font-extrabold'
                  : ''
              }`}
            >
              Thực Đơn Đầy Đủ
            </button>
            <button
              type="button"
              onClick={() => {
                setCustomerTab('menu');
                setSearchKeyword('Bánh tráng');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-orange-600 transition whitespace-nowrap pb-1.5 cursor-pointer ${
                customerTab === 'menu' && searchKeyword === 'Bánh tráng'
                  ? 'text-orange-600 border-b-2 border-orange-600 font-extrabold'
                  : ''
              }`}
            >
              Bánh Tráng Tây Ninh
            </button>
            <button
              type="button"
              onClick={() => {
                setCustomerTab('menu');
                setSearchKeyword('Cá viên');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-orange-600 transition whitespace-nowrap pb-1.5 cursor-pointer ${
                customerTab === 'menu' && searchKeyword === 'Cá viên'
                  ? 'text-orange-600 border-b-2 border-orange-600 font-extrabold'
                  : ''
              }`}
            >
              Đồ Chiên Mắm Tỏi
            </button>
            <button
              type="button"
              onClick={() => {
                setCustomerTab('menu');
                setSearchKeyword('Chân gà');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-orange-600 transition whitespace-nowrap pb-1.5 cursor-pointer ${
                customerTab === 'menu' && searchKeyword === 'Chân gà'
                  ? 'text-orange-600 border-b-2 border-orange-600 font-extrabold'
                  : ''
              }`}
            >
              Chân Gà Cay Tê
            </button>
            <button
              type="button"
              onClick={() => {
                setCustomerTab('menu');
                setSearchKeyword('Combo');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-orange-600 transition whitespace-nowrap pb-1.5 text-red-600 flex items-center gap-1 cursor-pointer ${
                customerTab === 'menu' && searchKeyword === 'Combo'
                  ? 'border-b-2 border-red-600 font-extrabold'
                  : ''
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Combo Cày Phim
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-stone-500 text-[11px] font-medium">
            <MapPin className="w-3.5 h-3.5 text-orange-500" />
            <span>Giao nhanh nội thành TP.HCM (30 - 45 phút)</span>
          </div>
        </div>
      </div>
    </header>
  );
}
